import { ensureSchema, sql } from "./db";
import { cleanBody, cleanLine, emailConfigured, sendToOwner } from "./email";
import { allow } from "./rateLimit";
import type { ToolSpec } from "./groq";

export const CONTACT_TOOLS: ToolSpec[] = [
  {
    type: "function",
    function: {
      name: "draft_contact_message",
      description:
        "Save a draft message from the visitor to the portfolio owner. Call only once you have the visitor's name, a way to reach them (email or phone) and their message. Does NOT send anything. Call again to revise the draft.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "The visitor's name" },
          contact: { type: "string", description: "The visitor's email address or phone number" },
          topic: { type: "string", description: "A short subject, e.g. 'Meeting request'" },
          message: { type: "string", description: "The message to relay, written in the visitor's voice" },
        },
        required: ["name", "contact", "message"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "send_contact_message",
      description:
        "Send the saved draft to the portfolio owner. Only call after the visitor has explicitly confirmed the draft in their latest message.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "cancel_contact_message",
      description: "Discard the saved draft when the visitor declines or changes their mind.",
      parameters: { type: "object", properties: {} },
    },
  },
];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^\+?\d[\d\-\s().]{6,}\d$/;

const YES = new Set([
  "yes", "y", "yeah", "yep", "yup", "sure", "ok", "okay", "confirm", "confirmed", "correct",
  "send", "send it", "go ahead", "do it", "please send", "yes please", "looks good", "sounds good",
  "yes send it", "yes go ahead", "that's fine", "thats fine", "perfect",
]);
const BLOCK = /\b(no|not|don'?t|dont|wait|change|edit|cancel|stop|instead|actually)\b/;

/** Server-side human-in-the-loop gate: the visitor's own message must be a clear yes. */
export function isExplicitConfirmation(text: string): boolean {
  const t = text.toLowerCase().replace(/[^\w\s']/g, " ").replace(/\s+/g, " ").trim();
  if (!t || t.length > 60 || BLOCK.test(t)) return false;
  return YES.has(t) || [...YES].some((w) => t.startsWith(`${w} `));
}

type Ctx = { threadId: string; ipKey: string; lastUserMessage: string };

export async function runContactTool(name: string, rawArgs: string, ctx: Ctx): Promise<string> {
  await ensureSchema();
  const q = sql();

  if (name === "draft_contact_message") {
    let args: Record<string, unknown> = {};
    try {
      args = JSON.parse(rawArgs || "{}");
    } catch {
      return JSON.stringify({ status: "error", reason: "invalid arguments" });
    }
    const visitor = cleanLine(String(args.name ?? ""), 100);
    const contact = cleanLine(String(args.contact ?? ""), 200);
    const topic = cleanLine(String(args.topic ?? "Portfolio message"), 80) || "Portfolio message";
    const message = cleanBody(String(args.message ?? ""), 4000);

    if (!visitor || !message) {
      return JSON.stringify({ status: "missing", reason: "name and message are required" });
    }
    if (!EMAIL_RE.test(contact) && !PHONE_RE.test(contact)) {
      return JSON.stringify({ status: "missing", reason: "contact must be a valid email address or phone number" });
    }

    await q`
      INSERT INTO contact_drafts (thread_id, name, contact, topic, message, updated_at)
      VALUES (${ctx.threadId}, ${visitor}, ${contact}, ${topic}, ${message}, now())
      ON CONFLICT (thread_id) DO UPDATE
        SET name = EXCLUDED.name, contact = EXCLUDED.contact, topic = EXCLUDED.topic,
            message = EXCLUDED.message, updated_at = now()`;
    return JSON.stringify({
      status: "draft_saved",
      draft: { name: visitor, contact, topic, message },
      next: "Show the visitor this draft and ask them to reply 'yes' to send it or tell you what to change. Do not claim it was sent.",
    });
  }

  if (name === "cancel_contact_message") {
    await q`DELETE FROM contact_drafts WHERE thread_id = ${ctx.threadId}`;
    return JSON.stringify({ status: "cancelled" });
  }

  if (name === "send_contact_message") {
    const rows = await q`SELECT name, contact, topic, message FROM contact_drafts WHERE thread_id = ${ctx.threadId}`;
    const draft = rows[0] as { name: string; contact: string; topic: string; message: string } | undefined;
    if (!draft) return JSON.stringify({ status: "no_draft", next: "Collect the details and call draft_contact_message first." });

    // Enforced in code, not in the prompt: no explicit "yes" from the visitor, no email.
    if (!isExplicitConfirmation(ctx.lastUserMessage)) {
      return JSON.stringify({ status: "not_confirmed", next: "Ask the visitor to reply 'yes' to confirm sending." });
    }
    if (!emailConfigured()) {
      return JSON.stringify({ status: "unavailable", next: "Email relay is not available right now; point them to the contact form or the email address." });
    }
    const within =
      (await allow("chat-contact-thread", ctx.threadId, 3, 3600)) &&
      (await allow("chat-contact-ip", ctx.ipKey, 5, 3600));
    if (!within) return JSON.stringify({ status: "rate_limited", next: "Tell the visitor the send limit was reached and to try later or use the contact form." });

    const body = `Name: ${draft.name}\nContact: ${draft.contact}\nTopic: ${draft.topic}\n\n${draft.message}\n\n— relayed by the portfolio assistant`;
    const ok = await sendToOwner({
      fromName: draft.name,
      replyTo: draft.contact,
      subject: `Portfolio chat: ${draft.topic} – ${draft.name}`,
      body,
    });
    if (!ok) return JSON.stringify({ status: "failed", next: "Apologise briefly and suggest the contact form or email address." });

    await q`DELETE FROM contact_drafts WHERE thread_id = ${ctx.threadId}`;
    return JSON.stringify({ status: "sent" });
  }

  return JSON.stringify({ status: "error", reason: "unknown tool" });
}
