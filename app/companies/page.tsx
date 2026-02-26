"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { MOCK_COMPANIES, SECTORS, STAGES, type Company } from "@/lib/data";
import { Icon, ScoreBadge, StageBadge, Btn, Card } from "@/components/ui";

const PER_PAGE = 10;

export default function CompaniesPage() {
  const [search, setSearch]   = useState("");
  const [sector, setSector]   = useState("");
  const [stage, setStage]     = useState("");
  const [sort, setSort]       = useState<{ key: keyof Company; dir: 1 | -1 }>({ key: "score", dir: -1 });
  const [page, setPage]       = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [lists, setLists]     = useState<{ id: string; name: string }[]>([]);
  const [toast, setToast]     = useState("");

  useEffect(() => {
    try { setLists(JSON.parse(localStorage.getItem("vc_lists") || "[]").map((l: { id: string; name: string }) => ({ id: l.id, name: l.name }))); } catch {}
  }, []);

  const filtered = MOCK_COMPANIES.filter((c) => {
    if (sector && c.sector !== sector) return false;
    if (stage  && c.stage  !== stage)  return false;
    if (search) {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.sector.toLowerCase().includes(q) || c.tags.some((t) => t.toLowerCase().includes(q));
    }
    return true;
  }).sort((a, b) => {
    const av = String(a[sort.key]), bv = String(b[sort.key]);
    return av.localeCompare(bv) * sort.dir * -1;
  });

  const paged      = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  const toggleSort = (key: keyof Company) =>
    setSort((s) => s.key === key ? { key, dir: (s.dir === 1 ? -1 : 1) as 1|-1 } : { key, dir: -1 });

  const toggleSelect = (id: string) =>
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);

  const addToList = (listId: string) => {
    const raw = JSON.parse(localStorage.getItem("vc_lists") || "[]");
    const companies = selected.map((id) => MOCK_COMPANIES.find((c) => c.id === id)).filter(Boolean);
    const updated = raw.map((l: { id: string; companies: Company[] }) =>
      l.id === listId
        ? { ...l, companies: [...l.companies, ...companies.filter((c) => !l.companies.find((x: Company) => x.id === c!.id))] }
        : l
    );
    localStorage.setItem("vc_lists", JSON.stringify(updated));
    setSelected([]);
    const listName = lists.find((l) => l.id === listId)?.name ?? "list";
    setToast(`Added ${companies.length} to "${listName}"`);
    setTimeout(() => setToast(""), 3000);
  };

  const SortTh = ({ col, label }: { col: keyof Company; label: string }) => (
    <th onClick={() => { toggleSort(col); setPage(0); }} style={{ textAlign: "left", padding: "10px 12px", fontSize: 11, fontWeight: 600, color: sort.key === col ? "#a5b4fc" : "#475569", textTransform: "uppercase", letterSpacing: "0.08em", borderBottom: "1px solid rgba(255,255,255,0.06)", whiteSpace: "nowrap", cursor: "pointer", userSelect: "none" }}>
      {label} {sort.key === col ? (sort.dir === -1 ? "↓" : "↑") : ""}
    </th>
  );

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className="fade-in" style={{ position: "fixed", bottom: 24, right: 24, background: "#34d399", color: "#000", padding: "10px 18px", borderRadius: 8, fontWeight: 600, fontSize: 13, zIndex: 200 }}>
          ✓ {toast}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
          <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#475569", pointerEvents: "none" }}>
            <Icon name="search" size={14} />
          </span>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Search companies, sectors, tags…" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px 8px 34px", color: "#e2e8f0", fontSize: 13.5, outline: "none", width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={sector} onChange={(e) => { setSector(e.target.value); setPage(0); }} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 7, padding: "8px 12px", color: sector ? "#e2e8f0" : "#64748b", fontSize: 13, outline: "none", fontFamily: "inherit", minWidth: 150 }}>
          <option value="">All Sectors</option>
          {SECTORS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={stage} onChange={(e) => { setStage(e.target.value); setPage(0); }} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 7, padding: "8px 12px", color: stage ? "#e2e8f0" : "#64748b", fontSize: 13, outline: "none", fontFamily: "inherit", minWidth: 130 }}>
          <option value="">All Stages</option>
          {STAGES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span style={{ color: "#475569", fontSize: 12, whiteSpace: "nowrap" }}>{filtered.length} results</span>
      </div>

      {/* Bulk action bar */}
      {selected.length > 0 && (
        <div className="fade-in" style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 10, padding: "10px 16px", marginBottom: 14, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, color: "#a5b4fc", fontWeight: 600 }}>{selected.length} selected</span>
          {lists.map((l) => (
            <Btn key={l.id} variant="ghost" style={{ fontSize: 12, padding: "5px 10px" }} onClick={() => addToList(l.id)}>
              + "{l.name}"
            </Btn>
          ))}
          {lists.length === 0 && <span style={{ fontSize: 12, color: "#475569" }}>Create a list first to save companies</span>}
          <Btn variant="ghost" style={{ fontSize: 12, padding: "5px 10px", marginLeft: "auto" }} onClick={() => setSelected([])}>Clear</Btn>
        </div>
      )}

      {/* Table */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ width: 40, padding: "10px 8px 10px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <input type="checkbox" checked={selected.length === paged.length && paged.length > 0} onChange={() => setSelected(selected.length === paged.length ? [] : paged.map((c) => c.id))} style={{ accentColor: "#6366f1" }} />
              </th>
              <SortTh col="name"    label="Company" />
              <SortTh col="sector"  label="Sector"  />
              <SortTh col="stage"   label="Stage"   />
              <SortTh col="raised"  label="Raised"  />
              <SortTh col="country" label="Country" />
              <SortTh col="score"   label="Score"   />
              <th style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", width: 80 }} />
            </tr>
          </thead>
          <tbody>
            {paged.map((c) => (
              <tr key={c.id}
                style={{ cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.025)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = selected.includes(c.id) ? "rgba(99,102,241,0.06)" : "transparent")}
              >
                <td style={{ padding: "13px 8px 13px 16px", verticalAlign: "middle" }}>
                  <input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggleSelect(c.id)} style={{ accentColor: "#6366f1" }} onClick={(e) => e.stopPropagation()} />
                </td>
                <td style={{ padding: "13px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)", verticalAlign: "middle" }}>
                  <Link href={`/companies/${c.id}`} style={{ textDecoration: "none" }}>
                    <div style={{ fontWeight: 600, color: "#e2e8f0", fontSize: 14 }}>{c.name}</div>
                    <div style={{ color: "#475569", fontSize: 11.5, marginTop: 2 }}>{c.domain}</div>
                  </Link>
                </td>
                <td style={{ padding: "13px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#94a3b8", fontSize: 13 }}>{c.sector}</td>
                <td style={{ padding: "13px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}><StageBadge stage={c.stage} /></td>
                <td style={{ padding: "13px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#34d399", fontFamily: "'DM Mono', monospace", fontSize: 13 }}>{c.raised}</td>
                <td style={{ padding: "13px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#64748b", fontSize: 13 }}>{c.country}</td>
                <td style={{ padding: "13px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}><ScoreBadge score={c.score} /></td>
                <td style={{ padding: "13px 12px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <Link href={`/companies/${c.id}`}>
                    <Btn variant="ghost" style={{ fontSize: 12, padding: "5px 10px" }}>
                      View <Icon name="arrow" size={12} />
                    </Btn>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
        <span style={{ color: "#475569", fontSize: 12 }}>Page {page + 1} of {Math.max(1, totalPages)}</span>
        <div style={{ display: "flex", gap: 6 }}>
          <Btn variant="ghost" style={{ padding: "6px 12px", fontSize: 12 }} disabled={page === 0} onClick={() => setPage((p) => p - 1)}>← Prev</Btn>
          <Btn variant="ghost" style={{ padding: "6px 12px", fontSize: 12 }} disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>Next →</Btn>
        </div>
      </div>
    </div>
  );
}
