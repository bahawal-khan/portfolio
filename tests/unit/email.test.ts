import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanBody, cleanLine, emailConfigured, sendToOwnerDetailed } from "@/lib/server/email";

describe("sanitisers", () => {
  it("cleanLine removes CR/LF so headers cannot be injected", () => {
    const out = cleanLine("Bob\r\nBcc: attacker@evil.com", 100);
    expect(out).not.toMatch(/[\r\n]/);
  });

  it("cleanLine strips control bytes and trims and truncates", () => {
    expect(cleanLine("  hi\x00there  ", 100)).toBe("hi there");
    expect(cleanLine("a".repeat(500), 10)).toHaveLength(10);
  });

  it("cleanBody keeps newlines but strips control bytes", () => {
    expect(cleanBody("line1\r\nline2\x07", 100)).toBe("line1\nline2");
  });
});

describe("sendToOwnerDetailed", () => {
  const args = { fromName: "Ali", replyTo: "ali@example.com", subject: "Hello", body: "Hi there" };

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it("reports not configured without a key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(emailConfigured()).toBe(false);
    const r = await sendToOwnerDetailed(args);
    expect(r.ok).toBe(false);
    expect(r.detail).toMatch(/RESEND_API_KEY/);
  });

  it("posts to Resend with bearer auth and returns ok", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.com");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const r = await sendToOwnerDetailed(args);
    expect(r.ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test_key");
    const body = JSON.parse(init.body);
    expect(body.to).toEqual(["owner@example.com"]);
    expect(body.reply_to).toBe("ali@example.com");
  });

  it("drops an invalid reply-to instead of forwarding it", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendToOwnerDetailed({ ...args, replyTo: "not an email\r\nBcc: x@y.z" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).reply_to).toBeUndefined();
  });

  it("sanitises the subject before sending", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendToOwnerDetailed({ ...args, subject: "Hi\r\nBcc: x@y.z" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).subject).not.toMatch(/[\r\n]/);
  });

  it("returns the provider detail on a non-2xx response", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("only your own email", { status: 403 })));
    const r = await sendToOwnerDetailed(args);
    expect(r).toMatchObject({ ok: false });
    expect(r.detail).toContain("403");
  });

  it("never throws on a network failure", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    await expect(sendToOwnerDetailed(args)).resolves.toMatchObject({ ok: false });
  });
});
