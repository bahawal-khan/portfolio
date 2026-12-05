import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureSchema, sql } from "@/lib/server/db";
import { cleanBody, cleanLine, emailConfigured, sendToOwnerDetailed } from "@/lib/server/email";
import { allow, clientKey } from "@/lib/server/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const Body = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least a couple of sentences.")
    .max(4000, "Please keep the message under 4000 characters."),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  let data: z.infer<typeof Body>;
  try {
    data = Body.parse(await request.json());
  } catch (err) {
    const message =
      err instanceof z.ZodError ? (err.issues[0]?.message ?? "Please check the form.") : "Invalid request.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }

  // Bots fill the hidden field — pretend success, store and send nothing.
  if (data.website) return NextResponse.json({ ok: true });

  if (!process.env.DATABASE_URL || !emailConfigured()) {
    console.error("[contact] DATABASE_URL or RESEND_API_KEY is not configured");
    return NextResponse.json(
      { ok: false, error: "The contact form is temporarily unavailable — please email me directly." },
      { status: 503 }
    );
  }

  try {
    await ensureSchema();
    const within =
      (await allow("contact-ip", clientKey(request), 3, 3600)) && (await allow("contact-global", "all", 40, 3600));
    if (!within) {
      return NextResponse.json(
        { ok: false, error: "Too many messages from your connection — please try again later." },
        { status: 429 }
      );
    }

    const name = cleanLine(data.name, 100);
    const email = cleanLine(data.email, 200);
    const message = cleanBody(data.message, 4000);

    // Persist first so a message is never lost even if email delivery fails.
    const q = sql();
    const inserted = await q`
      INSERT INTO contact_messages (name, email, message) VALUES (${name}, ${email}, ${message}) RETURNING id`;

    const sent = await sendToOwnerDetailed({
      fromName: name,
      replyTo: email,
      subject: `Portfolio contact – ${name}`,
      body: `From: ${name} <${email}>\n\n${message}`,
    });
    if (sent.ok) {
      await q`UPDATE contact_messages SET emailed = true WHERE id = ${(inserted[0] as { id: number }).id}`;
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          process.env.NODE_ENV !== "production" && sent.detail
            ? `Email not delivered (dev info): ${sent.detail}`
            : "I couldn't deliver that just now — please email me directly instead.",
      },
      { status: 502 }
    );
  } catch (err) {
    console.error("[contact] failed", err);
    return NextResponse.json(
      { ok: false, error: "Something went wrong — please try again or email me directly." },
      { status: 500 }
    );
  }
}
