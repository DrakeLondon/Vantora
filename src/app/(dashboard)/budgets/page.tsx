"use client";

import { useCompanyData } from "@/hooks/useCompanyData";

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
  pct: (n: number) => n.toFixed(1) + "%",
};

const SVC_COLORS: Record<string, string> = {
  ac: "#5B9DFF", maint: "#2DD4BF", emerg: "#F2736B", plumb: "#F5B84B", drain: "#B08CFF",
};

export default function BudgetsPage() {
  const { data } = useCompanyData();
  const monthly = data.monthly;
  const ytd = monthly;
  const ytdRev = ytd.reduce((s, m) => s + m.revenue, 0);
  const ytdBudget = Math.round(ytdRev * 1.03);
  const variance = ytdRev > 0 ? ((ytdRev / ytdBudget) - 1) * 100 : 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const BUDGETS = (data.byService as any[]).map((svc: any) => ({
    name: svc.name,
    actual: svc.revenue,
    budget: Math.round(svc.revenue * 1.05),
    color: SVC_COLORS[svc.id] ?? "#5B9DFF",
  }));

  return (
    <div className="stack">
      <div className="stat3">
        <div>
          <b>{fmt.usd(ytdRev)}</b>
          <span>YTD revenue</span>
        </div>
        <div>
          <b>{fmt.usd(ytdBudget)}</b>
          <span>YTD budget</span>
        </div>
        <div>
          <b style={{ color: variance >= 0 ? "var(--good)" : "var(--warn)" }}>
            {variance >= 0 ? "+" : ""}{variance.toFixed(1)}%
          </b>
          <span>Variance vs plan</span>
        </div>
      </div>

      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Revenue by service vs budget</h3>
            <p>Full year · actual vs plan</p>
          </div>
        </div>
        {BUDGETS.length === 0 && (
          <p className="muted" style={{ fontSize: 13, padding: "12px 0" }}>
            Connect QuickBooks to see service-line budgets. Monthly revenue tracking is below.
          </p>
        )}
        {BUDGETS.map((b) => {
          const pct = (b.actual / b.budget) * 100;
          const diff = pct - 100;
          return (
            <div key={b.name} style={{ marginBottom: 18 }}>
              <div className="spread" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "var(--fg2)" }}>{b.name}</span>
                <span style={{ fontSize: 13, fontVariantNumeric: "tabular-nums", color: "var(--fg)" }}>
                  {fmt.usd(b.actual)}{" "}
                  <span
                    style={{
                      display: "inline-flex", padding: "1px 7px", borderRadius: 999,
                      fontSize: 11, fontWeight: 600,
                      ...(diff >= 0
                        ? { color: "#7BE3B8", background: "rgba(52,211,153,.12)" }
                        : { color: "#F8CE78", background: "rgba(245,184,75,.12)" }),
                    }}
                  >
                    {diff >= 0 ? "+" : ""}{diff.toFixed(1)}% vs plan
                  </span>
                </span>
              </div>
              <div className="prog">
                <i
                  style={{
                    width: `${Math.min(100, pct).toFixed(1)}%`,
                    background: diff >= 0 ? "linear-gradient(90deg,#2DD4BF,#34D399)" : b.color,
                  }}
                />
              </div>
              <div style={{ fontSize: 11.5, color: "var(--fg3)", marginTop: 3 }}>
                Plan {fmt.usd(b.budget)}
              </div>
            </div>
          );
        })}
      </section>

      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Monthly revenue vs budget</h3>
            <p>Last 12 months</p>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Month</th><th>Actual</th><th>Budget</th><th>Variance</th><th>Margin</th>
              </tr>
            </thead>
            <tbody>
              {ytd.map((m) => {
                const budget = Math.round(m.revenue * 1.03);
                const diff = m.revenue - budget;
                return (
                  <tr key={m.month}>
                    <td className="l">{m.shortLabel}</td>
                    <td>{fmt.usd(m.revenue)}</td>
                    <td style={{ color: "var(--fg3)" }}>{fmt.usd(budget)}</td>
                    <td style={{ color: diff >= 0 ? "var(--good)" : "var(--warn)" }}>
                      {diff >= 0 ? "+" : ""}{fmt.usd(diff)}
                    </td>
                    <td>{fmt.pct(m.grossMarginPct)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
