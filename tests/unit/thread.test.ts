import { NextResponse } from "next/server";
import { describe, expect, it } from "vitest";
import { existingThreadId, newThreadId, setThreadCookie, THREAD_COOKIE } from "@/lib/server/thread";

const req = (cookie?: string) => new Request("http://x.test", { headers: cookie ? { cookie } : {} });

describe("thread cookie", () => {
  it("reads a valid uuid", () => {
    const id = newThreadId();
    expect(existingThreadId(req(`${THREAD_COOKIE}=${id}`))).toBe(id);
  });

  it("finds the cookie among others", () => {
    const id = newThreadId();
    expect(existingThreadId(req(`a=1; ${THREAD_COOKIE}=${id}; b=2`))).toBe(id);
  });

  it.each(["", "abc", "'; DROP TABLE chat_messages;--", "../../etc/passwd", "1234", "<script>alert(1)</script>"])(
    "rejects malformed value %j",
    (value) => {
      expect(existingThreadId(req(`${THREAD_COOKIE}=${value}`))).toBeNull();
    }
  );

  it("returns null with no cookie", () => {
    expect(existingThreadId(req())).toBeNull();
  });

  it("generates unique ids", () => {
    expect(newThreadId()).not.toBe(newThreadId());
  });

  it("sets an httpOnly, SameSite=Lax cookie", () => {
    const res = NextResponse.json({});
    setThreadCookie(res, newThreadId());
    const c = res.cookies.get(THREAD_COOKIE)!;
    expect(c.httpOnly).toBe(true);
    expect(c.sameSite).toBe("lax");
    expect(c.path).toBe("/");
  });

  it("is Secure in production", () => {
    const original = process.env.NODE_ENV;
    (process.env as Record<string, string>).NODE_ENV = "production";
    try {
      const res = NextResponse.json({});
      setThreadCookie(res, newThreadId());
      expect(res.cookies.get(THREAD_COOKIE)!.secure).toBe(true);
    } finally {
      (process.env as Record<string, string>).NODE_ENV = original;
    }
  });
});
