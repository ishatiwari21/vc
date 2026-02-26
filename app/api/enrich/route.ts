import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Simple in-memory cache (resets on cold start; swap for Redis/KV in prod)
const cache = new Map<string, { data: Record<string, unknown>; ts: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

async function fetchPage(url: string): Promise<{ content: string; url: string; label: string }> {
  const jinaUrl = `https://r.jina.ai/${url}`;
  const res = await fetch(jinaUrl, {
    headers: {
      Accept: "text/plain",
      "X-Return-Format": "markdown",
    },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`Jina fetch failed for ${url}: ${res.status}`);
  const content = await res.text();
  // Trim to ~3000 chars per page to stay within token budget
  return { content: content.slice(0, 3000), url, label: new URL(url).pathname || "Homepage" };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { domain, companyName } = body as { domain: string; companyName: string };

    if (!domain || !companyName) {
      return NextResponse.json({ error: "domain and companyName are required" }, { status: 400 });
    }

    // Cache check
    const cacheKey = domain.toLowerCase();
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return NextResponse.json({ ...cached.data, fromCache: true });
    }

    // Fetch up to 3 pages concurrently; gracefully skip any that 404/timeout
    const urls = [
      `https://${domain}`,
      `https://${domain}/about`,
      `https://${domain}/blog`,
    ];

    const pageResults = await Promise.allSettled(urls.map(fetchPage));
    const pages = pageResults
      .filter((r): r is PromiseFulfilledResult<{ content: string; url: string; label: string }> => r.status === "fulfilled")
      .map((r) => r.value);

    if (pages.length === 0) {
      return NextResponse.json({ error: "Could not fetch any pages for this domain. The site may block scrapers." }, { status: 422 });
    }

    const combinedText = pages
      .map((p) => `### Page: ${p.url}\n\n${p.content}`)
      .join("\n\n---\n\n");

    // Claude extraction
    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are a VC analyst extracting structured company intelligence from scraped website content.

Company: ${companyName}
Domain: ${domain}

Scraped content:
${combinedText}

Return ONLY valid JSON (no markdown fences, no commentary) matching this exact shape:
{
  "summary": "1-2 sentence plain-English summary of what the company does",
  "whatTheyDo": ["bullet 1", "bullet 2", "bullet 3", "bullet 4", "bullet 5"],
  "keywords": ["kw1", "kw2", "kw3", "kw4", "kw5", "kw6", "kw7"],
  "signals": [
    { "icon": "📣", "label": "signal description", "strength": "High" },
    { "icon": "🌐", "label": "signal description", "strength": "Medium" }
  ],
  "thesisScore": {
    "total": 82,
    "breakdown": {
      "Market size & timing": 85,
      "Team signal": 78,
      "Product differentiation": 88,
      "Traction & momentum": 75
    }
  }
}

Rules:
- whatTheyDo: 4-6 bullets, each a concrete factual statement about product/market/traction
- keywords: 6-9 keywords relevant to a VC thesis filter
- signals: 2-4 signals inferred from page content (e.g. careers page exists, recent blog post, changelog present, open source repo linked)
- signal strength: "High" | "Medium" | "Low"
- thesisScore total and breakdown values: integers 0-100 based on VC-relevant signals
- If information is not available, make a reasonable inference based on what IS present
- Return only JSON, nothing else`,
        },
      ],
    });

    const raw = message.content[0].type === "text" ? message.content[0].text : "";

    let extracted: Record<string, unknown> = {};
    try {
      extracted = JSON.parse(raw);
    } catch {
      // Try to strip any accidental markdown fences
      const cleaned = raw.replace(/```json\n?|```\n?/g, "").trim();
      extracted = JSON.parse(cleaned);
    }

    const result = {
      ...extracted,
      sources: pages.map((p) => ({
        url: p.url,
        label: p.label || "Page",
        scraped: new Date().toISOString(),
      })),
      cachedAt: new Date().toISOString(),
      fromCache: false,
    };

    // Store in cache
    cache.set(cacheKey, { data: result, ts: Date.now() });

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[/api/enrich] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
