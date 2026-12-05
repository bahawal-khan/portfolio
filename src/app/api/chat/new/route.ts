import { NextResponse } from "next/server";
import { newThreadId, setThreadCookie } from "@/lib/server/thread";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// "New conversation": issue a fresh thread cookie. The old thread stays in the
// database but is no longer referenced by this visitor.
export async function POST() {
  const response = NextResponse.json({ ok: true });
  setThreadCookie(response, newThreadId());
  return response;
}
