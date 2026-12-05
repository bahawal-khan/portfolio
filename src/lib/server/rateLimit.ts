import { createHash } from "node:crypto";
import { sql } from "./db";

/**
 * Sliding-window limiter backed by Postgres. Returns true when the caller is
 * within budget (and records the hit), false when the budget is exhausted.
 * One statement, so the check-and-insert is not split across round trips.
 */
export async function allow(
  bucket: string,
  key: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const q = sql();
  const rows = await q`
    WITH recent AS (
      SELECT count(*)::int AS n FROM rate_events
      WHERE bucket = ${bucket} AND key = ${key}
        AND created_at > now() - make_interval(secs => ${windowSeconds}::double precision)
    )
    INSERT INTO rate_events (bucket, key)
    SELECT ${bucket}::text, ${key}::text FROM recent WHERE recent.n < ${limit}::int
    RETURNING id`;

  // Opportunistic cleanup keeps the table small without a cron job.
  if (Math.random() < 0.02) {
    void q`DELETE FROM rate_events WHERE created_at < now() - interval '2 days'`.catch(() => {});
  }
  return rows.length > 0;
}

/** Stable, non-reversible per-visitor key — raw IPs are never stored. */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  const salt = process.env.RATE_LIMIT_SALT ?? "portfolio";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
