import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureSchema, sql } from "@/lib/server/db";
import { allow, clientKey } from "@/lib/server/rateLimit";
import { existingThreadId, newThreadId, setThreadCookie } from "@/lib/server/thread";
import { buildKnowledge, PERSONA } from "@/lib/server/knowledge";
import { groqConfigured, streamCompletion, type ChatMessage, type ToolCall } from "@/lib/server/groq";
import { CONTACT_TOOLS, runContactTool } from "@/lib/server/contactTools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.object({ message: z.string().trim().min(1).max(2000) });

const UNAVAILABLE =
  "The assistant is temporarily unavailable — feel free to reach out directly via the contact section.";
const RATE_LIMITED =
  "You've reached the message limit for now — please try again later, or use the contact form to reach Bahawal directly.";

const MAX_TOOL_ROUNDS = 3;
const HISTORY_LIMIT = 8;
const KNOWLEDGE = buildKnowledge();

const sse = (event: string, data: unknown) =>
  `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

export async function POST(request: Request) {
  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid message." }, { status: 400 });
  }
  const userText = parsed.message;

  if (!groqConfigured() || !process.env.DATABASE_URL) {
    const missing = [
      !groqConfigured() ? "GROQ_API_KEY" : null,
      !process.env.DATABASE_URL ? "DATABASE_URL" : null,
    ].filter(Boolean);
    console.error(`[chat] not configured, missing: ${missing.join(", ")}`);
    // In local development say exactly what is missing; never leak this in production.
    const hint =
      process.env.NODE_ENV !== "production"
        ? `Chat is not configured yet. Add ${missing.join(" and ")} to .env.local and restart npm run dev.`
        : UNAVAILABLE;
    return NextResponse.json({ error: hint }, { status: 503 });
  }

  const threadId = existingThreadId(request) ?? newThreadId();
  const isNewThread = existingThreadId(request) === null;
  const ipKey = clientKey(request);

  let history: { role: "user" | "assistant"; content: string }[];
  let draftNote = "";
  let withinBudget: boolean;
  try {
    await ensureSchema();
    withinBudget =
      (await allow("chat-thread", threadId, 20, 3600)) && (await allow("chat-ip", ipKey, 60, 3600));

    if (withinBudget) {
      const q = sql();
      await q`INSERT INTO chat_messages (thread_id, role, content) VALUES (${threadId}, 'user', ${userText})`;
      const [rows, drafts] = await Promise.all([
        q`SELECT role, content FROM chat_messages WHERE thread_id = ${threadId} ORDER BY id DESC LIMIT ${HISTORY_LIMIT}`,
        q`SELECT name, contact, topic, message FROM contact_drafts WHERE thread_id = ${threadId}`,
      ]);
      history = (rows as { role: "user" | "assistant"; content: string }[]).reverse();
      const d = drafts[0] as { name: string; contact: string; topic: string; message: string } | undefined;
      if (d) {
        draftNote = `\n\nA contact draft is pending for this visitor (NOT yet sent):\nName: ${d.name}\nContact: ${d.contact}\nTopic: ${d.topic}\nMessage: ${d.message}\nIf the visitor's latest message clearly confirms, call send_contact_message. If they want changes, call draft_contact_message with the revised fields. If they decline, call cancel_contact_message.`;
      }
    } else {
      history = [];
    }
  } catch (err) {
    console.error("[chat] setup failed", err);
    return NextResponse.json(
      { error: process.env.NODE_ENV !== "production" ? `Database error (dev info): ${String(err)}` : UNAVAILABLE },
      { status: 503 }
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => controller.enqueue(encoder.encode(sse(event, data)));

      if (!withinBudget) {
        send("error", { message: RATE_LIMITED });
        controller.close();
        return;
      }

      const messages: ChatMessage[] = [
        { role: "system", content: `${PERSONA}\n\n<KNOWLEDGE>\n${KNOWLEDGE}</KNOWLEDGE>${draftNote}` },
        ...history.map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }) as ChatMessage),
      ];

      let finalText = "";
      try {
        for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
          let roundText = "";
          let calls: ToolCall[] = [];

          for await (const ev of streamCompletion(messages, round < MAX_TOOL_ROUNDS ? CONTACT_TOOLS : [], request.signal)) {
            if (ev.type === "token") {
              roundText += ev.text;
              finalText += ev.text;
              send("token", { token: ev.text });
            } else {
              calls = ev.calls;
            }
          }

          if (calls.length === 0) break;

          messages.push({
            role: "assistant",
            content: roundText || null,
            tool_calls: calls.map((c) => ({
              id: c.id,
              type: "function" as const,
              function: { name: c.name, arguments: c.arguments || "{}" },
            })),
          });
          for (const call of calls) {
            const result = await runContactTool(call.name, call.arguments, {
              threadId,
              ipKey,
              lastUserMessage: userText,
            });
            messages.push({ role: "tool", tool_call_id: call.id, content: result });
          }
        }

        if (finalText.trim()) {
          await sql()`INSERT INTO chat_messages (thread_id, role, content) VALUES (${threadId}, 'assistant', ${finalText})`;
        } else {
          send("error", { message: UNAVAILABLE });
        }
        send("done", {});
      } catch (err) {
        console.error("[chat] generation failed", err);
        send("error", {
          message: process.env.NODE_ENV !== "production" ? `Chat failed (dev info): ${String(err)}` : UNAVAILABLE,
        });
      } finally {
        controller.close();
      }
    },
  });

  const response = new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
  if (isNewThread) setThreadCookie(response, threadId);
  return response;
}
