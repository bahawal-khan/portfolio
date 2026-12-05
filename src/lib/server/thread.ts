import { randomUUID } from "node:crypto";
import type { NextResponse } from "next/server";

export const THREAD_COOKIE = "portfolio_thread";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/** The thread id comes only from our own httpOnly cookie — never from the body. */
export function existingThreadId(request: Request): string | null {
  const value = readCookie(request, THREAD_COOKIE);
  return value && UUID.test(value) ? value : null;
}

export function newThreadId(): string {
  return randomUUID();
}

export function setThreadCookie(response: NextResponse, threadId: string) {
  response.cookies.set(THREAD_COOKIE, threadId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}
