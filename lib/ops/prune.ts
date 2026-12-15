import { prisma } from "@/lib/db/client";

/** Days of operational events to keep. Set OPERATIONAL_EVENT_RETENTION_DAYS to change it. */
export function operationalEventRetentionDays(): number {
  const days = Number(process.env.OPERATIONAL_EVENT_RETENTION_DAYS ?? 30);
  return Number.isFinite(days) && days >= 1 ? days : 30;
}

/**
 * Deletes operational events older than the retention window and returns how
 * many were removed. Campaigns, DM logs and webhook records are not touched.
 */
export async function pruneOperationalEvents(
  now: Date = new Date()
): Promise<number> {
  const cutoff = new Date(
    now.getTime() - operationalEventRetentionDays() * 24 * 60 * 60_000
  );
  const { count } = await prisma.operationalEvent.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
  return count;
}
