"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { MOCK_COMPANIES, type Company } from "@/lib/data";
import { Icon, ScoreBadge, StageBadge, Tag, Btn, Card, SectionLabel, Textarea } from "@/components/ui";
import type { EnrichmentResult } from "@/lib/data";

interface Note { text: string; ts: string; }

export default function CompanyProfile() {
  const { id } = useParams<{ id: string }>();
  const company: Company | undefined = MOCK_COMPANIES.find((c) => c.id === id);

  const [enriched, setEnriched]   = useState<EnrichmentResult | null>(null);
  const [loading, setLoading]     = useState(false);
  const [enrichErr, setEnrichErr] = useState("");
  const [note, setNote]           = useState("");
  const [notes, setNotes]         = useState<Note[]>([]);
  const [lists, setLists]         = useState<{ id: string; name: string; companies: Company[] }[]>([]);
  const [listOpen, setListOpen]   = useState(false);
  const [addedTo, setAddedTo]     = useState<string[]>([]);
  const [toast, setToast]         = useState("");

  useEffect(() => {
    if (!id) return;
    // Load cached enrichment from localStorage
    try {
      const cached = localStorage.getItem(`enrich_${id}`);
      if (cached) setEnriched(JSON.parse(cached));
    } catch {}
    // Load notes
    try {
      setNotes(JSON.parse(localStorage.getItem(`notes_${id}`) || "[]"));
    } catch {}
    // Load lists
    try {
      const raw = JSON.parse(localStorage.getItem("vc_lists") || "[]");
      setLists(raw);
      const alreadyIn = raw.filter((l: { companies: Company[] }) => l.companies.find((c) => c.id === id)).map((l: { id: string }) => l.id);
      setAddedTo(alreadyIn);
    } catch {}
  }, [id]);

  if (!company) return <div style={{ color: "#475569", padding: 40 }}>Company not found.</div>;

  // ── Enrichment ──────────────────────────────────────────────────────────────
  const runEnrich = async () => {
    setLoading(true);
    setEnrichErr("");
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: company.domain, companyName: company.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Enrichment failed");
      setEnriched(data);
      localStorage.setItem(`enrich_${id}`, JSON.stringify(data));
    } catch (e) {
      setEnrichErr(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  // ── Notes ────────────────────────────────────────────────────────────────────
  const saveNote = () => {
    if (!note.trim()) return;
    const n: Note = { text: note.trim(), ts: new Date().toISOString() };
    const updated = [n, ...notes];
    setNotes(updated);
    localStorage.setItem(`notes_${id}`, JSON.stringify(updated));
    setNote("");
  };

  const deleteNote = (idx: number) => {
    const updated = notes.filter((_, i) => i !== idx);
    setNotes(updated);
    localStorage.setItem(`notes_${id}`, JSON.stringify(updated));
  };

  // ── List actions ─────────────────────────────────────────────────────────────
  const toggleList = (listId: string) => {
    const raw: { id: string; name: string; companies: Company[] }[] = JSON.parse(localStorage.getItem("vc_lists") || "[]");
    let updated;
    if (addedTo.includes(listId)) {
      updated = raw.map((l) => l.id === listId ? { ...l, companies: l.companies.filter((c) => c.id !== id) } : l);
      setAddedTo((a) => a.filter((x) => x !== listId));
      showToast("Removed from list");
    } else {
      updated = raw.map((l) => l.id === listId ? { ...l, companies: [...l.companies, company] } : l);
      setAddedTo((a) => [...a, listId]);
      showToast("Saved to list ✓");
    }
    localStorage.setItem("vc_lists", JSON.stringify(updated));
    setLists(updated);
  };

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 2500); };

  return (
    <div style={{ maxWidth: 940, margin: "0 auto" }} className="fade-in">
      {/* Toast */}
      {toast && (
        <div className="fade-in" style={{ position: "fixed", bottom: 24, right: 24, background: "#34d399", color: "#000", padding: "10px 18px", borderRadius: 8, fontWeight: 600, fontSize: 13, zIndex: 200 }}>
          {toast}
        </div>
      )}

      {/* Back + header */}
      <div style={{ marginBottom: 24 }}>
        <Link href="/companies" style={{ textDecoration: "none" }}>
          <Btn variant="ghost" style={{ padding: "5px 10px", fontSize: 12, marginBottom: 16 }}>
            ← Companies
          </Btn>
        </Link>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, flexWrap: "wrap" }}>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em" }}>{company.name}</h1>
              <StageBadge stage={company.stage} />
              <ScoreBadge score={company.score} />
            </div>
            <div style={{ display: "flex", gap: 16, color: "#64748b", fontSize: 13, flexWrap: "wrap" }}>
              <span><Icon name="globe" size={12} /> {company.domain}</span>
              <span>📍 {company.country}</span>
              <span>👥 {company.employees}</span>
              <span>🗓 Founded {company.founded}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, position: "relative" }}>
            <Btn variant="ghost" onClick={() => setListOpen((o) => !o)}>
              <Icon name="bookmark" size={14} />
              {addedTo.length > 0 ? `Saved (${addedTo.length})` : "Save to List"}
            </Btn>
            {listOpen && (
              <div className="fade-in" style={{ position: "absolute", right: 0, top: "110%", background: "#111118", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: 8, minWidth: 200, zIndex: 20 }}>
                {lists.length === 0 && <div style={{ color: "#475569", fontSize: 12, padding: "8px 12px" }}>No lists yet — create one in /lists</div>}
                {lists.map((l) => (
                  <button key={l.id} onClick={() => toggleList(l.id)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", textAlign: "left", background: addedTo.includes(l.id) ? "rgba(52,211,153,0.08)" : "transparent", border: "none", color: addedTo.includes(l.id) ? "#34d399" : "#cbd5e1", padding: "8px 12px", cursor: "pointer", borderRadius: 6, fontSize: 13, fontFamily: "inherit" }}>
                    {addedTo.includes(l.id) ? <Icon name="check" size={13} /> : <Icon name="plus" size={13} />}
                    {l.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18 }}>
        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Overview */}
          <Card>
            <SectionLabel>Overview</SectionLabel>
            <p style={{ margin: "0 0 14px", color: "#cbd5e1", lineHeight: 1.7, fontSize: 14 }}>{company.description}</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {company.tags.map((t) => <Tag key={t} label={t} />)}
            </div>
          </Card>

          {/* Signals */}
          <Card>
            <SectionLabel><span style={{ display: "flex", alignItems: "center", gap: 6 }}><Icon name="signal" size={12} /> Signals</span></SectionLabel>
            {company.signals.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: i < company.signals.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1", marginTop: 7, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13.5, color: "#e2e8f0" }}>{s}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 3 }}>
                    {new Date(Date.now() - Math.random() * 14 * 86400000).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </Card>

          {/* ── ENRICHMENT PANEL ── */}
          <Card style={{ border: enriched ? "1px solid rgba(99,102,241,0.28)" : undefined }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: enriched ? 20 : 0 }}>
              <SectionLabel>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Icon name="sparkle" size={12} />
                  Live Enrichment
                  {enriched && <span style={{ color: "#34d399", fontSize: 10, fontWeight: 700, letterSpacing: "0.05em" }}>● LIVE</span>}
                  {enriched?.fromCache && <span style={{ color: "#475569", fontSize: 10 }}>(cached)</span>}
                </span>
              </SectionLabel>
              <Btn variant={loading ? "ghost" : enriched ? "ghost" : "primary"} onClick={runEnrich} disabled={loading}>
                {loading
                  ? <><span className="spin" style={{ display: "inline-block" }}>⟳</span> Enriching…</>
                  : enriched
                    ? <><Icon name="refresh" size={13} /> Re-enrich</>
                    : <><Icon name="sparkle" size={13} /> Enrich Profile</>}
              </Btn>
            </div>

            {/* Loading state */}
            {loading && (
              <div style={{ padding: "28px 0", textAlign: "center" }}>
                <div style={{ color: "#6366f1", fontSize: 13, marginBottom: 10, fontWeight: 500 }}>Fetching public pages via Jina Reader…</div>
                <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden", margin: "0 auto", width: 240, position: "relative" }}>
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, #6366f1, #a78bfa, transparent)", animation: "loading-bar 1.8s ease-in-out infinite" }} />
                </div>
                <div style={{ color: "#475569", fontSize: 11.5, marginTop: 10 }}>Scraping {company.domain} → Claude claude-haiku-4-5 extraction</div>
              </div>
            )}

            {/* Error */}
            {enrichErr && !loading && (
              <div style={{ background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 8, padding: "12px 14px", color: "#f87171", fontSize: 13 }}>
                ⚠ {enrichErr}
                <div style={{ marginTop: 6, fontSize: 11, color: "#94a3b8" }}>The site may block scrapers, or the domain may not resolve. Try a different URL.</div>
              </div>
            )}

            {/* Results */}
            {enriched && !loading && (
              <div className="fade-in">
                {/* Summary */}
                <div style={{ color: "#cbd5e1", fontSize: 13.5, lineHeight: 1.7, marginBottom: 18, padding: "12px 14px", background: "rgba(99,102,241,0.07)", borderRadius: 8, borderLeft: "3px solid #6366f1" }}>
                  {enriched.summary}
                </div>

                {/* What they do */}
                <div style={{ marginBottom: 18 }}>
                  <SectionLabel>What They Do</SectionLabel>
                  {enriched.whatTheyDo.map((b, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, marginBottom: 7, fontSize: 13, color: "#cbd5e1", lineHeight: 1.5 }}>
                      <span style={{ color: "#6366f1", flexShrink: 0, marginTop: 1 }}>▸</span>{b}
                    </div>
                  ))}
                </div>

                {/* Keywords */}
                <div style={{ marginBottom: 18 }}>
                  <SectionLabel>Keywords</SectionLabel>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {enriched.keywords.map((k) => <Tag key={k} label={k} />)}
                  </div>
                </div>

                {/* Signals */}
                <div style={{ marginBottom: 18 }}>
                  <SectionLabel>Derived Signals</SectionLabel>
                  {enriched.signals.map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "rgba(255,255,255,0.03)", borderRadius: 7, marginBottom: 6 }}>
                      <span style={{ fontSize: 16 }}>{s.icon}</span>
                      <span style={{ flex: 1, fontSize: 13, color: "#cbd5e1", lineHeight: 1.4 }}>{s.label}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: s.strength === "High" ? "#34d399" : s.strength === "Medium" ? "#fbbf24" : "#64748b", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.strength}</span>
                    </div>
                  ))}
                </div>

                {/* Thesis score */}
                <div style={{ marginBottom: 18 }}>
                  <SectionLabel>Thesis Fit · {enriched.thesisScore.total}/100</SectionLabel>
                  {Object.entries(enriched.thesisScore.breakdown).map(([k, v]) => (
                    <div key={k} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>
                        <span>{k}</span><span style={{ fontFamily: "'DM Mono', monospace" }}>{v}</span>
                      </div>
                      <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
                        <div style={{ height: "100%", width: `${v}%`, background: "linear-gradient(90deg, #6366f1, #a78bfa)", borderRadius: 2, transition: "width 0.8s ease" }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sources */}
                <div>
                  <SectionLabel>Sources Scraped</SectionLabel>
                  {enriched.sources.map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: i < enriched.sources.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                      <Icon name="link" size={12} />
                      <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "#6366f1", fontSize: 12, flex: 1, textDecoration: "none" }}>{s.url}</a>
                      <span style={{ fontSize: 10, color: "#475569", fontFamily: "'DM Mono', monospace" }}>{new Date(s.scraped).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Idle state */}
            {!enriched && !loading && !enrichErr && (
              <div style={{ padding: "24px 0", textAlign: "center", color: "#475569" }}>
                <Icon name="sparkle" size={28} />
                <div style={{ marginTop: 10, fontSize: 13 }}>Click "Enrich Profile" to fetch live data from {company.domain}</div>
                <div style={{ fontSize: 11, marginTop: 6, color: "#334155" }}>Powered by Jina Reader + Claude Haiku</div>
              </div>
            )}
          </Card>
        </div>

        {/* Right */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Stats */}
          <Card>
            <SectionLabel>Details</SectionLabel>
            {([["Stage", company.stage], ["Raised", company.raised], ["Founded", String(company.founded)], ["Employees", company.employees], ["Country", company.country]] as [string,string][]).map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: 13 }}>
                <span style={{ color: "#64748b" }}>{k}</span>
                <span style={{ color: "#e2e8f0", fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <a href={`https://${company.domain}`} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14, color: "#6366f1", fontSize: 12, textDecoration: "none" }}>
              <Icon name="external" size={12} /> Visit website
            </a>
          </Card>

          {/* Notes */}
          <Card>
            <SectionLabel><span style={{ display: "flex", alignItems: "center", gap: 6 }}><Icon name="note" size={12} /> Notes</span></SectionLabel>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note… (⌘↵ to save)" onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) saveNote(); }} style={{ height: 80, marginBottom: 8 }} />
            <Btn variant="primary" onClick={saveNote} style={{ width: "100%", justifyContent: "center", fontSize: 12 }}>Save Note</Btn>
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              {notes.map((n, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "10px 12px", position: "relative" }}>
                  <div style={{ fontSize: 12.5, color: "#e2e8f0", lineHeight: 1.6, marginBottom: 4, paddingRight: 20 }}>{n.text}</div>
                  <div style={{ fontSize: 10, color: "#475569" }}>{new Date(n.ts).toLocaleString()}</div>
                  <button onClick={() => deleteNote(i)} style={{ position: "absolute", top: 8, right: 8, background: "none", border: "none", cursor: "pointer", color: "#475569", padding: 2 }}>
                    <Icon name="close" size={12} />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
