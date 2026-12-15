import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { getDMQueue, getRedisConnection } from "@/lib/queue/client";
import { getWorkerHealth } from "@/lib/ops/worker-health";

export const runtime = "nodejs";
// Health must reflect live state (worker heartbeat, queue depth), never a
// cached response, or it reports stale worker start times.
export const dynamic = "force-dynamic";

type CheckStatus = "ok" | "error";

interface HealthCheck {
  status: CheckStatus;
  detail?: string;
}

async function checkDatabase(): Promise<HealthCheck> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: "ok" };
  } catch (error) {
    return {
      status: "error",
      detail: error instanceof Error ? error.message : "Database check failed",
    };
  }
}

async function checkRedis(): Promise<HealthCheck> {
  try {
    const pong = await getRedisConnection().ping();
    return { status: pong === "PONG" ? "ok" : "error", detail: pong };
  } catch (error) {
    return {
      status: "error",
      detail: error instanceof Error ? error.message : "Redis check failed",
    };
  }
}

// A fresh heartbeat does not mean the worker is still doing anything. The
// heartbeat runs on its own interval, so BullMQ's consumer can stop taking jobs
// — a dropped queue connection, a crashed consumer loop — while the process,
// and its heartbeat, stay perfectly alive. Health then keeps answering 200
// while the backlog grows and nobody is served. Seen in production: 385 jobs
// waiting for hours behind an uptime monitor that never once alerted.
//
// A backlog with nothing in flight is the signal, and it is unambiguous: a
// healthy worker with a concurrency of 5 never leaves jobs waiting with zero
// active. The threshold only exists to ride out the moment between a job being
// enqueued and the worker picking it up.
const STUCK_QUEUE_MIN_WAITING = Number(
  process.env.HEALTH_STUCK_QUEUE_WAITING ?? 25
);

async function checkQueue(): Promise<HealthCheck & { counts?: unknown }> {
  try {
    const counts = await getDMQueue().getJobCounts(
      "waiting",
      "active",
      "delayed",
      "failed"
    );
    const waiting = counts.waiting ?? 0;
    const active = counts.active ?? 0;
    if (waiting >= STUCK_QUEUE_MIN_WAITING && active === 0) {
      return {
        status: "error",
        detail: `${waiting} jobs waiting with none active — the worker is not consuming`,
        counts,
      };
    }
    return { status: "ok", counts };
  } catch (error) {
    return {
      status: "error",
      detail: error instanceof Error ? error.message : "Queue check failed",
    };
  }
}

// The Redis queue client retries forever (BullMQ needs that), so a Redis that
// refuses commands would hang this request instead of failing it. Give each
// Redis-backed check a deadline.
const REDIS_CHECK_TIMEOUT_MS = 5_000;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<T>((resolve) => {
      timer = setTimeout(() => resolve(fallback), REDIS_CHECK_TIMEOUT_MS);
    }),
  ]).finally(() => clearTimeout(timer));
}

const timedOut = (what: string) => `${what} timed out after ${REDIS_CHECK_TIMEOUT_MS / 1000}s`;

type RedisChecks = {
  redis: HealthCheck;
  queue: HealthCheck & { counts?: unknown };
  worker: Awaited<ReturnType<typeof getWorkerHealth>> & { error?: string };
};

// Hosted Redis bills or caps every command, and platform health checks and
// uptime monitors can call this every few seconds. The Redis-backed checks
// (about three commands) are therefore reused for HEALTH_REDIS_CACHE_SECONDS.
// The database check stays live. For a probe that touches neither, use
// /api/health/live.
const REDIS_CACHE_MS =
  Number(process.env.HEALTH_REDIS_CACHE_SECONDS ?? 120) * 1000;
let redisCache: { at: number; value: RedisChecks } | null = null;

async function runRedisChecks(): Promise<RedisChecks> {
  const [redis, queue, worker] = await Promise.all([
    withTimeout(checkRedis(), { status: "error", detail: timedOut("Redis ping") } as HealthCheck),
    withTimeout(checkQueue(), { status: "error", detail: timedOut("Queue count") } as HealthCheck),
    withTimeout(
      getWorkerHealth().catch((error) => ({
        healthy: false,
        heartbeat: null,
        ageMs: null,
        error: error instanceof Error ? error.message : "Worker check failed",
      })),
      { healthy: false, heartbeat: null, ageMs: null, error: timedOut("Worker heartbeat read") }
    ),
  ]);
  return { redis, queue, worker };
}

async function getRedisChecks(): Promise<RedisChecks> {
  if (redisCache && Date.now() - redisCache.at < REDIS_CACHE_MS) {
    return redisCache.value;
  }
  const value = await runRedisChecks();
  redisCache = { at: Date.now(), value };
  return value;
}

export async function GET() {
  const [database, { redis, queue, worker }] = await Promise.all([
    checkDatabase(),
    getRedisChecks(),
  ]);

  const healthy =
    database.status === "ok" &&
    redis.status === "ok" &&
    queue.status === "ok" &&
    worker.healthy;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      checks: {
        database,
        redis,
        queue,
        worker,
      },
    },
    { status: healthy ? 200 : 503 }
  );
}
