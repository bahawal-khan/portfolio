# Bahawal Khan — Full Stack AI Engineer portfolio

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Framer Motion · Neon Postgres · Groq · Resend — deployed on Vercel.

One deployable app: the site, the AI assistant (`/api/chat/*`) and the contact form (`/api/contact`) are all Next.js route handlers, so there is no separate backend to host.

## Features

- Light / dark theme (system default, saved choice, no flash on load)
- Typing hero, scroll reveals and a consistent hover language across cards, chips and buttons
- System Design section with real design notes and trade-offs
- Validated, accessible contact form (honeypot + rate limiting, message stored in Postgres, emailed via Resend)
- AI assistant grounded in `src/lib/content.ts`, streaming responses, human-in-the-loop email relay

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL, GROQ_API_KEY, RESEND_API_KEY
npm run db:setup             # optional — tables are also created on first request
npm run dev
```

`GET /api/health` reports which integrations are configured (booleans only).

## Tests

```bash
npm test               # unit + security tests (Vitest)
npm run test:security  # security tests + secret/dependency scan
npm run build && npm run test:e2e   # browser tests (Playwright)
```

Run `npx playwright install chromium` once before the browser tests.

## Deploy to Vercel (free Hobby plan)

1. Create a free **Neon** project and copy the **pooled** connection string.
2. Create a free **Groq** API key and a free **Resend** API key.
3. Import this GitHub repo in Vercel (framework: Next.js, no build settings to change).
4. Add the variables from `.env.example` under *Settings → Environment Variables* (Production + Preview).
5. Deploy, then open `/api/health` — all three flags should be `true`.
6. Optional: attach your domain under *Settings → Domains*, and set `NEXT_PUBLIC_SITE_URL`.

## Where things live

| Path | What it is |
| --- | --- |
| `src/lib/content.ts` | **Single source of truth** — profile, skills, projects, system-design notes. The AI assistant's knowledge is generated from it, so editing it updates both the page and the bot. |
| `src/app/globals.css` | Theme tokens (light/dark), shared surface + hover styles |
| `src/components/sections/*` | Page sections |
| `src/app/api/*` | Chat, contact and health route handlers |
| `src/lib/server/*` | Neon client + schema, rate limiting, Groq streaming client, email, assistant knowledge/persona |
| `tests/*` | Unit, security and end-to-end tests |

## Assistant design (short version)

- The knowledge base is small, so it goes straight into the prompt — no retrieval step that can miss.
- Links and the email address may only come from the verified block; the model is instructed never to invent URLs.
- To relay a message, the model can only *draft*. The server refuses to send until the visitor's own next message is an explicit "yes".
- Rate limits (per thread and per IP) live in Postgres; visitor IPs are stored only as salted hashes.