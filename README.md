<div align="center">

# Vapor — X.com Video Downloader

**Paste a public X (Twitter) post link → get the original MP4, in every quality the post offers.**
Free. Anonymous. No account, no API keys, no watermark.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle_ORM-336791?logo=postgresql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss)
![License](https://img.shields.io/badge/license-MIT-22c55e)

</div>

---

## Overview

Vapor is a production-grade, liquid-glass web app that resolves **public** X.com / twitter.com
status URLs, lists every MP4 variant X generated for the post (270p → 1080p when available),
and streams the original, un-modified bytes to your device — with real-time progress, size
probes, and a fully anonymous download ledger backed by PostgreSQL.

> [!IMPORTANT]
> Vapor works **only** with public posts, uses X's unauthenticated syndication surface (the same
> one that powers embedded tweets), and never bypasses authentication, DRM, rate limits, or any
> other access control. Download only content you own or have permission to save. See
> [Responsible use](#responsible-use).

## Features

- **Real resolution, not a mock** — the form talks to `POST /api/resolve`, which queries X's syndication endpoint server-side, parses `mediaDetails`, de-duplicates variants by resolution and sorts them best-first.
- **Every quality the post offers** — 270p / 360p / 720p / 1080p+ when X generated them; bitrate + dimensions + best-effort file size (HEAD/range probes) per variant.
- **Real download proxy** — `GET /api/download` streams `video.twimg.com` bytes with `Content-Disposition: attachment`, sanitized filenames, `nosniff`, and an open-proxy guard (only `*.twimg.com` over HTTPS). Client tracks progress (bytes, %, MB/s) with cancellation.
- **Multiple videos per post** — tabbed UI when a post contains several videos.
- **Anonymous ledger** — completed downloads append a privacy-safe row (tweet ID, author handle, quality) to PostgreSQL; powers the live counters and the "Live ledger" strip. No IPs, no cookies, no personal data.
- **Rate limiting** — sliding-window, per network address, in-memory (30/min downloads, 20/min resolves).
- **Premium UI** — liquid glass / glassmorphism, animated aurora gradients, an ambient **Three.js** particle + glass-shard scene, pointer-tracked 3D tilt cards, spring-physics micro-interactions, marquee, equalizer bars, skeleton loading states, full keyboard navigation, `prefers-reduced-motion` support.
- **SEO & legal** — OpenGraph/Twitter cards, JSON-LD, robots, `/privacy` and `/terms`, sitemap-ready metadata.

## Tech stack

| Layer      | Choice                                              |
| ---------- | --------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack) · React 19      |
| Language   | TypeScript (strict)                                  |
| Styling    | Tailwind CSS v4 + custom design system (`globals.css`) |
| Motion     | Framer Motion + CSS keyframes + Three.js             |
| Database   | PostgreSQL + Drizzle ORM (`download_logs` ledger)    |
| Icons      | lucide-react                                          |

## Quick start

### Prerequisites

- **Node.js ≥ 18.18** (20+ recommended)
- A **PostgreSQL** database (local Docker, Supabase, Neon, RDS — anything Drizzle can reach)

### 1. Install

```bash
git clone https://github.com/<you>/vapor-x-downloader.git
cd vapor-x-downloader
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# edit .env — set DATABASE_URL (and optionally NEXT_PUBLIC_SITE_URL)
```

### 3. Create the schema

```bash
npx drizzle-kit push
```

### 4. Run

```bash
npm run dev        # http://localhost:3000
```

### 5. Production

```bash
npm run build
npm start
```

### 6. Test the workflow end-to-end

Paste either of these public posts into the input:

- `https://x.com/historyinmemes/status/1790637656616943991` — single video (270p/360p/720p)
- `https://x.com/JocelynVLaidlaw/status/1600649710662213632` — post containing **two** videos

Then pick a quality and download. Or verify the API directly:

```bash
# resolve
curl -X POST http://localhost:3000/api/resolve \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://x.com/historyinmemes/status/1790637656616943991"}'

# download (attachment headers, ledger entry)
curl -L "http://localhost:3000/api/download?url=<ENCODED_MP4_URL>&name=test.mp4&label=720p" -o test.mp4

# ledger (JSON: total + 8 latest)
curl http://localhost:3000/api/history
```

## Project structure

