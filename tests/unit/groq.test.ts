import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chatModel, groqConfigured, streamCompletion, type StreamEvent } from "@/lib/server/groq";

const sse = (...chunks: unknown[]) =>
  new Response(
    chunks.map((c) => `data: ${typeof c === "string" ? c : JSON.stringify(c)}\n\n`).join(""),
    { status: 200, headers: { "Content-Type": "text/event-stream" } }
  );
const delta = (content: string) => ({ choices: [{ delta: { content } }] });

async function collect(gen: AsyncGenerator<StreamEvent>) {
  const out: StreamEvent[] = [];
  for await (const e of gen) out.push(e);
  return out;
}
const msgs = [{ role: "user" as const, content: "hi" }];

beforeEach(() => {
  vi.stubEnv("GROQ_API_KEY", "gsk_test");
  vi.stubEnv("GROQ_MODEL", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("config", () => {
  it("defaults to the gpt-oss model", () => {
    expect(chatModel()).toBe("openai/gpt-oss-20b");
  });
  it("honours GROQ_MODEL", () => {
    vi.stubEnv("GROQ_MODEL", "some/other-model");
    expect(chatModel()).toBe("some/other-model");
  });
  it("is unconfigured without a key", () => {
    vi.stubEnv("GROQ_API_KEY", "");
    expect(groqConfigured()).toBe(false);
  });
});

describe("streamCompletion", () => {
  it("yields tokens in order and ignores [DONE] and bad chunks", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(sse(delta("Hel"), "{broken", delta("lo"), "[DONE]")));
    const events = await collect(streamCompletion(msgs, []));
    expect(events).toEqual([
      { type: "token", text: "Hel" },
      { type: "token", text: "lo" },
    ]);
  });

  it("handles a chunk split across network reads", async () => {
    const line = `data: ${JSON.stringify(delta("split"))}\n\n`;
    const enc = new TextEncoder();
    const body = new ReadableStream({
      start(c) {
        c.enqueue(enc.encode(line.slice(0, 15)));
        c.enqueue(enc.encode(line.slice(15)));
        c.close();
      },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body, { status: 200 })));
    expect(await collect(streamCompletion(msgs, []))).toEqual([{ type: "token", text: "split" }]);
  });

  it("assembles tool calls from fragments", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        sse(
          { choices: [{ delta: { tool_calls: [{ index: 0, id: "c1", function: { name: "draft_contact_message", arguments: '{"na' } }] } }] },
          { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: 'me":"Ali"}' } }] } }] }
        )
      )
    );
    const events = await collect(streamCompletion(msgs, [{ type: "function", function: { name: "x", description: "", parameters: {} } }]));
    expect(events).toEqual([
      { type: "tool_calls", calls: [{ id: "c1", name: "draft_contact_message", arguments: '{"name":"Ali"}' }] },
    ]);
  });

  it("sends reasoning_effort low for gpt-oss and omits tools when none are given", async () => {
    const fetchMock = vi.fn().mockResolvedValue(sse(delta("ok")));
    vi.stubGlobal("fetch", fetchMock);
    await collect(streamCompletion(msgs, []));
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.reasoning_effort).toBe("low");
    expect(body.tools).toBeUndefined();
    expect(body.stream).toBe(true);
    expect(body.max_completion_tokens).toBeLessThanOrEqual(1000);
  });

  it("uses the server-side key only in the Authorization header", async () => {
    const fetchMock = vi.fn().mockResolvedValue(sse(delta("ok")));
    vi.stubGlobal("fetch", fetchMock);
    await collect(streamCompletion(msgs, []));
    const init = fetchMock.mock.calls[0][1];
    expect(init.headers.Authorization).toBe("Bearer gsk_test");
    expect(init.body).not.toContain("gsk_test");
  });

  it("retries once without reasoning_effort after a 400", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("bad", { status: 400 }))
      .mockResolvedValueOnce(sse(delta("fine")));
    vi.stubGlobal("fetch", fetchMock);
    const events = await collect(streamCompletion(msgs, []));
    expect(events).toEqual([{ type: "token", text: "fine" }]);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).reasoning_effort).toBeUndefined();
  });

  it("waits and retries a short per-minute rate limit", async () => {
    vi.useFakeTimers();
    const limited = new Response(
      JSON.stringify({ error: { message: "Rate limit reached ... on tokens per minute (TPM) ... Please try again in 2s." } }),
      { status: 429 }
    );
    const fetchMock = vi.fn().mockResolvedValueOnce(limited).mockResolvedValueOnce(sse(delta("after wait")));
    vi.stubGlobal("fetch", fetchMock);
    const p = collect(streamCompletion(msgs, []));
    await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toEqual([{ type: "token", text: "after wait" }]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not wait on a daily (TPD) limit and surfaces a readable error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("Rate limit reached on tokens per day (TPD) ... try again in 19m50s", { status: 429 })
    );
    vi.stubGlobal("fetch", fetchMock);
    await expect(collect(streamCompletion(msgs, []))).rejects.toThrow(/Groq 429/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("stops immediately on 401", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("invalid key", { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(collect(streamCompletion(msgs, []))).rejects.toThrow(/Groq 401/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
