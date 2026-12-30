import Link from "next/link";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { TopBar } from "@/components/layout/TopBar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--bg)",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: 248,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          padding: "20px 14px 16px",
          borderRight: "1px solid var(--line)",
          position: "sticky",
          top: 0,
          alignSelf: "flex-start",
          height: "100vh",
          background: "linear-gradient(180deg,rgba(255,255,255,.02),transparent 40%), var(--bg2)",
          zIndex: 40,
        }}
      >
        {/* Brand */}
        <Link
          href="/dashboard"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "2px 8px 6px",
            fontFamily: "var(--font-display, 'Space Grotesk', sans-serif)",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: ".02em",
            color: "var(--fg)",
            textDecoration: "none",
          }}
        >
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
            <rect width="30" height="30" rx="8" fill="url(#vg)"/>
            <path d="M8 8l7 14 7-14" stroke="#E6ECF7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
              <linearGradient id="vg" x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1E3A8A"/>
                <stop offset="1" stopColor="#1e40af"/>
              </linearGradient>
            </defs>
          </svg>
          <div>
            <span>Vantora</span>
            <small
              style={{
                display: "block",
                font: "500 10px var(--font-mono, monospace)",
                color: "var(--fg3)",
                letterSpacing: ".08em",
                textTransform: "uppercase",
                marginTop: 1,
              }}
            >
              AI CFO
            </small>
          </div>
        </Link>

        {/* Nav + company block */}
        <SidebarNav />
      </aside>

      {/* Main */}
      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <TopBar />
        <div style={{ padding: "22px 28px 64px", maxWidth: 1480, width: "100%", margin: "0 auto" }}>
          {children}
        </div>
      </main>
    </div>
  );
}
