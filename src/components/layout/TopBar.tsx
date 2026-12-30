"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TITLES: Record<string, string> = {
  "/dashboard":       "Overview",
  "/profit-analysis": "AI Profit Analysis",
  "/demo":            "AI Financial Assistant",
  "/forecasting":     "Forecasting",
  "/services":        "Service Profitability",
  "/expenses":        "Expenses",
  "/reports":         "Reports",
  "/settings":        "Settings",
  "/cash-flow":       "Cash Flow",
  "/budgets":         "Budgets",
  "/invoices":        "Invoices",
  "/integrations":    "Integrations",
  "/chat":            "AI CFO",
};

export function TopBar() {
  const pathname = usePathname();
  const title = TITLES[pathname] ?? "Vantora";

  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 30,
        background: "rgba(10,16,32,0.86)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          minHeight: 60,
          paddingBlock: 10,
          paddingInline: 28,
        }}
      >
        <h1
          style={{
            font: "600 17px/1 var(--font-display, 'Space Grotesk', sans-serif)",
            letterSpacing: ".005em",
            color: "var(--fg)",
            margin: 0,
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </h1>

        <span style={{ flex: 1 }} />

        {/* Back to marketing site */}
        <Link
          href="/"
          style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            fontSize: 12, color: "var(--fg3)", textDecoration: "none",
            padding: "4px 10px", borderRadius: 7,
            border: "1px solid transparent",
            transition: "color 0.15s, border-color 0.15s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--fg2)";
            (e.currentTarget as HTMLElement).style.borderColor = "var(--line)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "var(--fg3)";
            (e.currentTarget as HTMLElement).style.borderColor = "transparent";
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          Vantora.ai
        </Link>

        {/* Demo data badge */}
        <span
          className="badge badge-demo"
          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#F5B84B",
              display: "inline-block",
            }}
          />
          Demo data
        </span>

        {/* Date range */}
        <span className="badge" style={{ display: "inline-flex", alignItems: "center" }}>
          Dec&nbsp;2025 – Nov&nbsp;2026
        </span>
      </div>
    </div>
  );
}
