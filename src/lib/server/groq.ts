// Minimal streaming client for Groq's OpenAI-compatible chat completions API.
// Uses fetch + SSE parsing directly (no SDK) so it runs unchanged on Vercel's
// Node runtime and keeps the dependency surface small.

export type ToolCall = { id: string; name: string; arguments: string };

export type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[] }
  | { role: "tool"; tool_call_id: string; content: string };

export type ToolSpec = {
  type: "function";
  function: { name: string; description: string; parameters: Record<string, unknown> };
};

export type StreamEvent =
  | { type: "token"; text: string }
  | { type: "tool_calls"; calls: ToolCall[] };

const BASE_URL = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";
const ENDPOINT = `${BASE_URL}/chat/completions`;

export function groqConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

export function chatModel(): string {
  return process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";
}

// If the configured model is unavailable on the account (renamed, retired or
// not enabled), fall back to other Groq-hosted models instead of failing.
const FALLBACK_MODELS: string[] = [];

function modelCandidates(): string[] {
  return [...new Set([chatModel(), ...FALLBACK_MODELS])];
}

async function request(body: Record<string, unknown>, signal?: AbortSignal): Promise<Response> {
  return fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal,
  });
}

export async function* streamCompletion(
  messages: ChatMessage[],
  tools: ToolSpec[],
  signal?: AbortSignal
): AsyncGenerator<StreamEvent> {
  let res: Response | null = null;
  let lastError = "";

  for (const model of modelCandidates()) {
    const base: Record<string, unknown> = {
      model,
      messages,
      stream: true,
      temperature: 0.3,
      max_completion_tokens: 700,
      tools,
      tool_choice: "auto",
    };
    // gpt-oss models are reasoning models: keep the reasoning short so the
    // visitor is not left waiting, and never stream it to the browser.
    if (/gpt-oss/i.test(model)) base.reasoning_effort = "low";
    if (tools.length === 0) {
      delete base.tools;
      delete base.tool_choice;
    }

    let attempt = await request(base, signal);
    if (attempt.status === 400 && base.reasoning_effort) {
      // Some model ids reject reasoning_effort — retry once without it.
      delete base.reasoning_effort;
      attempt = await request(base, signal);
    }
    if (attempt.ok && attempt.body) {
      res = attempt;
      break;
    }

    let detail = await attempt.text().catch(() => "");
    if (attempt.status === 429) {
      // Per-minute token limit: Groq says how long to wait. A short wait
      // is better than showing the visitor an error.
      const m = /try again in ([\d.]+)s/i.exec(detail);
      const wait = m ? Math.ceil(parseFloat(m[1])) : 0;
      if (wait > 0 && wait <= 25 && !/per day|\(TPD\)/i.test(detail)) {
        await new Promise((r) => setTimeout(r, (wait + 1) * 1000));
        attempt = await request(base, signal);
        if (attempt.ok && attempt.body) {
          res = attempt;
          break;
        }
        detail = await attempt.text().catch(() => "");
      }
    }
    lastError = `Groq ${attempt.status} for model "${model}": ${detail.slice(0, 300)}`;
    console.error("[groq]", lastError);
    // A bad key will not be fixed by another model.
    if (attempt.status === 401) break;
  }

  if (!res || !res.body) throw new Error(lastError || "Groq request failed");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const calls = new Map<number, ToolCall>();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let newline: number;
    while ((newline = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;

      let chunk: {
        choices?: {
          delta?: {
            content?: string | null;
            tool_calls?: { index: number; id?: string; function?: { name?: string; arguments?: string } }[];
          };
        }[];
      };
      try {
        chunk = JSON.parse(data);
      } catch {
        continue; // ignore a malformed chunk rather than breaking the stream
      }

      const delta = chunk.choices?.[0]?.delta;
      if (!delta) continue;
      if (delta.content) yield { type: "token", text: delta.content };

      for (const tc of delta.tool_calls ?? []) {
        const existing = calls.get(tc.index) ?? { id: "", name: "", arguments: "" };
        if (tc.id) existing.id = tc.id;
        if (tc.function?.name) existing.name += tc.function.name;
        if (tc.function?.arguments) existing.arguments += tc.function.arguments;
        calls.set(tc.index, existing);
      }
    }
  }

  if (calls.size > 0) {
    const ordered = [...calls.entries()].sort((a, b) => a[0] - b[0]).map(([, c], i) => ({
      ...c,
      id: c.id || `call_${i}`,
    }));
    yield { type: "tool_calls", calls: ordered };
  }
}
