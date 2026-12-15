import { describe, expect, it, vi } from "vitest";
import {
  createErrorThrottle,
  DM_WORKER_IDLE_OPTIONS,
  WORKER_HEARTBEAT_INTERVAL_MS,
  WORKER_HEARTBEAT_TTL_SECONDS,
} from "@/lib/queue/worker-options";

describe("createErrorThrottle", () => {
  it("records a repeating error once per window and reports skipped repeats", () => {
    let t = 0;
    const should = createErrorThrottle(60_000, () => t);
    expect(should("ERR max requests")).toEqual({ record: true, suppressed: 0 });
    for (let i = 0; i < 599; i++) {
      t += 100; // ten a second, as BullMQ retries
      expect(should("ERR max requests").record).toBe(false);
    }
    t = 60_000;
    expect(should("ERR max requests")).toEqual({ record: true, suppressed: 599 });
  });

  it("lets a different message through right away", () => {
    let t = 0;
    const should = createErrorThrottle(60_000, () => t);
    expect(should("a").record).toBe(true);
    t += 10;
    expect(should("b").record).toBe(true);
    expect(should("a").record).toBe(false);
  });
});

describe("idle settings", () => {
  it("polls Redis far less often than BullMQ's defaults", () => {
    expect(DM_WORKER_IDLE_OPTIONS.drainDelay).toBeGreaterThanOrEqual(60);
    expect(DM_WORKER_IDLE_OPTIONS.stalledInterval).toBeGreaterThanOrEqual(60_000);
  });

  it("keeps the heartbeat fresh for health between two beats", () => {
    expect(WORKER_HEARTBEAT_TTL_SECONDS * 1000).toBeGreaterThan(
      WORKER_HEARTBEAT_INTERVAL_MS * 2
    );
  });
});

const deleteMany = vi.fn();
vi.mock("@/lib/db/client", () => ({
  prisma: { operationalEvent: { deleteMany: (...a: unknown[]) => deleteMany(...a) } },
}));

describe("pruneOperationalEvents", () => {
  it("deletes only events older than 30 days by default", async () => {
    deleteMany.mockResolvedValueOnce({ count: 7 });
    const { pruneOperationalEvents } = await import("@/lib/ops/prune");
    const now = new Date("2026-12-15T00:00:00Z");
    await expect(pruneOperationalEvents(now)).resolves.toBe(7);
    expect(deleteMany).toHaveBeenCalledWith({
      where: { createdAt: { lt: new Date("2026-11-15T00:00:00Z") } },
    });
  });
});
