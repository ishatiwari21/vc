"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SECTORS, STAGES, type SavedSearch } from "@/lib/data";
import { Icon, Btn, Card, SectionLabel, Modal, Input, Select } from "@/components/ui";

export default function SavedPage() {
  const router = useRouter();
  const [saved, setSaved]     = useState<SavedSearch[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm]       = useState({ name: "", sector: "", stage: "", tags: "" });

  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem("vc_saved_searches") || "[]")); } catch {}
  }, []);

  const persist = (updated: SavedSearch[]) => {
    setSaved(updated);
    localStorage.setItem("vc_saved_searches", JSON.stringify(updated));
  };

  const saveSearch = () => {
    if (!form.name.trim()) return;
    const s: SavedSearch = { id: Date.now().toString(), ...form, created: new Date().toISOString(), runCount: 0, lastRun: null };
    persist([...saved, s]);
    setShowNew(false);
    setForm({ name: "", sector: "", stage: "", tags: "" });
  };

  const runSearch = (s: SavedSearch) => {
    const updated = saved.map((x) => x.id === s.id ? { ...x, runCount: x.runCount + 1, lastRun: new Date().toISOString() } : x);
    persist(updated);
    // Build query params and navigate to companies
    const params = new URLSearchParams();
    if (s.sector) params.set("sector", s.sector);
    if (s.stage)  params.set("stage",  s.stage);
    if (s.tags)   params.set("tags",   s.tags);
    router.push(`/companies?${params.toString()}`);
  };

  const del = (id: string) => persist(saved.filter((s) => s.id !== id));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div>
          <h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800 }}>Saved Searches</h2>
          <div style={{ color: "#475569", fontSize: 13 }}>Re-run thesis filters instantly</div>
        </div>
        <Btn variant="primary" onClick={() => setShowNew(true)}>
          <Icon name="plus" size={14} /> Save New Search
        </Btn>
      </div>

      {saved.length === 0 ? (
        <Card style={{ textAlign: "center", padding: 60, color: "#475569" }}>
          <Icon name="bookmark" size={36} />
          <div style={{ marginTop: 14, fontSize: 14 }}>No saved searches yet</div>
          <div style={{ fontSize: 12, marginTop: 6, color: "#334155" }}>Save filter presets to quickly re-surface relevant companies</div>
          <Btn variant="primary" style={{ marginTop: 18 }} onClick={() => setShowNew(true)}>Create your first search</Btn>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {saved.map((s) => (
            <Card key={s.id} style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, color: "#e2e8f0" }}>{s.name}</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {s.sector && <span style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc", borderRadius: 4, padding: "2px 8px", fontSize: 11 }}>Sector: {s.sector}</span>}
                  {s.stage  && <span style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)", color: "#34d399", borderRadius: 4, padding: "2px 8px", fontSize: 11 }}>Stage: {s.stage}</span>}
                  {s.tags   && <span style={{ background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.2)", color: "#60a5fa", borderRadius: 4, padding: "2px 8px", fontSize: 11 }}>Tags: {s.tags}</span>}
                  <span style={{ color: "#475569", fontSize: 11 }}>Saved {new Date(s.created).toLocaleDateString()}</span>
                  {s.lastRun && <span style={{ color: "#475569", fontSize: 11 }}>· Last run {new Date(s.lastRun).toLocaleDateString()} · {s.runCount}×</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn variant="primary" onClick={() => runSearch(s)}>
                  <Icon name="refresh" size={13} /> Run
                </Btn>
                <Btn variant="danger" onClick={() => del(s.id)} style={{ padding: "8px 10px" }}>
                  <Icon name="trash" size={13} />
                </Btn>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showNew && (
        <Modal onClose={() => setShowNew(false)}>
          <h3 style={{ margin: "0 0 18px", fontSize: 18, fontWeight: 700 }}>Save Search</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Search Name *</div>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. AI Infra Pre-Seed" />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Sector</div>
              <Select value={form.sector} onChange={(e) => setForm((f) => ({ ...f, sector: e.target.value }))}>
                <option value="">Any sector</option>
                {SECTORS.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Stage</div>
              <Select value={form.stage} onChange={(e) => setForm((f) => ({ ...f, stage: e.target.value }))}>
                <option value="">Any stage</option>
                {STAGES.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Tags (comma-separated)</div>
              <Input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} placeholder="e.g. AI, B2B, DevTools" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowNew(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={saveSearch}>Save Search</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
