import { beforeEach, describe, expect, it, vi } from "vitest";

const sqlMock = vi.fn();
vi.mock("@/lib/server/db", () => ({
  ensureSchema: async () => {},
  sql: () => (...a: unknown[]) => sqlMock(...a),
}));

describe("API surface", () => {
  beforeEach(() => {
    sqlMock.mockReset().mockResolvedValue([]);
  });

  it("mutating routes export only POST (no accidental GET/PUT/DELETE handlers)", async () => {
    const contact = await import("@/app/api/contact/route");
    const stream = await import("@/app/api/chat/stream/route");
    for (const m of [contact, stream]) {
      expect(typeof m.POST).toBe("function");
      for (const verb of ["GET", "PUT", "PATCH", "DELETE"]) expect(m).not.toHaveProperty(verb);
    }
  });

  it("health endpoint returns booleans only, never secret values", async () => {
    vi.stubEnv("GROQ_API_KEY", "gsk_SUPERSECRETVALUE1234567890");
    vi.stubEnv("RESEND_API_KEY", "re_SUPERSECRETVALUE1234567890");
    vi.stubEnv("DATABASE_URL", "postgres://user:hunter2hunter2@host/db");
    const { GET } = await import("@/app/api/health/route");
    const res = await GET(new Request("http://x.test/api/health"));
    const text = await res.text();
    expect(text).not.toContain("SUPERSECRET");
    expect(text).not.toContain("hunter2");
    expect(JSON.parse(text)).toMatchObject({ ok: true, database: true, llm: true, email: true });
  });

  it("the deep health check (real outbound calls) is disabled in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("GROQ_API_KEY", "gsk_x");
    vi.stubEnv("DATABASE_URL", "postgres://x");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { GET } = await import("@/app/api/health/route");
    const res = await GET(new Request("http://x.test/api/health?deep=1"));
    const body = await res.json();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sqlMock).not.toHaveBeenCalled();
    expect(body.checks).toBeUndefined();
    vi.unstubAllGlobals();
  });
});
