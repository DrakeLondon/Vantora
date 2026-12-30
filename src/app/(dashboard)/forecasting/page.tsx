"use client";

import { useCompanyData } from "@/hooks/useCompanyData";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
  k: (n: number) => {
    const a = Math.abs(n);
    return (n < 0 ? "−" : "") + (a >= 1e6 ? "$" + (a / 1e6).toFixed(2) + "M" : "$" + (a / 1e3).toFixed(1) + "k");
  },
  pct: (n: number, d = 1) => n.toFixed(d) + "%",
};

// Simple linear trend from last 6 months to project 3 months forward
function forecast(values: number[], months: number): number[] {
  const n = values.length;
  if (n < 2) return Array(months).fill(values[0] ?? 0);
  const xs = values.map((_, i) => i);
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = values.reduce((a, b) => a + b, 0) / n;
  const denom = xs.reduce((s, x) => s + (x - meanX) ** 2, 0);
  const slope = denom === 0 ? 0 : xs.reduce((s, x, i) => s + (x - meanX) * (values[i] - meanY), 0) / denom;
  const intercept = meanY - slope * meanX;
  return Array.from({ length: months }, (_, i) => Math.round(intercept + slope * (n + i)));
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ForecastingPage() {
  const { data } = useCompanyData();
  const monthly = data.monthly;

  const revenueHistory = monthly.map((m) => m.revenue);
  const costHistory    = monthly.map((m) => m.cost);

  const revForecast  = forecast(revenueHistory.slice(-6), 3);
  const costForecast = forecast(costHistory.slice(-6), 3);
  const gpForecast   = revForecast.map((r, i) => r - costForecast[i]);

  // Generate forecast labels from the last month in data
  const lastMonth = monthly[monthly.length - 1];
  const lastShortLabel = lastMonth?.shortLabel ?? "Nov '26";
  const FORECAST_LABELS = (() => {
    const parts = lastShortLabel.split(" ");
    const mIdx = SHORT_MONTHS.indexOf(parts[0]);
    const yr   = 2000 + parseInt(parts[1]?.replace("'", "") ?? "26");
    return [1, 2, 3].map((offset) => {
      const m = (mIdx + offset) % 12;
      const y = yr + Math.floor((mIdx + offset) / 12);
      return `${SHORT_MONTHS[m]} '${String(y).slice(2)}`;
    });
  })();

  const chartData = [
    ...monthly.map((m) => ({
      label: m.shortLabel,
      revenue: m.revenue,
      costs: m.cost,
      gp: m.grossProfit,
      type: "actual" as const,
    })),
    ...FORECAST_LABELS.map((label, i) => ({
      label,
      revForecast: revForecast[i],
      costForecast: costForecast[i],
      gpForecast: gpForecast[i],
      type: "forecast" as const,
    })),
  ];

  const avgRev = revenueHistory.reduce((a, b) => a + b, 0) / Math.max(1, revenueHistory.length);
  const seasonality = monthly.map((m) => ({
    label: m.shortLabel,
    index: avgRev > 0 ? (m.revenue / avgRev) * 100 : 100,
  }));

  const lastMonthData = monthly[monthly.length - 1];
  const lastRev = lastMonthData?.revenue ?? 0;
  const d30 = { rev: revForecast[0], cost: costForecast[0], gp: gpForecast[0] };
  const d60 = { rev: revForecast[1], cost: costForecast[1], gp: gpForecast[1] };
  const d90 = { rev: revForecast[2], cost: costForecast[2], gp: gpForecast[2] };

  if (!lastMonthData) return null;

  return (
    <div className="stack">

      {/* 30/60/90 outlook */}
      <div className="stat3" style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}>
        {[
          { label: "30-day outlook", data: d30, prev: lastRev },
          { label: "60-day outlook", data: d60, prev: d30.rev },
          { label: "90-day outlook", data: d90, prev: d60.rev },
        ].map(({ label, data, prev }) => {
          const delta = ((data.rev - prev) / prev) * 100;
          return (
            <div key={label}>
              <span style={{ fontSize: 11, color: "var(--fg3)", textTransform: "uppercase", letterSpacing: ".07em", fontFamily: "var(--font-mono)" }}>
                {label}
              </span>
              <b style={{ display: "block", marginTop: 4 }}>{fmt.usd(data.rev)}</b>
              <span style={{ color: delta >= 0 ? "var(--good)" : "var(--bad)", fontSize: 12, fontWeight: 600 }}>
                {delta >= 0 ? "+" : ""}{fmt.pct(delta)} revenue
              </span>
              <span style={{ display: "block", fontSize: 11.5, color: "var(--fg3)", marginTop: 2 }}>
                {fmt.pct((data.gp / data.rev) * 100)} projected margin
              </span>
            </div>
          );
        })}
      </div>

      {/* Revenue + cost forecast chart */}
      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Revenue &amp; cost forecast</h3>
            <p>Historical actuals + 3-month linear projection</p>
          </div>
          <div style={{ display: "flex", gap: "6px 14px", flexWrap: "wrap", fontSize: 12, color: "var(--fg2)", alignItems: "center" }}>
            <span><i style={{ background: "#5B9DFF", display: "inline-block", width: 9, height: 9, borderRadius: 3, marginRight: 5, verticalAlign: "middle" }} />Actual revenue</span>
            <span><i style={{ background: "rgba(91,157,255,0.35)", display: "inline-block", width: 9, height: 9, borderRadius: 3, marginRight: 5, verticalAlign: "middle" }} />Forecast revenue</span>
            <span><i style={{ background: "#F5B84B", display: "inline-block", width: 9, height: 9, borderRadius: 3, marginRight: 5, verticalAlign: "middle" }} />Costs</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,170,210,0.1)" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: "var(--fg3)", fontSize: 10.5 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={(v) => fmt.k(v)} tick={{ fill: "var(--fg3)", fontSize: 10.5 }} axisLine={false} tickLine={false} width={48} />
            <Tooltip
              contentStyle={{ background: "#0B1326", border: "1px solid rgba(148,170,210,0.24)", borderRadius: 10, fontSize: 12 }}
              formatter={(v, name) => [fmt.usd(Number(v)), String(name)]}
              labelStyle={{ color: "var(--fg)", fontWeight: 600 }}
            />
            <ReferenceLine x={lastShortLabel} stroke="rgba(148,170,210,0.3)" strokeDasharray="4 4" label={{ value: "Forecast →", position: "insideTopRight", fill: "var(--fg3)", fontSize: 10 }} />
            <Bar dataKey="revenue"     name="Revenue"          fill="#5B9DFF" opacity={0.85} radius={[3,3,0,0]} maxBarSize={24} />
            <Bar dataKey="revForecast" name="Forecast revenue" fill="#5B9DFF" opacity={0.35} radius={[3,3,0,0]} maxBarSize={24} />
            <Line dataKey="costs"        name="Direct costs"        stroke="#F5B84B" strokeWidth={2} dot={false} />
            <Line dataKey="costForecast" name="Forecast costs"      stroke="#F5B84B" strokeWidth={2} dot={false} strokeDasharray="5 4" />
          </ComposedChart>
        </ResponsiveContainer>
      </section>

      {/* Seasonality + gross profit trend */}
      <div className="grid c2">
        <section className="vcard" style={{ padding: 18 }}>
          <div className="card-h">
            <div>
              <h3>Revenue seasonality index</h3>
              <p>100 = monthly average · shows peak vs trough</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={seasonality} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,170,210,0.1)" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "var(--fg3)", fontSize: 10.5 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => v + ""} tick={{ fill: "var(--fg3)", fontSize: 10.5 }} axisLine={false} tickLine={false} width={36} domain={[60, 140]} />
              <Tooltip
                contentStyle={{ background: "#0B1326", border: "1px solid rgba(148,170,210,0.24)", borderRadius: 10, fontSize: 12 }}
                formatter={(v) => [Number(v).toFixed(1), "Index"]}
                labelStyle={{ color: "var(--fg)", fontWeight: 600 }}
              />
              <ReferenceLine y={100} stroke="rgba(148,170,210,0.3)" strokeDasharray="4 4" />
              <Bar dataKey="index" name="Seasonality" radius={[3,3,0,0]} maxBarSize={28}
                fill="#5B9DFF"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </section>

        <section className="vcard" style={{ padding: 18 }}>
          <div className="card-h">
            <div>
              <h3>Monthly gross profit</h3>
              <p>Actual + 3-month projection</p>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th>Month</th><th>Revenue</th><th>Gross profit</th><th>Margin</th>
                </tr>
              </thead>
              <tbody>
                {[...monthly].slice(-4).reverse().map((m) => (
                  <tr key={m.month}>
                    <td className="l">{m.shortLabel}</td>
                    <td>{fmt.usd(m.revenue)}</td>
                    <td style={{ color: "var(--acc2)" }}>{fmt.usd(m.grossProfit)}</td>
                    <td>{fmt.pct(m.grossMarginPct)}</td>
                  </tr>
                ))}
                {FORECAST_LABELS.map((label, i) => (
                  <tr key={label} style={{ color: "var(--fg3)" }}>
                    <td className="l" style={{ fontStyle: "italic" }}>{label}</td>
                    <td>{fmt.usd(revForecast[i])}</td>
                    <td style={{ color: "var(--acc2)", opacity: 0.7 }}>{fmt.usd(gpForecast[i])}</td>
                    <td>{fmt.pct((gpForecast[i] / revForecast[i]) * 100)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: 11.5, marginTop: 10 }}>
            Forecast uses linear trend from the last 6 months. Italicised rows are projected.
          </p>
        </section>
      </div>

    </div>
  );
}
