"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { type Company, type SavedList } from "@/lib/data";
import { Icon, ScoreBadge, StageBadge, Btn, Card, SectionLabel, Modal, Input } from "@/components/ui";

export default function ListsPage() {
  const [lists, setLists]     = useState<SavedList[]>([]);
  const [active, setActive]   = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [toast, setToast]     = useState("");

  useEffect(() => {
    try { setLists(JSON.parse(localStorage.getItem("vc_lists") || "[]")); } catch {}
  }, []);

  const persist = (updated: SavedList[]) => {
    setLists(updated);
    localStorage.setItem("vc_lists", JSON.stringify(updated));
  };

  const createList = () => {
    if (!newName.trim()) return;
    const l: SavedList = { id: Date.now().toString(), name: newName.trim(), companies: [], created: new Date().toISOString() };
    persist([...lists, l]);
    setNewName(""); setShowNew(false); setActive(l.id);
  };

  const deleteList = (id: string) => {
    persist(lists.filter((l) => l.id !== id));
    if (active === id) setActive(null);
  };

  const removeCompany = (listId: string, companyId: string) => {
    persist(lists.map((l) => l.id === listId ? { ...l, companies: l.companies.filter((c) => c.id !== companyId) } : l));
  };

  const exportJSON = (list: SavedList) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(list.companies, null, 2)], { type: "application/json" }));
    a.download = `${list.name.replace(/\s+/g, "-")}.json`;
    a.click();
  };

  const exportCSV = (list: SavedList) => {
    const headers = ["Name","Domain","Stage","Sector","Raised","Country","Score"];
    const rows = list.companies.map((c) => [c.name, c.domain, c.stage, c.sector, c.raised, c.country, c.score]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${list.name.replace(/\s+/g, "-")}.csv`;
    a.click();
  };

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 2500); };

  const activeList = lists.find((l) => l.id === active);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 20, alignItems: "start" }}>
      {toast && <div className="fade-in" style={{ position: "fixed", bottom: 24, right: 24, background: "#34d399", color: "#000", padding: "10px 18px", borderRadius: 8, fontWeight: 600, fontSize: 13, zIndex: 200 }}>{toast}</div>}

      {/* List sidebar */}
      <div>
        <Btn variant="primary" style={{ width: "100%", justifyContent: "center", marginBottom: 12 }} onClick={() => setShowNew(true)}>
          <Icon name="plus" size={14} /> New List
        </Btn>
        {lists.length === 0 && <div style={{ color: "#475569", fontSize: 12, padding: "16px 0", textAlign: "center" }}>No lists yet</div>}
        {lists.map((l) => (
          <button key={l.id} onClick={() => setActive(l.id)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "9px 12px", borderRadius: 7, background: active === l.id ? "rgba(255,255,255,0.07)" : "transparent", border: "none", cursor: "pointer", color: active === l.id ? "#e2e8f0" : "#64748b", fontWeight: active === l.id ? 600 : 400, fontSize: 13.5, marginBottom: 2, fontFamily: "inherit", justifyContent: "space-between" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="list" size={14} />{l.name}</span>
            <span style={{ fontSize: 11, color: "#475569", background: "rgba(255,255,255,0.06)", borderRadius: 10, padding: "1px 7px" }}>{l.companies.length}</span>
          </button>
        ))}
      </div>

      {/* Main area */}
      <div>
        {!activeList ? (
          <Card style={{ textAlign: "center", padding: 60, color: "#475569" }}>
            <Icon name="list" size={36} />
            <div style={{ marginTop: 14, fontSize: 14 }}>Select a list or create one to get started</div>
          </Card>
        ) : (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18, gap: 12 }}>
              <div>
                <h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800 }}>{activeList.name}</h2>
                <div style={{ color: "#475569", fontSize: 12 }}>{activeList.companies.length} companies · Created {new Date(activeList.created).toLocaleDateString()}</div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Btn variant="ghost" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => { exportCSV(activeList); showToast("Exported CSV"); }}>
                  <Icon name="download" size={13} /> CSV
                </Btn>
                <Btn variant="ghost" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => { exportJSON(activeList); showToast("Exported JSON"); }}>
                  <Icon name="download" size={13} /> JSON
                </Btn>
                <Btn variant="danger" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => deleteList(activeList.id)}>
                  <Icon name="trash" size={13} /> Delete
                </Btn>
              </div>
            </div>

            {activeList.companies.length === 0 ? (
              <Card style={{ textAlign: "center", padding: 50, color: "#475569" }}>
                <div>No companies yet. Add them from the <Link href="/companies" style={{ color: "#6366f1" }}>Companies</Link> page.</div>
              </Card>
            ) : (
              <Card style={{ padding: 0, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      {["Company", "Stage", "Sector", "Raised", "Score", ""].map((h) => (
                        <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeList.companies.map((c) => (
                      <tr key={c.id} onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.025)")} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                        <td style={{ padding: "13px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <Link href={`/companies/${c.id}`} style={{ textDecoration: "none" }}>
                            <div style={{ fontWeight: 600, color: "#e2e8f0", fontSize: 14 }}>{c.name}</div>
                            <div style={{ color: "#475569", fontSize: 11.5 }}>{c.domain}</div>
                          </Link>
                        </td>
                        <td style={{ padding: "13px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}><StageBadge stage={c.stage} /></td>
                        <td style={{ padding: "13px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#94a3b8", fontSize: 13 }}>{c.sector}</td>
                        <td style={{ padding: "13px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)", color: "#34d399", fontFamily: "'DM Mono', monospace", fontSize: 13 }}>{c.raised}</td>
                        <td style={{ padding: "13px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}><ScoreBadge score={c.score} /></td>
                        <td style={{ padding: "13px 14px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <Btn variant="danger" style={{ padding: "4px 8px", fontSize: 12 }} onClick={() => removeCompany(activeList.id, c.id)}>
                            <Icon name="trash" size={12} />
                          </Btn>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
          </div>
        )}
      </div>

      {showNew && (
        <Modal onClose={() => setShowNew(false)}>
          <h3 style={{ margin: "0 0 18px", fontSize: 18, fontWeight: 700 }}>Create New List</h3>
          <Input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && createList()} placeholder="e.g. AI Infrastructure Watch List" style={{ marginBottom: 18 }} />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setShowNew(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={createList}>Create List</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
