import { beforeEach, describe, expect, it, vi } from "vitest";

const sqlCalls: unknown[][] = [];
const allow = vi.fn();
const sendToOwnerDetailed = vi.fn();

vi.mock("@/lib/server/db", () => ({
  ensureSchema: async () => {},
  sql: () => (strings: TemplateStringsArray, ...values: unknown[]) => {
    sqlCalls.push([strings.join("?"), ...values]);
    return Promise.resolve([{ id: 7 }]);
  },
}));
vi.mock("@/lib/server/rateLimit", () => ({ allow: (...a: unknown[]) => allow(...a), clientKey: () => "ipkey" }));
vi.mock("@/lib/server/email", async (orig) => ({
  ...(await orig<typeof import("@/lib/server/email")>()),
  emailConfigured: () => Boolean(process.env.RESEND_API_KEY),
  sendToOwnerDetailed: (...a: unknown[]) => sendToOwnerDetailed(...a),
}));

import { POST } from "@/app/api/contact/route";

const post = (body: unknown, raw = false) =>
  POST(new Request("http://x.test/api/contact", { method: "POST", body: raw ? (body as string) : JSON.stringify(body) }));
const valid = { name: "Ali Khan", email: "ali@example.com", message: "Hello, I would like to talk about a role." };

beforeEach(() => {
  sqlCalls.length = 0;
  allow.mockReset().mockResolvedValue(true);
  sendToOwnerDetailed.mockReset().mockResolvedValue({ ok: true });
  vi.stubEnv("DATABASE_URL", "postgres://x");
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/contact", () => {
  it("accepts a valid message, stores it, emails it and marks it emailed", async () => {
    const res = await post(valid);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sendToOwnerDetailed).toHaveBeenCalledOnce();
    expect(sqlCalls.some((c) => String(c[0]).includes("INSERT INTO contact_messages"))).toBe(true);
    expect(sqlCalls.some((c) => String(c[0]).includes("emailed = true"))).toBe(true);
  });

  it.each([
    ["empty name", { ...valid, name: "" }],
    ["bad email", { ...valid, email: "nope" }],
    ["short message", { ...valid, message: "hi" }],
    ["huge message", { ...valid, message: "x".repeat(4001) }],
    ["huge name", { ...valid, name: "n".repeat(101) }],
    ["missing fields", {}],
  ])("rejects %s with 400 and does not touch the database", async (_n, body) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect((await res.json()).ok).toBe(false);
    expect(sqlCalls).toHaveLength(0);
  });

  it("rejects malformed JSON with 400", async () => {
    expect((await post("{not json", true)).status).toBe(400);
  });

  it("rejects a non-object JSON body", async () => {
    expect((await post("[1,2,3]", true)).status).toBe(400);
  });

  it("silently drops honeypot submissions (no db, no email)", async () => {
    const res = await post({ ...valid, website: "http://spam.test" });
    expect(await res.json()).toEqual({ ok: true });
    expect(sqlCalls).toHaveLength(0);
    expect(sendToOwnerDetailed).not.toHaveBeenCalled();
  });

  it("returns 503 when the server is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await post(valid)).status).toBe(503);
  });

  it("returns 429 when rate limited and sends nothing", async () => {
    allow.mockResolvedValue(false);
    const res = await post(valid);
    expect(res.status).toBe(429);
    expect(sendToOwnerDetailed).not.toHaveBeenCalled();
  });

  it("keeps the message stored but reports 502 when email delivery fails", async () => {
    sendToOwnerDetailed.mockResolvedValue({ ok: false, detail: "Resend 403: only your own email" });
    const res = await post(valid);
    expect(res.status).toBe(502);
    expect(sqlCalls.some((c) => String(c[0]).includes("INSERT INTO contact_messages"))).toBe(true);
    expect(sqlCalls.some((c) => String(c[0]).includes("emailed = true"))).toBe(false);
  });

  it("uses parameterised queries, so SQL in the message is just data", async () => {
    const evil = "Robert'); DROP TABLE contact_messages;-- please call me";
    await post({ ...valid, message: evil });
    const insert = sqlCalls.find((c) => String(c[0]).includes("INSERT INTO contact_messages"))!;
    expect(String(insert[0])).not.toContain("DROP TABLE");
    expect(insert).toContain(evil);
  });

  it("returns 500 with a generic message on an unexpected failure", async () => {
    sendToOwnerDetailed.mockRejectedValue(new Error("secret internal detail"));
    const res = await post(valid);
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("secret internal detail");
  });
});
