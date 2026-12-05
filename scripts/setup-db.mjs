// Optional: provision the Neon schema explicitly.
//   npm run db:setup      (reads DATABASE_URL from .env.local)
// The app also creates these tables automatically on first request, so this
// is only needed if you want to verify the connection before deploying.
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set (add it to .env.local).");
  process.exit(1);
}

const q = neon(url);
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

const tables = await q`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1`;
console.log("Schema ready. Tables:", tables.map((t) => t.table_name).join(", "));