```
src/
├── app/
│   ├── api/
│   │   ├── resolve/route.ts    # POST {url} → parsed tweet + MP4 variants (server-side syndication call)
│   │   ├── download/route.ts   # GET ?url&name=… → proxied attachment stream + ledger insert (twimg-only)
│   │   ├── history/route.ts    # GET → anonymous aggregate stats + latest entries
│   │   └── health/route.ts     # GET → { ok: true } (DB ping)
│   ├── privacy/page.tsx        # Privacy Policy
│   ├── terms/page.tsx          # Terms of Service (+ Responsible use section)
│   ├── globals.css             # Design system: glass primitives, aurora, keyframes
│   ├── layout.tsx              # Fonts, metadata, viewport
│   └── page.tsx                # Landing page composition + JSON-LD
├── components/                 # navbar, hero, downloader, how-it-works, features, faq,
│                               # footer, three-background, tilt-card, toaster, …
├── db/                         # Drizzle client + download_logs schema
└── lib/                        # twitter.ts (parse/resolve/variants), rate-limit.ts, toast.ts
```

## API reference

### `POST /api/resolve`
Body: `{ "url": string }` — any x.com / twitter.com status URL (mobile & fx/vx mirrors OK).

Returns `200` with `{ ok, tweet: {…}, media: VideoMedia[] }` where each media item carries
`variants: [{ label, url, bitrate, width, height, bytes }]`, or `4xx/5xx` with
`{ ok: false, code, error }` — codes: `invalid_url · not_found · unauthorized · no_video · rate_limited · upstream_error · timeout`.

### `GET /api/download`
Query: `url` (must be HTTPS `*.twimg.com`), `name` (sanitized), plus optional ledger metadata
(`tweet`, `handle`, `label`, `resolution`, `bitrate`, `bytes`, `thumb`, `avatar`).
Returns the MP4 as an attachment. `HEAD` probes return headers only and never touch the ledger.

### `GET /api/history`
Returns `{ ok, total, recent[8] }` — anonymous aggregate + latest ledger entries.

## Deployment

> The app is a **full-stack** Next.js server (API routes + PostgreSQL). It cannot run as a fully
> static site, so **GitHub Pages is not supported** — deploy the server somewhere instead.

| Target      | Notes                                                                 |
| ----------- | --------------------------------------------------------------------- |
| **Vercel**  | Zero-config. Set `DATABASE_URL` (+ `NEXT_PUBLIC_SITE_URL`) in Project → Environment Variables. Point it at Neon/Supabase/RDS. |
| **Docker / VPS** | `docker run -p 3000:3000 -e DATABASE_URL=… <image>` behind Caddy/Nginx + TLS. Build with `npm run build`. |
| **Railway / Render / Fly** | Node buildpack; set env vars; run `npm start`. Managed Postgres add-ons work out of the box. |

Self-host checklist:

1. `npx drizzle-kit push` against your production database (once per schema change).
2. Set `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL`.
3. Put TLS in front (the download proxy sets `nosniff`; keep cookies out of the picture).
4. Keep the rate limits — they protect both you and X's embed surface.

### GitHub upload

```bash
git init && git add . && git commit -m "Vapor — X.com video downloader"
git branch -M main
git remote add origin https://github.com/<you>/vapor-x-downloader.git
git push -u origin main
```

`.gitignore` already excludes `.env*`, `node_modules`, `.next` and local databases.

## Security & privacy

- Open-proxy protection: `/api/download` refuses any URL that isn't HTTPS on `*.twimg.com`.
- Filenames sanitized (`[^a-z0-9._-]` → `-`, 80-char cap) + RFC 5987 `filename*` encoding.
- Rate limiting on all routes (per-IP sliding window, in-memory; swap in Redis for multi-instance).
- Anonymous ledger only — no IPs, no cookies, no user accounts. See `/privacy`.
- `X-Content-Type-Options: nosniff` on file responses; security headers via Next defaults + CSP-friendly markup.

## Responsible use

Vapor interoperates with **public content only**. It does not, and will never, bypass
authentication, paywalls, age gates, protected accounts, DRM, or rate limits imposed as access
controls. Saving someone else's video without permission may infringe copyright — you are
responsible for having the rights (ownership, license, or consent) to download and use each
video. The tool grants you no rights. Not legal advice. "X" and "Twitter" are trademarks of X Corp.

## Troubleshooting

| Symptom                              | Cause / fix                                                              |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `invalid_url`                        | Not a `/status/<id>` link — profiles/search/Spaces aren't supported.    |
| `no_video`                           | Text/photo-only post, or an external (YouTube) link.                    |
| `unauthorized` / `not_found`         | Deleted, private, protected or age-restricted post — unfixable, by design. |
| `rate_limited` (429)                 | Wait the `Retry-After` seconds; limits reset per minute.                |
| Only 270p available                  | X generated nothing higher for that upload. We never upscale.           |
| Download starts then stalls          | X's CDN throttling; retry or pick a lower quality.                      |
| Ledger shows nothing                 | Cosmetic — downloads still work; check `DATABASE_URL` and DB uptime.    |

## License

MIT — see [LICENSE](LICENSE). Built with obsessiveness; ship it proudly.
