<div align="center">

# Bahawal Khan

### Full Stack AI/ML Engineer

Building AI products with RAG, agents and machine learning, and shipping them as full-stack apps.

[![Live site](https://img.shields.io/badge/Live-bahawal--khan.vercel.app-15694d?style=for-the-badge&logo=vercel&logoColor=white)](https://bahawal-khan.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-20232a?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-0f172a?style=flat-square&logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com)
[![Neon](https://img.shields.io/badge/Neon-Postgres-00e599?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech)
[![Groq](https://img.shields.io/badge/Groq-LLM-f55036?style=flat-square)](https://groq.com)
[![Tests](https://img.shields.io/badge/tests-Vitest%20%2B%20Playwright-6e9f18?style=flat-square&logo=vitest&logoColor=white)](#tests)

**[Visit the live site](https://bahawal-khan.vercel.app)** ·
[GitHub](https://github.com/bahawal-khan) ·
[LinkedIn](https://linkedin.com/in/bahawal-khan)

</div>

---

## About

This is my personal portfolio. It is one Next.js app that holds the site, an AI assistant that answers questions about my work, and a contact form. There is no separate backend to host, and the whole thing runs on free tiers.

I am a BSCS student (7th semester) at the University of Lahore. I interned as an AI Intern at Dartsyn and I am currently building my final year project, an AI-based electricity theft detection and investigation system built with LangGraph.

## Highlights

| | |
| --- | --- |
| **AI assistant** | Streams answers word by word, only from verified information about me. It can draft a message to me, but the server refuses to send it until the visitor's own next message is a clear "yes". |
| **Contact form** | Validated and accessible, with a honeypot and rate limiting. Messages are saved in Postgres first and then emailed through Resend. |
| **Design** | Light and dark themes with no flash on load, a typing hero, scroll animations, a skills marquee and consistent hover effects. |
| **Responsive** | Checked from 320px phones up to 1920px screens, with no horizontal scrolling. |
| **Tested** | 160 unit and security tests and 46 browser tests, plus a secret and dependency scan. |

## Projects shown on the site

| Project | What it is | Status |
| --- | --- | --- |
| **Nexor AI** | Multi-tool AI assistant: search, document Q&A, and file and image generation in one chat (7+ tools, pgvector memory) | Built |
| **PlantCare AI** | Detects plant diseases from a leaf photo and explains each prediction with Grad-CAM (98.64% accuracy, 38 classes, 54,305 images) | Built |
| **Automated RAG Evaluation** | Cited-answer RAG app that scores its own answer quality with DeepEval (6 LLMs, hybrid retrieval) | Live |
| **ChurnAI** | Churn prediction pipeline comparing four models on 21,043 rows (recall 0.82, ROC-AUC 0.7777) | Built |
| **BankPulse** | Scores each customer's chance of subscribing to a term deposit (45,211 records, ROC-AUC 0.81) | Live |

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion |
| Backend | Next.js route handlers on Vercel (no separate server) |
| Database | Neon Postgres (serverless driver) |
| LLM | Groq (`openai/gpt-oss-20b`) with streaming |
| Email | Resend |
| Testing | Vitest, Playwright |

## How the assistant works

- The knowledge base is small, so it goes straight into the prompt. There is no retrieval step that can miss.
- Links and the email address may only come from the verified block, and the model is told never to invent URLs.
- To relay a message the model can only draft it. The check for an explicit "yes" is enforced in server code, not just in the prompt.
- Rate limits (per conversation and per IP) live in Postgres. Visitor IPs are stored only as salted hashes.
- Errors from the AI provider are hidden from visitors in production and shown only during local development.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run db:setup             # optional, tables are also created on first request
npm run dev
```

Open <http://localhost:3000>.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | Chat model, `openai/gpt-oss-20b` |
| `RESEND_API_KEY` | Resend API key |
| `CONTACT_TO_EMAIL` | Where contact messages are delivered |
| `RATE_LIMIT_SALT` | Any random string, used to hash visitor IPs |
| `NEXT_PUBLIC_SITE_URL` | Optional, the public site URL for link previews |
| `HEALTH_TOKEN` | Optional, enables the deep health check in production |

`GET /api/health` reports which integrations are configured (true or false only, never the values). `GET /api/health?deep=1` also makes real calls to Neon and Groq while running locally.

## Tests

```bash
npm test                              # unit and security tests (Vitest)
npm run test:security                 # security tests plus secret and dependency scan
npm run build && npm run test:e2e     # browser tests (Playwright)
```

Run `npx playwright install chromium` once before the browser tests.

What is covered:

- **Unit:** site content and links, chatbot knowledge, email sanitising, the Groq stream and retries, rate limiting, cookies, and the chat and contact API routes.
- **Security:** safe rendering of untrusted model output, parameterised SQL, no secrets in the client bundle, security headers, and no error details leaking in production.
- **End to end:** navigation, theme, the contact form, the chat widget, and layout at five screen sizes.

## Deploy to Vercel (free Hobby plan)

1. Create a free **Neon** project and copy the **pooled** connection string.
2. Create a free **Groq** API key and a free **Resend** API key.
3. Import this repo in Vercel (framework: Next.js, nothing to change in the build settings).
4. Add the variables above under *Settings → Environment Variables* (Production and Preview).
5. Deploy, then open `/api/health`. The database, LLM and email flags should all be `true`.

Resend's shared sender only delivers to the email the Resend account was created with. To send to any address, verify your own domain in Resend.

## Project structure

```
src/
├── app/
│   ├── api/            chat, contact and health route handlers
│   ├── globals.css     theme tokens (light and dark) and shared styles
│   ├── layout.tsx      fonts, theme script, metadata
│   └── page.tsx        page sections in order
├── components/
│   ├── chat/           assistant widget and message bubbles
│   ├── layout/         header and footer
│   ├── sections/       hero, about, projects, skills, system design, resume, contact
│   └── ui/             buttons, headings, scroll effects, theme toggle
└── lib/
    ├── content.ts      single source of truth for the site and the assistant
    └── server/         database, rate limiting, Groq client, email, knowledge
tests/
├── unit/               Vitest unit tests
├── security/           Vitest security tests
└── e2e/                Playwright browser tests
```

`src/lib/content.ts` is the one file to edit when something changes. The page and the AI assistant's knowledge are both generated from it, so they never disagree.

## Contact

Reach me through the [contact form on the site](https://bahawal-khan.vercel.app/#contact), on [LinkedIn](https://linkedin.com/in/bahawal-khan), or ask the assistant on the site to pass on a message.

---

<div align="center">

Built by **Bahawal Khan** · Lahore, Pakistan

This is personal portfolio work. Feel free to take inspiration from the structure, but please do not reuse the content or branding as is.

</div>
