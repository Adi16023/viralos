/**
 * Settings that keep the DM worker quiet on Redis while it has nothing to do.
 *
 * Hosted Redis (Upstash) bills or caps every command, and BullMQ's defaults are
 * tuned for a busy self-hosted Redis: an idle worker long-polls for jobs every
 * 5 s and checks for stalled jobs every 30 s, about 34,000 commands a day with
 * no work at all. That used up Upstash's free 500,000-request month and took
 * the app down.
 *
 * Neither change slows real work down:
 * - New jobs still start at once. `queue.add` pushes a marker that ends the
 *   worker's blocking wait immediately, however long that wait is.
 * - Delayed jobs (follow-ups, retries) still run on time. While one is pending
 *   BullMQ caps the wait at 10 s itself, ignoring `drainDelay`.
 * The only cost: a job whose worker crashed mid-run is retried up to 5 minutes
 * later instead of 30 seconds.
 */
export const DM_WORKER_IDLE_OPTIONS = {
  /** Seconds to wait for a job in one blocking call when the queue is empty. */
  drainDelay: Number(process.env.QUEUE_IDLE_WAIT_SECONDS ?? 300),
  /** Milliseconds between checks for jobs whose worker died mid-run. */
  stalledInterval: Number(process.env.QUEUE_STALLED_CHECK_MS ?? 5 * 60_000),
} as const;

/**
 * How often the worker reports it is alive, and how old a report may be before
 * health calls the worker down. Kept in Redis, so it is spaced out too.
 */
export const WORKER_HEARTBEAT_INTERVAL_MS = 2 * 60_000;
export const WORKER_HEARTBEAT_TTL_SECONDS = 5 * 60;

/**
 * Returns a function that says whether an error message should be recorded
 * now. The same message is let through at most once per `windowMs`.
 *
 * When Redis rejects every command, BullMQ retries about ten times a second and
 * emits an error each time. Recording each one wrote 1.9 million identical rows
 * in two days.
 */
export function createErrorThrottle(windowMs = 60_000, now = () => Date.now()) {
  const lastSeen = new Map<string, number>();
  let suppressed = 0;
  return function shouldRecord(message: string): {
    record: boolean;
    suppressed: number;
  } {
    const t = now();
    const last = lastSeen.get(message);
    if (last !== undefined && t - last < windowMs) {
      suppressed += 1;
      return { record: false, suppressed };
    }
    lastSeen.set(message, t);
    if (lastSeen.size > 100) {
      // Bound memory if messages vary (they embed ids, counts, etc.).
      for (const [key, at] of lastSeen) {
        if (t - at >= windowMs) lastSeen.delete(key);
      }
    }
    const report = suppressed;
    suppressed = 0;
    return { record: true, suppressed: report };
  };
}
