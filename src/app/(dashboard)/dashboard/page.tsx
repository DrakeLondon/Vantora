"use client";

import { useCompanyData } from "@/hooks/useCompanyData";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart,
} from "recharts";

// ── helpers ────────────────────────────────────────────────────────────────
const fmt = {
  usd: (n: number) =>
    (n < 0 ? "−" : "") + "$" + Math.abs(Math.round(n)).toLocaleString("en-US"),
  k: (n: number) => {
    const a = Math.abs(n), s = n < 0 ? "−" : "";
    return a >= 1e6 ? s + "$" + (a / 1e6).toFixed(2) + "M"
         : a >= 1e3 ? s + "$" + (a / 1e3).toFixed(a >= 1e5 ? 0 : 1) + "k"
         : s + "$" + Math.round(a);
  },
  pct: (n: number, d = 1) => n.toFixed(d) + "%",
  chg: (n: number) => (n >= 0 ? "+" : "−") + Math.abs(n).toFixed(1) + "%",
  pts: (n: number) => (n >= 0 ? "+" : "−") + Math.abs(n).toFixed(1) + " pts",
};

function Sparkline({
  values, color = "#5B9DFF", width = 56, height = 22,
}: { values: number[]; color?: string; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / range) * (height - 2) - 1;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ flex: "none", opacity: 0.9 }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function Delta({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const cls = value > 0.05 ? "up" : value < -0.05 ? "dn" : "flat";
  const sign = value > 0.05 ? "▲" : value < -0.05 ? "▼" : "–";
  return (
    <span className={`delta ${cls}`}>
      {sign} {Math.abs(value).toFixed(1)}{suffix}
    </span>
  );
}

function PillVariant({ value, children }: { value: number; children: React.ReactNode }) {
  const cls = value >= 0 ? "pill-good" : value > -5 ? "pill-warn" : "pill-bad";
  return (
    <span
      className={cls}
      style={{ display: "inline-flex", alignItems: "center", padding: "2px 9px", borderRadius: 999, fontSize: 11.5, fontWeight: 600 }}
    >
      {children}
    </span>
  );
}

const SVC_COLORS: Record<string, string> = {
  ac: "#5B9DFF", maint: "#2DD4BF", emerg: "#F2736B", plumb: "#F5B84B", drain: "#B08CFF",
};

// ── page ───────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { data } = useCompanyData();

  const monthly = data.monthly;
  const cur  = monthly[monthly.length - 1];
  const prev = monthly[monthly.length - 2];
  const prev2 = monthly[monthly.length - 3];

  const revSparkline  = monthly.map((m) => m.revenue);
  const gmSparkline   = monthly.map((m) => m.grossMarginPct);
  const jobsSparkline = monthly.map((m) => m.jobs);
  const momSparkline  = monthly.slice(1).map((m, i) => ((m.revenue - monthly[i].revenue) / monthly[i].revenue) * 100);

  const ytdMonths      = monthly;
  const ytdRevenue     = ytdMonths.reduce((s, m) => s + m.revenue, 0);
  const ytdGrossProfit = ytdMonths.reduce((s, m) => s + m.grossProfit, 0);
  const ytdJobs        = ytdMonths.reduce((s, m) => s + m.jobs, 0);
  const ytdGM          = ytdRevenue > 0 ? (ytdGrossProfit / ytdRevenue) * 100 : 0;

  const planRevenue     = ytdRevenue * 1.03;
  const planGrossProfit = ytdGrossProfit * 1.03;

  const momGrowth     = prev  ? ((cur.revenue - prev.revenue)  / prev.revenue)  * 100 : 0;
  const prevMomGrowth = prev2 ? ((prev?.revenue - prev2.revenue) / prev2.revenue) * 100 : 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const services     = [...(data.byService as any[])].sort((a, b) => b.grossMarginPct - a.grossMarginPct);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topCustomers = (data.topCustomers as any[]).slice(0, 8);

  const chartData = monthly.map((m) => ({
    label: m.shortLabel,
    revenue: m.revenue,
    costs: m.cost,
    gm: m.grossMarginPct,
  }));

  if (!cur) return null;

  return (
    <div className="stack">

      {/* ── KPI grid ────────────────────────────────────────────────── */}
      <section className="kpis">
        {/* Revenue */}
        <div className="vcard kpi">
          <div className="kh">
            <span className="k">Revenue · Nov 2026</span>
            <Sparkline values={revSparkline} color="#5B9DFF" />
          </div>
          <span className="v">{fmt.k(cur.revenue)}</span>
          <div className="foot">
            <Delta value={momGrowth} />
            <span className="cmp">vs {fmt.k(prev.revenue)} Oct</span>
          </div>
        </div>

        {/* Gross margin */}
        <div className="vcard kpi">
          <div className="kh">
            <span className="k">Gross margin</span>
            <Sparkline values={gmSparkline} color="#7DD3FC" />
          </div>
          <span className="v">{fmt.pct(cur.grossMarginPct)}</span>
          <div className="foot">
            <Delta value={cur.grossMarginPct - prev.grossMarginPct} suffix=" pts" />
            <span className="cmp">vs {fmt.pct(prev.grossMarginPct)} Oct</span>
          </div>
        </div>

        {/* YTD revenue */}
        <div className="vcard kpi">
          <div className="kh">
            <span className="k">YTD Revenue · Jan–Nov</span>
          </div>
          <span className="v">{fmt.k(ytdRevenue)}</span>
          <div className="foot">
            <PillVariant value={-3}>−3.0% vs plan</PillVariant>
          </div>
        </div>

        {/* Total jobs */}
        <div className="vcard kpi">
          <div className="kh">
            <span className="k">Jobs · Nov 2026</span>
            <Sparkline values={jobsSparkline} color="#2DD4BF" />
          </div>
          <span className="v">{cur.jobs.toLocaleString()}</span>
          <div className="foot">
            <Delta value={((cur.jobs - prev.jobs) / prev.jobs) * 100} />
            <span className="cmp">vs {prev.jobs} Oct</span>
          </div>
        </div>

        {/* Avg ticket */}
        <div className="vcard kpi">
          <div className="kh">
            <span className="k">Avg ticket · full year</span>
          </div>
          <span className="v">{data.revenuePerJob > 0 ? fmt.usd(data.revenuePerJob) : "—"}</span>
          <div className="foot">
            <span className="cmp">{ytdJobs > 0 ? `${ytdJobs.toLocaleString()} jobs total` : "Connect QuickBooks for job data"}</span>
          </div>
        </div>

        {/* Revenue growth MoM */}
        <div className="vcard kpi">
          <div className="kh">
            <span className="k">Revenue growth MoM</span>
            <Sparkline values={momSparkline} color="#5B9DFF" />
          </div>
          <span className="v">{fmt.chg(momGrowth)}</span>
          <div className="foot">
            <Delta value={momGrowth - prevMomGrowth} suffix=" pts" />
            <span className="cmp">vs {fmt.chg(prevMomGrowth)} Sep</span>
          </div>
        </div>
      </section>

      {/* ── Revenue vs Expenses + YTD ──────────────────────────────── */}
      <div className="grid c21">
        <section className="vcard" style={{ padding: 18 }}>
          <div className="card-h">
            <div>
              <h3>Revenue versus direct costs</h3>
              <p>Monthly, Dec 2025 – Nov 2026</p>
            </div>
            <div
              style={{ display: "flex", gap: "6px 14px", flexWrap: "wrap", fontSize: 12, color: "var(--fg2)", alignItems: "center" }}
            >
              <span>
                <i style={{ background: "#5B9DFF", display: "inline-block", width: 9, height: 9, borderRadius: 3, marginRight: 5, verticalAlign: "middle" }} />
                Revenue
              </span>
              <span>
                <i style={{ background: "#F5B84B", display: "inline-block", width: 9, height: 9, borderRadius: 3, marginRight: 5, verticalAlign: "middle" }} />
                Direct costs
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,170,210,0.1)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--fg3)", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                tick={{ fill: "var(--fg3)", fontSize: 10.5 }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip
                contentStyle={{
                  background: "#0B1326",
                  border: "1px solid rgba(148,170,210,0.24)",
                  borderRadius: 10,
                  fontSize: 12,
                  color: "var(--fg2)",
                }}
                formatter={(v, name) => [fmt.usd(Number(v)), String(name)]}
                labelStyle={{ color: "var(--fg)", fontWeight: 600, marginBottom: 4 }}
              />
              <Bar dataKey="revenue" name="Revenue" fill="#5B9DFF" opacity={0.85} radius={[3, 3, 0, 0]} maxBarSize={28} />
              <Line dataKey="costs" name="Direct costs" stroke="#F5B84B" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </section>

        {/* YTD summary */}
        <section className="vcard" style={{ padding: 18 }}>
          <div className="card-h">
            <div>
              <h3>Year to date</h3>
              <p>Jan – Nov 2026 against plan</p>
            </div>
          </div>

          {[
            {
              label: "Revenue",
              val: ytdRevenue,
              plan: planRevenue,
              extra: `${fmt.pct(ytdGM)} gross margin`,
            },
            {
              label: "Gross profit",
              val: ytdGrossProfit,
              plan: planGrossProfit,
              extra: `${ytdJobs.toLocaleString()} jobs`,
            },
          ].map(({ label, val, plan, extra }) => {
            const diff = ((val / plan) - 1) * 100;
            return (
              <div key={label} style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <div className="spread">
                  <span className="sub">{label}</span>
                  <span>
                    <b style={{ font: "600 18px var(--font-display, sans-serif)", fontVariantNumeric: "tabular-nums", color: "var(--fg)" }}>
                      {fmt.usd(val)}
                    </b>{" "}
                    <PillVariant value={diff}>{fmt.chg(diff)} vs plan</PillVariant>
                  </span>
                </div>
                <div className="prog" style={{ margin: "8px 0 4px" }}>
                  <i
                    style={{
                      width: `${Math.min(100, (val / plan) * 100).toFixed(1)}%`,
                      background:
                        diff >= 0
                          ? "linear-gradient(90deg,#2DD4BF,#34D399)"
                          : "linear-gradient(90deg,#5B9DFF,#7DB4FF)",
                    }}
                  />
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  Plan {fmt.usd(plan)}{extra ? ` · ${extra}` : ""}
                </div>
              </div>
            );
          })}

          {(() => {
            const last3 = monthly.slice(-3);
            const l3Rev = last3.reduce((s, m) => s + m.revenue, 0);
            const l3GP  = last3.reduce((s, m) => s + m.grossProfit, 0);
            return (
              <div className="spread" style={{ paddingTop: 12 }}>
                <span className="sub">Last 3 months gross margin</span>
                <b style={{ fontVariantNumeric: "tabular-nums", color: "var(--fg)" }}>
                  {l3Rev > 0 ? fmt.pct((l3GP / l3Rev) * 100) : "—"}
                </b>
              </div>
            );
          })()}
        </section>
      </div>

      {/* ── Margin trend + Top customers ───────────────────────────── */}
      <div className="grid c2">
        <section className="vcard" style={{ padding: 18 }}>
          <div className="card-h">
            <div>
              <h3>Profitability trend</h3>
              <p>Gross margin % by month</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,170,210,0.1)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--fg3)", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `${v.toFixed(0)}%`}
                tick={{ fill: "var(--fg3)", fontSize: 10.5 }}
                axisLine={false}
                tickLine={false}
                width={40}
                domain={[30, 45]}
              />
              <Tooltip
                contentStyle={{
                  background: "#0B1326",
                  border: "1px solid rgba(148,170,210,0.24)",
                  borderRadius: 10,
                  fontSize: 12,
                }}
                formatter={(v) => [fmt.pct(Number(v)), "Gross margin"]}
                labelStyle={{ color: "var(--fg)", fontWeight: 600 }}
              />
              <Line dataKey="gm" name="Gross margin" stroke="#7DD3FC" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        {/* Top customers */}
        <section className="vcard" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "18px 18px 0" }}>
            <div className="card-h">
              <div>
                <h3>Top accounts</h3>
                <p>By full-year revenue</p>
              </div>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Jobs</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center", color: "var(--fg3)", fontSize: 13, padding: "24px 0" }}>
                      Connect QuickBooks to see customer data.
                    </td>
                  </tr>
                )}
                {topCustomers.map((c: any) => (
                  <tr key={c.name}>
                    <td className="l">{c.name}</td>
                    <td>{c.jobs}</td>
                    <td>{fmt.usd(c.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* ── Service margins ─────────────────────────────────────────── */}
      <div className="grid c2">
        <section className="vcard" style={{ padding: 18 }}>
          <div className="card-h">
            <div>
              <h3>Margin by service</h3>
              <p>Full year gross margin</p>
            </div>
          </div>
          {services.length === 0 && (
            <p className="muted" style={{ fontSize: 13, padding: "12px 0" }}>
              Connect QuickBooks to see service-line margins.
            </p>
          )}
          {services.map((svc: any, i: number) => (
            <div className="hbar" key={svc.id}>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i
                  style={{
                    display: "inline-block", width: 9, height: 9, borderRadius: 3,
                    background: SVC_COLORS[svc.id] ?? "#5B9DFF", flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: 13, color: "var(--fg2)" }}>
                  {svc.id === "ac" ? "AC install"
                   : svc.id === "maint" ? "HVAC maintenance"
                   : svc.id === "emerg" ? "Emergency repairs"
                   : svc.id === "plumb" ? "Plumbing installs"
                   : "Drain cleaning"}
                </span>
              </span>
              <div className="t">
                <i
                  style={{
                    width: `${((svc.grossMarginPct / 65) * 100).toFixed(1)}%`,
                    background: SVC_COLORS[svc.id] ?? "#5B9DFF",
                    animationDelay: `${i * 70}ms`,
                  }}
                />
              </div>
              <b style={{ color: "var(--fg)" }}>{fmt.pct(svc.grossMarginPct)}</b>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
            Company target 40% gross margin
          </p>
        </section>

        {/* Revenue mix */}
        <section className="vcard" style={{ padding: 18 }}>
          <div className="card-h">
            <div>
              <h3>Revenue by service</h3>
              <p>Share of full-year revenue</p>
            </div>
          </div>
          {(data.byService as any[]).length === 0 && (
            <p className="muted" style={{ fontSize: 13, padding: "12px 0" }}>
              Connect QuickBooks to see revenue by service.
            </p>
          )}
          {[...(data.byService as any[])]
            .sort((a: any, b: any) => b.revenue - a.revenue)
            .map((svc: any, i: number) => (
              <div className="hbar" key={svc.id}>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <i
                    style={{
                      display: "inline-block", width: 9, height: 9, borderRadius: 3,
                      background: SVC_COLORS[svc.id] ?? "#5B9DFF", flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: 13, color: "var(--fg2)" }}>
                    {svc.id === "ac" ? "AC install"
                     : svc.id === "maint" ? "HVAC maintenance"
                     : svc.id === "emerg" ? "Emergency repairs"
                     : svc.id === "plumb" ? "Plumbing installs"
                     : "Drain cleaning"}
                  </span>
                </span>
                <div className="t">
                  <i
                    style={{
                      width: `${svc.revSharePct.toFixed(1)}%`,
                      background: SVC_COLORS[svc.id] ?? "#5B9DFF",
                      animationDelay: `${i * 70}ms`,
                    }}
                  />
                </div>
                <b style={{ color: "var(--fg)" }}>{svc.revSharePct.toFixed(1)}%</b>
              </div>
            ))}
        </section>
      </div>

    </div>
  );
}
