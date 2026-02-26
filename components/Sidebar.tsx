"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./ui";

const NAV = [
  { href: "/companies", label: "Companies", icon: "building" },
  { href: "/lists",     label: "Lists",      icon: "list"     },
  { href: "/saved",     label: "Saved",      icon: "bookmark" },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside style={{ width: 220, background: "#0d0d14", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", flexShrink: 0, height: "100vh", position: "sticky", top: 0 }}>
      {/* Logo */}
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 30, height: 30, background: "linear-gradient(135deg, #6366f1, #a78bfa)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon name="zap" size={14} />
          </div>
          <div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: "#e2e8f0", letterSpacing: "-0.03em" }}>VC Scout</div>
            <div style={{ fontSize: 9.5, color: "#334155", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>AI Intelligence</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: "12px 10px", flex: 1 }}>
        {NAV.map(({ href, label, icon }) => {
          const active = path === href || path.startsWith(href + "/");
          return (
            <Link key={href} href={href} style={{ textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 7, fontSize: 13.5, fontWeight: active ? 600 : 400, color: active ? "#e2e8f0" : "#64748b", background: active ? "rgba(255,255,255,0.07)" : "transparent", marginBottom: 2, transition: "all 0.15s", cursor: "pointer" }}>
                <Icon name={icon} size={15} />
                {label}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Thesis box */}
      <div style={{ padding: "14px 16px 20px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ fontSize: 10, color: "#334155", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>Active Thesis</div>
        <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.6 }}>AI Infrastructure · B2B SaaS<br />Pre-Seed → Series A</div>
        <div style={{ marginTop: 10, height: 2, background: "linear-gradient(90deg, #6366f1, #a78bfa, transparent)", borderRadius: 1 }} />
      </div>
    </aside>
  );
}
