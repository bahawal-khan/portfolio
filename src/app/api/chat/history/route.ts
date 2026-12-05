import { NextResponse } from "next/server";
import { ensureSchema, sql } from "@/lib/server/db";
import { existingThreadId } from "@/lib/server/thread";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Read-only: never issues a cookie, so merely loading the page creates no thread.
export async function GET(request: Request) {
  const threadId = existingThreadId(request);
  if (!threadId || !process.env.DATABASE_URL) return NextResponse.json({ messages: [] });

  try {
    await ensureSchema();
    const rows = await sql()`
      SELECT role, content FROM (
        SELECT id, role, content FROM chat_messages WHERE thread_id = ${threadId} ORDER BY id DESC LIMIT 100
      ) recent ORDER BY id ASC`;
    return NextResponse.json({ messages: rows });
  } catch (err) {
    console.error("[chat] history failed", err);
    return NextResponse.json({ messages: [] });
  }
}
