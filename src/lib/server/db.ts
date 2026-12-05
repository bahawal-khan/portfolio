import { neon } from "@neondatabase/serverless";

// Neon's HTTP driver: every query is a stateless HTTPS request, so there is no
// connection pool to exhaust when Vercel scales functions out. Use the pooled
// connection string from the Neon dashboard for DATABASE_URL.
export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

let schemaReady: Promise<void> | null = null;

// Idempotent schema bootstrap — runs once per warm function instance, so a
// fresh Neon database works with zero manual setup. scripts/setup-db.mjs runs
// the same statements if you prefer to provision explicitly.
export function ensureSchema(): Promise<void> {
  schemaReady ??= (async () => {
    const q = sql();
    await q.transaction([
      q`CREATE TABLE IF NOT EXISTS chat_messages (
          id BIGSERIAL PRIMARY KEY,
          thread_id TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
          content TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`,
      q`CREATE INDEX IF NOT EXISTS chat_messages_thread_idx ON chat_messages (thread_id, id)`,
      q`CREATE TABLE IF NOT EXISTS contact_drafts (
          thread_id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          contact TEXT NOT NULL,
          topic TEXT NOT NULL,
          message TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`,
      q`CREATE TABLE IF NOT EXISTS rate_events (
          id BIGSERIAL PRIMARY KEY,
          bucket TEXT NOT NULL,
          key TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`,
      q`CREATE INDEX IF NOT EXISTS rate_events_lookup_idx ON rate_events (bucket, key, created_at)`,
      q`CREATE TABLE IF NOT EXISTS contact_messages (
          id BIGSERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          message TEXT NOT NULL,
          source TEXT NOT NULL DEFAULT 'form',
          emailed BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`,
    ]);
  })().catch((err) => {
    schemaReady = null; // let the next request retry
    throw err;
  });
  return schemaReady;
}
