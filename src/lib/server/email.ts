import { owner } from "@/lib/content";

// Header values must never carry CR/LF or control bytes (header injection);
// the body only needs control bytes stripped — newlines are legitimate there.
const HEADER_CONTROL = /[\r\n\x00-\x08\x0b\x0c\x0e-\x1f]/g;
const BODY_CONTROL = /[\x00-\x08\x0b\x0c\x0e-\x1f]/g;

export const cleanLine = (value: string, max: number) =>
  value.replace(HEADER_CONTROL, " ").trim().slice(0, max);

export const cleanBody = (value: string, max: number) =>
  value.replace(/\r\n?/g, "\n").replace(BODY_CONTROL, " ").trim().slice(0, max);

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

type SendArgs = {
  fromName: string;
  replyTo: string;
  subject: string;
  body: string;
};

/**
 * Sends one email to the portfolio owner through Resend's REST API.
 * Never throws — returns false on any failure so callers can respond honestly
 * without leaking provider details to visitors.
 */
export async function sendToOwner(args: SendArgs): Promise<boolean> {
  return (await sendToOwnerDetailed(args)).ok;
}

export async function sendToOwnerDetailed({
  fromName,
  replyTo,
  subject,
  body,
}: SendArgs): Promise<{ ok: boolean; detail?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[email] RESEND_API_KEY is not set");
    return { ok: false, detail: "RESEND_API_KEY is not set" };
  }

  const to = process.env.CONTACT_TO_EMAIL || owner.email;
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";
  const safeReplyTo = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(replyTo) ? replyTo : undefined;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: cleanLine(subject, 140),
        text: `${cleanLine(fromName, 100)} wrote:\n\n${cleanBody(body, 6000)}`,
        ...(safeReplyTo ? { reply_to: safeReplyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("[email] Resend responded", res.status, text);
      return { ok: false, detail: `Resend ${res.status}: ${text.slice(0, 240)}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("[email] send failed", err);
    return { ok: false, detail: String(err) };
  }
}
