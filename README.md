# VC Scout — AI Deal Flow Intelligence

A precision AI sourcing interface for venture capital teams. Discover → profile → enrich → act.

## Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 14 (App Router) | File-based routing, server-side API routes, Vercel-native |
| Scraping | [Jina Reader](https://r.jina.ai) | Free, no API key, returns clean markdown from any public URL |
| LLM Extraction | Claude Haiku (Anthropic) | Fast, cheap, structured JSON extraction |
| Styling | Inline styles + Tailwind | Full control, no CSS flash |
| Persistence | localStorage | Zero-infra for lists, notes, saved searches, enrichment cache |

## Features

- **Companies table** — search, sector/stage filters, sortable columns, pagination, bulk-select
- **Company profile** — overview, signals timeline, notes (⌘↵), save-to-list
- **Live enrichment** — Jina scrapes homepage + /about + /blog → Claude extracts summary, bullets, keywords, signals, thesis score → displayed with source URLs + timestamp
- **Lists** — create/delete, add/remove companies, export CSV or JSON
- **Saved searches** — save filter presets, re-run with one click

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd vc-scout
npm install
```

### 2. Set environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get your key at [console.anthropic.com](https://console.anthropic.com).

> **Jina Reader requires no API key.** It's called server-side via `https://r.jina.ai/{url}`.

### 3. Run locally

```bash
npm run dev
# open http://localhost:3000
```

### 4. Deploy to Vercel

```bash
npm i -g vercel
vercel
```

In the Vercel dashboard → Project Settings → Environment Variables, add:

```
ANTHROPIC_API_KEY = sk-ant-...
```

Redeploy after adding the key.

## Enrichment API

`POST /api/enrich`

**Request body:**
```json
{ "domain": "example.com", "companyName": "Example Corp" }
```

**Response:**
```json
{
  "summary": "...",
  "whatTheyDo": ["...", "..."],
  "keywords": ["...", "..."],
  "signals": [{ "icon": "📣", "label": "...", "strength": "High" }],
  "thesisScore": { "total": 85, "breakdown": { "Market size & timing": 88, ... } },
  "sources": [{ "url": "https://...", "label": "Homepage", "scraped": "2024-..." }],
  "fromCache": false,
  "cachedAt": "2024-..."
}
```

**Caching:** Results are cached in-memory for 1 hour (resets on cold start). For production, swap `cache = new Map()` in `app/api/enrich/route.ts` with Vercel KV or Upstash Redis.

**Error handling:**
- `422` — all pages blocked by the site (returns helpful message in UI)
- `500` — unexpected error (logged server-side)
- Partial success — if only 1 of 3 pages fetches, Claude extracts from whatever it got

## Architecture

```
Browser
  └── /companies         → table with filters, sort, pagination
  └── /companies/[id]    → profile + notes + list picker
      └── POST /api/enrich  ← server-side only (key never exposed)
            └── Jina Reader (fetch page markdown)
            └── Claude Haiku (extract structured JSON)
  └── /lists             → CRUD lists, export CSV/JSON
  └── /saved             → saved search presets
```

## Security

- `ANTHROPIC_API_KEY` is only accessed in `app/api/enrich/route.ts` (server-side Next.js route)
- It is never referenced in any `"use client"` file
- Vercel's build system strips server env vars from client bundles automatically
- Jina Reader fetches **public pages only** — no authentication bypass attempted

## Extending

- **Real database:** Replace `localStorage` with Supabase or PlanetScale
- **Better cache:** Swap `Map` for `@vercel/kv` in the enrich route
- **More sources:** Add GitHub, LinkedIn, Crunchbase API calls in the enrich route
- **Auth:** Add NextAuth for multi-user support
- **Vector search:** Embed company descriptions with `text-embedding-3-small` for similarity search
