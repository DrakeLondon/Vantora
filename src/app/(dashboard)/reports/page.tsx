"use client";

import { useCompanyData } from "@/hooks/useCompanyData";

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
  pct: (n: number) => n.toFixed(1) + "%",
};

const REPORT_TYPES = [
  { label: "P&L Statement",         desc: "Revenue, gross profit, and cost breakdown" },
  { label: "Cash Flow Statement",   desc: "Operating, investing, and financing activities" },
  { label: "Balance Sheet",         desc: "Assets, liabilities, and equity snapshot" },
  { label: "Service Profitability", desc: "Margin analysis by service line" },
];

export default function ReportsPage() {
  const { data } = useCompanyData();
  const monthly = data.monthly;
  const ytd = monthly;
  const ytdRev  = ytd.reduce((s, m) => s + m.revenue, 0);
  const ytdCost = ytd.reduce((s, m) => s + m.cost, 0);
  const ytdGP   = ytd.reduce((s, m) => s + m.grossProfit, 0);
  const ytdJobs = ytd.reduce((s, m) => s + m.jobs, 0);

  return (
    <div className="stack">

      {/* YTD summary */}
      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Year-to-date P&amp;L summary</h3>
            <p>{data.companyName} · {ytd.length} months · {data.source === "demo" ? "Demo data" : "Real data"}</p>
          </div>
          {data.source === "demo" && <span className="badge badge-demo">Demo data</span>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 24 }}>
          {/* Revenue block */}
          <div>
            {[
              { label: "Gross revenue",     val: ytdRev,  indent: false },
              { label: "Labor costs",       val: -ytd.reduce((s, m) => s + m.labor, 0),     indent: true },
              { label: "Materials costs",   val: -ytd.reduce((s, m) => s + m.materials, 0), indent: true },
              { label: "Vehicle costs",     val: -ytd.reduce((s, m) => s + m.vehicle, 0),   indent: true },
              { label: "Gross profit",      val: ytdGP,   indent: false },
            ].map(({ label, val, indent }) => (
              <div
                key={label}
                className="spread"
                style={{
                  padding: "9px 0",
                  borderBottom: label === "Gross profit" ? "none" : "1px solid var(--line)",
                  paddingLeft: indent ? 16 : 0,
                  fontWeight: label === "Gross profit" ? 600 : 400,
                }}
              >
                <span style={{ fontSize: 13, color: indent ? "var(--fg2)" : "var(--fg)" }}>{label}</span>
                <span
                  style={{
                    fontSize: 13,
                    fontVariantNumeric: "tabular-nums",
                    color: val < 0 ? "var(--bad)" : label === "Gross profit" ? "var(--good)" : "var(--fg)",
                  }}
                >
                  {val < 0 ? "−" : ""}{fmt.usd(Math.abs(val))}
                </span>
              </div>
            ))}
            <div className="spread" style={{ paddingTop: 10 }}>
              <span style={{ fontSize: 12.5, color: "var(--fg3)" }}>Gross margin</span>
              <b style={{ fontSize: 15, color: "var(--fg)" }}>{fmt.pct((ytdGP / ytdRev) * 100)}</b>
            </div>
          </div>

          {/* Stats block */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { label: "Total jobs",         val: ytdJobs > 0 ? ytdJobs.toLocaleString() : "—" },
              { label: "Revenue per job",    val: ytdJobs > 0 ? fmt.usd(ytdRev / ytdJobs) : "—" },
              { label: "Best month",         val: data.bestMonth.month ? `${data.bestMonth.month} (${fmt.usd(data.bestMonth.revenue)})` : "—" },
              { label: "Services tracked",   val: (data.byService as any[]).length > 0 ? String((data.byService as any[]).length) : "—" },
              { label: "Full-year revenue",  val: fmt.usd(data.fullYear.revenue) },
            ].map(({ label, val }) => (
              <div key={label} className="spread" style={{ borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
                <span style={{ fontSize: 13, color: "var(--fg2)" }}>{label}</span>
                <b style={{ fontSize: 13, color: "var(--fg)", fontVariantNumeric: "tabular-nums" }}>{val}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Generate report cards */}
      <div className="grid c2">
        {REPORT_TYPES.map((r) => (
          <div key={r.label} className="vcard" style={{ padding: 18, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              <h3 style={{ font: "600 14px var(--font-display, sans-serif)", color: "var(--fg)", margin: "0 0 4px" }}>{r.label}</h3>
              <p style={{ fontSize: 12.5, color: "var(--fg3)", margin: 0 }}>{r.desc}</p>
            </div>
            <button className="btn sm" style={{ marginLeft: 12, flexShrink: 0 }}>Generate</button>
          </div>
        ))}
      </div>

      {/* Quarterly summary */}
      <section className="vcard" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 18px 0" }}>
          <div className="card-h">
            <div>
              <h3>Quarterly summary</h3>
              <p>Last 12 months</p>
            </div>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Quarter</th>
                <th>Revenue</th>
                <th>Direct costs</th>
                <th>Gross profit</th>
                <th>Gross margin</th>
                <th>Jobs</th>
              </tr>
            </thead>
            <tbody>
              {data.quarters.map((q) => (
                <tr key={q.label}>
                  <td className="l">{q.label}</td>
                  <td>{fmt.usd(q.revenue)}</td>
                  <td>{fmt.usd(q.revenue - q.grossProfit)}</td>
                  <td style={{ color: "var(--acc2)" }}>{fmt.usd(q.grossProfit)}</td>
                  <td>{fmt.pct(q.grossMarginPct)}</td>
                  <td>{q.jobs > 0 ? q.jobs.toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* By segment */}
      <section className="vcard" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 18px 0" }}>
          <div className="card-h">
            <div>
              <h3>Revenue by customer segment</h3>
              <p>Full year</p>
            </div>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Segment</th>
                <th>Revenue</th>
                <th>Share</th>
                <th>Jobs</th>
                <th>Avg ticket</th>
                <th>Gross margin</th>
              </tr>
            </thead>
            <tbody>
              {(data.bySegment as any[]).length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--fg3)", fontSize: 13, padding: "24px 0" }}>
                    Connect QuickBooks to see revenue by customer segment.
                  </td>
                </tr>
              )}
              {(data.bySegment as any[]).map((seg: any) => (
                <tr key={seg.id}>
                  <td className="l">{seg.name}</td>
                  <td>{fmt.usd(seg.revenue)}</td>
                  <td>{fmt.pct(seg.revSharePct)}</td>
                  <td>{seg.jobs?.toLocaleString?.() ?? "—"}</td>
                  <td>{fmt.usd(seg.avgTicket)}</td>
                  <td>
                    <span
                      style={{
                        display: "inline-flex", padding: "2px 9px", borderRadius: 999,
                        fontSize: 11.5, fontWeight: 600,
                        ...(seg.grossMarginPct >= 40
                          ? { color: "#7BE3B8", background: "rgba(52,211,153,.12)", border: "1px solid rgba(52,211,153,.25)" }
                          : seg.grossMarginPct >= 30
                          ? { color: "#F8CE78", background: "rgba(245,184,75,.12)", border: "1px solid rgba(245,184,75,.28)" }
                          : { color: "#F7A199", background: "rgba(242,115,107,.12)", border: "1px solid rgba(242,115,107,.28)" }),
                      }}
                    >
                      {fmt.pct(seg.grossMarginPct)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}
