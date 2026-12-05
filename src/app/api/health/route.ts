import { NextResponse } from "next/server";
import { sql } from "@/lib/server/db";
import { chatModel } from "@/lib/server/groq";

export const dynamic = "force-dynamic";

// /api/health            -> which integrations are configured (booleans only).
// /api/health?deep=1     -> also makes one real call to Neon and Groq, so a
//                           wrong connection string, key or model id shows up.
// Secrets are never returned.
export async function GET(request: Request) {
  const configured = {
    database: Boolean(process.env.DATABASE_URL),
    llm: Boolean(process.env.GROQ_API_KEY),
    email: Boolean(process.env.RESEND_API_KEY),
  };
  // The deep check makes real outbound calls and reveals provider errors, so
  // it is only available locally, or in production with a matching token.
  const deepAllowed =
    process.env.NODE_ENV !== "production" ||
    (Boolean(process.env.HEALTH_TOKEN) && request.headers.get("x-health-token") === process.env.HEALTH_TOKEN);
  if (new URL(request.url).searchParams.get("deep") !== "1" || !deepAllowed) {
    return NextResponse.json({ ok: true, ...configured });
  }

  const checks: Record<string, string> = {};

  if (configured.database) {
    try {
      await sql()`SELECT 1`;
      checks.database = "ok";
    } catch (err) {
      checks.database = `failed: ${String(err).slice(0, 200)}`;
    }
  }

  if (configured.llm) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        checks.llm = `failed: HTTP ${res.status} (check GROQ_API_KEY)`;
      } else {
        const body = (await res.json()) as { data?: { id: string }[] };
        const ids = (body.data ?? []).map((m) => m.id);
        const model = chatModel();
        checks.llm = ids.includes(model)
          ? `ok (model ${model} available)`
          : `key ok, but model "${model}" is not available. Available: ${ids.slice(0, 12).join(", ")}`;
      }
    } catch (err) {
      checks.llm = `failed: ${String(err).slice(0, 200)}`;
    }
  }

  return NextResponse.json({ ok: true, ...configured, checks });
}
