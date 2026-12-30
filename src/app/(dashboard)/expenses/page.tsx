"use client";

import { useCompanyData } from "@/hooks/useCompanyData";

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
  pct: (n: number) => n.toFixed(1) + "%",
};

const EXPENSE_CATS = [
  { label: "Labor", key: "labor" as const, color: "#5B9DFF" },
  { label: "Materials", key: "materials" as const, color: "#F5B84B" },
  { label: "Vehicle & fuel", key: "vehicle" as const, color: "#2DD4BF" },
];

export default function ExpensesPage() {
  const { data } = useCompanyData();

  const monthly = data.monthly;
  const latest  = monthly[monthly.length - 1];

  const ytdMonths = monthly;
  const ytdTotals = {
    labor:     ytdMonths.reduce((s, m) => s + m.labor, 0),
    materials: ytdMonths.reduce((s, m) => s + m.materials, 0),
    vehicle:   ytdMonths.reduce((s, m) => s + m.vehicle, 0),
  };
  const ytdTotal = ytdTotals.labor + ytdTotals.materials + ytdTotals.vehicle;

  if (!latest) return null;

  return (
    <div className="stack">

      {/* Summary stats */}
      <div className="stat3">
        <div>
          <b>{fmt.usd(latest.cost)}</b>
          <span>Direct costs · Nov 2026</span>
        </div>
        <div>
          <b>{fmt.usd(ytdTotal)}</b>
          <span>YTD direct costs · Jan–Nov</span>
        </div>
        <div>
          <b>{fmt.pct((ytdTotal / ytdMonths.reduce((s, m) => s + m.revenue, 0)) * 100)}</b>
          <span>Cost ratio (YTD)</span>
        </div>
      </div>

      {/* Cost breakdown by category */}
      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Year-to-date cost breakdown</h3>
            <p>Jan – Nov 2026 · direct costs only (excludes overhead)</p>
          </div>
        </div>
        {EXPENSE_CATS.map(({ label, key, color }) => {
          const val = ytdTotals[key];
          const pct = (val / ytdTotal) * 100;
          return (
            <div key={key} style={{ marginBottom: 14 }}>
              <div className="spread" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "var(--fg2)" }}>{label}</span>
                <span style={{ fontSize: 13, color: "var(--fg)", fontVariantNumeric: "tabular-nums" }}>
                  {fmt.usd(val)} <span className="muted" style={{ fontSize: 11.5 }}>({fmt.pct(pct)})</span>
                </span>
              </div>
              <div className="prog">
                <i style={{ width: `${pct.toFixed(1)}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </section>

      {/* Monthly expense table */}
      <section className="vcard" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 18px 0" }}>
          <div className="card-h">
            <div>
              <h3>Monthly direct costs</h3>
              <p>Dec 2025 – Nov 2026</p>
            </div>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Month</th>
                <th>Labor</th>
                <th>Materials</th>
                <th>Vehicle</th>
                <th>Total costs</th>
                <th>Revenue</th>
                <th>Gross margin</th>
              </tr>
            </thead>
            <tbody>
              {[...monthly].reverse().map((m) => (
                <tr key={m.month}>
                  <td className="l">{m.shortLabel}</td>
                  <td>{fmt.usd(m.labor)}</td>
                  <td>{fmt.usd(m.materials)}</td>
                  <td>{fmt.usd(m.vehicle)}</td>
                  <td>{fmt.usd(m.cost)}</td>
                  <td>{fmt.usd(m.revenue)}</td>
                  <td>
                    <span
                      style={{
                        display: "inline-flex", padding: "2px 9px", borderRadius: 999,
                        fontSize: 11.5, fontWeight: 600,
                        ...(m.grossMarginPct >= 40
                          ? { color: "#7BE3B8", background: "rgba(52,211,153,.12)", border: "1px solid rgba(52,211,153,.25)" }
                          : m.grossMarginPct >= 36
                          ? { color: "#F8CE78", background: "rgba(245,184,75,.12)", border: "1px solid rgba(245,184,75,.28)" }
                          : { color: "#F7A199", background: "rgba(242,115,107,.12)", border: "1px solid rgba(242,115,107,.28)" }),
                      }}
                    >
                      {fmt.pct(m.grossMarginPct)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* By service */}
      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Cost structure by service</h3>
            <p>Full year</p>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Service</th>
                <th>Revenue</th>
                <th>Labor</th>
                <th>Materials</th>
                <th>Vehicle</th>
                <th>Total cost</th>
                <th>Gross margin</th>
              </tr>
            </thead>
            <tbody>
              {(data.byService as any[]).length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "var(--fg3)", fontSize: 13, padding: "24px 0" }}>
                    Connect QuickBooks to see cost breakdown by service.
                  </td>
                </tr>
              )}
              {(data.byService as any[]).map((svc: any) => (
                <tr key={svc.id}>
                  <td className="l">{svc.name}</td>
                  <td>{fmt.usd(svc.revenue)}</td>
                  <td>{fmt.usd(svc.laborCost)}</td>
                  <td>{fmt.usd(svc.materialCost)}</td>
                  <td>{fmt.usd(svc.vehicleCost)}</td>
                  <td>{fmt.usd(svc.totalCost)}</td>
                  <td>
                    <span
                      style={{
                        display: "inline-flex", padding: "2px 9px", borderRadius: 999,
                        fontSize: 11.5, fontWeight: 600,
                        ...(svc.grossMarginPct >= 45
                          ? { color: "#7BE3B8", background: "rgba(52,211,153,.12)", border: "1px solid rgba(52,211,153,.25)" }
                          : svc.grossMarginPct >= 35
                          ? { color: "#F8CE78", background: "rgba(245,184,75,.12)", border: "1px solid rgba(245,184,75,.28)" }
                          : { color: "#F7A199", background: "rgba(242,115,107,.12)", border: "1px solid rgba(242,115,107,.28)" }),
                      }}
                    >
                      {fmt.pct(svc.grossMarginPct)}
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
