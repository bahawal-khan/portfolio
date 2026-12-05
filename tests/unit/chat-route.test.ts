import { beforeEach, describe, expect, it, vi } from "vitest";

const allow = vi.fn();
const stream = vi.fn();
const sqlCalls: string[] = [];

vi.mock("@/lib/server/db", () => ({
  ensureSchema: async () => {},
  sql: () => (strings: TemplateStringsArray) => {
    const text = strings.join("?");
    sqlCalls.push(text);
    if (text.includes("FROM chat_messages")) return Promise.resolve([]);
    return Promise.resolve([]);
  },
}));
vi.mock("@/lib/server/rateLimit", () => ({ allow: (...a: unknown[]) => allow(...a), clientKey: () => "ipkey" }));
vi.mock("@/lib/server/contactTools", () => ({ CONTACT_TOOLS: [], runContactTool: vi.fn() }));
vi.mock("@/lib/server/groq", () => ({
  groqConfigured: () => Boolean(process.env.GROQ_API_KEY),
  streamCompletion: (...a: unknown[]) => stream(...a),
}));

import { POST } from "@/app/api/chat/stream/route";

const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(new Request("http://x.test/api/chat/stream", { method: "POST", headers, body: JSON.stringify(body) }));

async function readSse(res: Response) {
  const text = await res.text();
  return text
    .split("\n\n")
    .filter(Boolean)
    .map((b) => ({ event: /event: (\w+)/.exec(b)?.[1], data: JSON.parse(/data: (.*)/.exec(b)![1]) }));
}

beforeEach(() => {
  sqlCalls.length = 0;
  allow.mockReset().mockResolvedValue(true);
  stream.mockReset().mockImplementation(async function* () {
    yield { type: "token", text: "Hello" };
    yield { type: "token", text: " there" };
  });
  vi.stubEnv("GROQ_API_KEY", "gsk_x");
  vi.stubEnv("DATABASE_URL", "postgres://x");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/chat/stream", () => {
  it("streams tokens then done, and saves the assistant reply", async () => {
    const res = await post({ message: "hi" });
    expect(res.headers.get("content-type")).toContain("text/event-stream");
    const events = await readSse(res);
    expect(events.map((e) => e.event)).toEqual(["token", "token", "done"]);
    expect(events[0].data.token).toBe("Hello");
    expect(sqlCalls.filter((q) => q.includes("INSERT INTO chat_messages"))).toHaveLength(2);
  });

  it("disables caching and proxy buffering for the stream", async () => {
    const res = await post({ message: "hi" });
    expect(res.headers.get("cache-control")).toContain("no-cache");
    expect(res.headers.get("x-accel-buffering")).toBe("no");
  });

  it("sets an httpOnly thread cookie for a new visitor", async () => {
    const res = await post({ message: "hi" });
    expect(res.headers.get("set-cookie")).toMatch(/portfolio_thread=.*HttpOnly/i);
  });

  it("ignores a forged thread id in the body (only the cookie counts)", async () => {
    const res = await post({ message: "hi", threadId: "00000000-0000-0000-0000-000000000000" });
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toContain("portfolio_thread=");
  });

  it.each([{}, { message: "" }, { message: "   " }, { message: "x".repeat(2001) }, { message: 5 }])(
    "rejects invalid body %j with 400",
    async (body) => {
      expect((await post(body)).status).toBe(400);
      expect(stream).not.toHaveBeenCalled();
    }
  );

  it("returns 503 without a generic leak of env names in production", async () => {
    vi.stubEnv("GROQ_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const res = await post({ message: "hi" });
    expect(res.status).toBe(503);
    const text = JSON.stringify(await res.json());
    expect(text).not.toMatch(/GROQ|DATABASE_URL|\.env/);
  });

  it("tells the developer what is missing outside production", async () => {
    vi.stubEnv("GROQ_API_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(JSON.stringify(await (await post({ message: "hi" })).json())).toContain("GROQ_API_KEY");
  });

  it("answers with the rate-limit message and never calls the model", async () => {
    allow.mockResolvedValue(false);
    const events = await readSse(await post({ message: "hi" }));
    expect(events[0].event).toBe("error");
    expect(stream).not.toHaveBeenCalled();
  });

  it("hides provider errors from visitors in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    stream.mockImplementation(async function* () {
      throw new Error('Groq 429 for model "openai/gpt-oss-20b": org_01abc secret detail');
    });
    const events = await readSse(await post({ message: "hi" }));
    const err = events.find((e) => e.event === "error")!;
    expect(JSON.stringify(err.data)).not.toMatch(/Groq|org_01|gpt-oss/);
  });

  it("shows provider errors in development to help debugging", async () => {
    vi.stubEnv("NODE_ENV", "development");
    stream.mockImplementation(async function* () {
      throw new Error("Groq 429 rate limit");
    });
    const events = await readSse(await post({ message: "hi" }));
    expect(JSON.stringify(events.find((e) => e.event === "error")!.data)).toContain("Groq 429");
  });
});
