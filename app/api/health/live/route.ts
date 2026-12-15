import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Liveness probe for the hosting platform: answers as long as the web server
 * can serve a request. It touches neither Redis nor the database, so a probe
 * every few seconds costs nothing. Use /api/health for the full check.
 */
export function GET() {
  return NextResponse.json({ status: "ok" });
}
