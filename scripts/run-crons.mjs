// Daily maintenance for the Render cron job (replaces the old vercel.json crons):
// refresh expiring Instagram tokens, attach the next reel to waiting campaigns,
// and snapshot follower counts. Each endpoint checks the CRON_SECRET bearer.
const base = process.env.APP_URL?.replace(/\/$/, "");
const secret = process.env.CRON_SECRET;
if (!base || !secret) {
  console.error("APP_URL and CRON_SECRET are required");
  process.exit(1);
}

const jobs = [
  "/api/cron/refresh-tokens",
  "/api/cron/attach-next-reel",
  "/api/cron/snapshot-followers",
];

let failed = false;
for (const path of jobs) {
  try {
    const response = await fetch(`${base}${path}`, {
      headers: { authorization: `Bearer ${secret}` },
    });
    console.log(`${path} -> ${response.status}`);
    if (!response.ok) failed = true;
  } catch (error) {
    console.error(`${path} failed:`, error);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
