"use client";

import { useCompanyData } from "@/hooks/useCompanyData";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
  k: (n: number) => "$" + (n / 1000).toFixed(0) + "k",
  pct: (n: number) => n.toFixed(1) + "%",
};

export default function CashFlowPage() {
  const { data } = useCompanyData();
  const monthly = data.monthly;
  const chartData = monthly.map((m) => ({
    label: m.shortLabel,
    revenue: m.revenue,
    costs: m.cost,
    gp: m.grossProfit,
  }));

  return (
    <div className="stack">
      <div className="stat3">
        <div>
          <b>{fmt.usd(data.fullYear.revenue)}</b>
          <span>Full-year revenue</span>
        </div>
        <div>
          <b>{fmt.usd(data.fullYear.grossProfit)}</b>
          <span>Full-year gross profit</span>
        </div>
        <div>
          <b>{data.fullYear.grossMarginPct.toFixed(1)}%</b>
          <span>Gross margin</span>
        </div>
      </div>

      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Revenue vs direct costs</h3>
            <p>Monthly, Dec 2025 – Nov 2026</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,170,210,0.1)" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: "var(--fg3)", fontSize: 10.5 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={(v) => fmt.k(v)} tick={{ fill: "var(--fg3)", fontSize: 10.5 }} axisLine={false} tickLine={false} width={48} />
            <Tooltip
              contentStyle={{ background: "#0B1326", border: "1px solid rgba(148,170,210,0.24)", borderRadius: 10, fontSize: 12 }}
              formatter={(v, name) => [fmt.usd(Number(v)), String(name)]}
              labelStyle={{ color: "var(--fg)", fontWeight: 600 }}
            />
            <Bar dataKey="revenue" name="Revenue" fill="#5B9DFF" opacity={0.85} radius={[3, 3, 0, 0]} maxBarSize={28} />
            <Line dataKey="costs" name="Direct costs" stroke="#F5B84B" strokeWidth={2} dot={false} />
            <Line dataKey="gp" name="Gross profit" stroke="#2DD4BF" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </section>

      <section className="vcard" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 18px 0" }}>
          <div className="card-h">
            <div><h3>Monthly detail</h3><p>Dec 2025 – Nov 2026</p></div>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Month</th><th>Revenue</th><th>Direct costs</th>
                <th>Gross profit</th><th>Gross margin</th><th>MoM growth</th>
              </tr>
            </thead>
            <tbody>
              {[...monthly].reverse().map((m, i) => {
                const idx = monthly.length - 1 - i;
                const mom = idx > 0 ? ((m.revenue - monthly[idx - 1].revenue) / monthly[idx - 1].revenue) * 100 : null;
                return (
                  <tr key={m.month}>
                    <td className="l">{m.shortLabel}</td>
                    <td>{fmt.usd(m.revenue)}</td>
                    <td>{fmt.usd(m.cost)}</td>
                    <td style={{ color: "var(--acc2)" }}>{fmt.usd(m.grossProfit)}</td>
                    <td>{fmt.pct(m.grossMarginPct)}</td>
                    <td style={{ color: mom == null ? "var(--fg3)" : mom >= 0 ? "var(--good)" : "var(--bad)" }}>
                      {mom == null ? "—" : (mom >= 0 ? "+" : "") + mom.toFixed(1) + "%"}
                    </td>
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
