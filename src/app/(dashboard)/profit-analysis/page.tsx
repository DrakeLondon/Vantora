"use client";

import { useCompanyData } from "@/hooks/useCompanyData";

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
  k: (n: number) => {
    const a = Math.abs(n);
    return (n < 0 ? "−" : "") + (a >= 1e6 ? "$" + (a / 1e6).toFixed(2) + "M" : "$" + (a / 1e3).toFixed(1) + "k");
  },
  pct: (n: number, d = 1) => n.toFixed(d) + "%",
};

const kindMeta = {
  confirmed:   { label: "Confirmed",   cls: "pill-bad"  },
  investigate: { label: "Investigate", cls: "pill-warn" },
  opportunity: { label: "Opportunity", cls: "pill-good" },
};

export default function ProfitAnalysisPage() {
  const { data } = useCompanyData();
  const monthly = data.monthly;

  const half = Math.floor(monthly.length / 2);
  const early = monthly.slice(0, Math.max(half, 3));
  const late  = monthly.slice(-Math.max(half, 3));

  const earlyGM = early.reduce((s, m) => s + m.grossProfit, 0) / Math.max(1, early.reduce((s, m) => s + m.revenue, 0)) * 100;
  const lateGM  = late.reduce((s, m) => s + m.grossProfit, 0)  / Math.max(1, late.reduce((s, m) => s + m.revenue, 0))  * 100;
  const marginDrop = lateGM - earlyGM;

  const earlyLab = (early.reduce((s, m) => s + m.labor, 0)     / Math.max(1, early.reduce((s, m) => s + m.revenue, 0))) * 100;
  const lateLab  = (late.reduce((s, m) => s + m.labor, 0)      / Math.max(1, late.reduce((s, m) => s + m.revenue, 0)))  * 100;
  const earlyMat = (early.reduce((s, m) => s + m.materials, 0) / Math.max(1, early.reduce((s, m) => s + m.revenue, 0))) * 100;
  const lateMat  = (late.reduce((s, m) => s + m.materials, 0)  / Math.max(1, late.reduce((s, m) => s + m.revenue, 0)))  * 100;

  const ytdRev = monthly.reduce((s, m) => s + m.revenue, 0);
  const curMonth = monthly[monthly.length - 1];
  const marginLeakAnnual = Math.round((ytdRev / Math.max(1, monthly.length)) * 12 * (Math.abs(marginDrop) / 100));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const byService = data.byService as any[];

  type Finding = { kind: "confirmed" | "investigate" | "opportunity"; title: string; area: string; conf: string; monthly: number; annual: number; what: string; action: string };
  const FINDINGS: Finding[] = [
    ...(monthly.length >= 6 && Math.abs(marginDrop) > 0.5 ? [{
      kind: "confirmed" as const,
      title: "Gross margin shifting over the period",
      area: "Overall profitability",
      conf: "High",
      monthly: curMonth ? Math.round(curMonth.revenue * Math.abs(marginDrop) / 100 / 12) : 0,
      annual: marginLeakAnnual,
      what: `Gross margin moved from ${fmt.pct(earlyGM)} in the first half to ${fmt.pct(lateGM)} in the second half — a ${fmt.pct(Math.abs(marginDrop))} shift.`,
      action: "Investigate labor rate increases and materials pricing. Consider renegotiating supplier contracts before next quarter.",
    }] : []),
    ...(Math.abs(lateLab - earlyLab) > 1 ? [{
      kind: "confirmed" as const,
      title: "Labor cost shifting as share of revenue",
      area: "Labor costs",
      conf: "High",
      monthly: curMonth ? Math.round((lateLab - earlyLab) / 100 * curMonth.revenue) : 0,
      annual: Math.round((lateLab - earlyLab) / 100 * ytdRev / Math.max(1, monthly.length) * 12),
      what: `Labor as a share of revenue moved from ${fmt.pct(earlyLab)} to ${fmt.pct(lateLab)} (${lateLab > earlyLab ? "+" : ""}${fmt.pct(lateLab - earlyLab)} pts).`,
      action: "Review overtime scheduling and staffing levels relative to revenue cycles.",
    }] : []),
    ...(Math.abs(lateMat - earlyMat) > 0.5 ? [{
      kind: "investigate" as const,
      title: "Materials cost shifting over the period",
      area: "Materials",
      conf: "Medium",
      monthly: curMonth ? Math.round((lateMat - earlyMat) / 100 * curMonth.revenue) : 0,
      annual: Math.round((lateMat - earlyMat) / 100 * ytdRev / Math.max(1, monthly.length) * 12),
      what: `Materials as a share of revenue moved from ${fmt.pct(earlyMat)} to ${fmt.pct(lateMat)}. Could be supplier price increases or job mix changes.`,
      action: "Compare unit prices on repeat purchases across the period. If prices rose, re-bid at least 2 suppliers.",
    }] : []),
    // Service-mix findings only available with QuickBooks data
    ...(byService.length > 1 ? (() => {
      const sorted = [...byService].sort((a, b) => a.grossMarginPct - b.grossMarginPct);
      const lowest = sorted[0];
      const highest = sorted[sorted.length - 1];
      return [
        {
          kind: "opportunity" as const,
          title: `${lowest.name} has the lowest gross margin`,
          area: "Service mix",
          conf: "High",
          monthly: 0,
          annual: Math.round((highest.grossMarginPct / 100 - lowest.grossMarginPct / 100) * lowest.revenue),
          what: `${lowest.name} earns only ${fmt.pct(lowest.grossMarginPct)} gross margin vs ${fmt.pct(highest.grossMarginPct)} for ${highest.name}. The gap is ${fmt.pct(highest.grossMarginPct - lowest.grossMarginPct)}.`,
          action: "Review pricing for this service line. Materials and labor costs may warrant a rate increase.",
        },
        {
          kind: "opportunity" as const,
          title: `${highest.name} is the highest-margin service`,
          area: "Service mix",
          conf: "Medium",
          monthly: 0,
          annual: Math.round(highest.revenue * 0.1 * highest.grossMarginPct / 100),
          what: `${highest.name} earns ${fmt.pct(highest.grossMarginPct)} gross margin. Growing this line by 10% would add ${fmt.k(Math.round(highest.revenue * 0.1 * highest.grossMarginPct / 100))} in gross profit.`,
          action: "Consider targeted marketing and capacity planning to grow this service line.",
        },
      ] as Finding[];
    })() : []),
  ];

  const totalAnnual = FINDINGS.reduce((s, f) => s + f.annual, 0);

  return (
    <div className="stack">

      {/* Summary */}
      <div className="stat3">
        <div>
          <b style={{ color: "var(--bad)" }}>{fmt.k(totalAnnual)}</b>
          <span>Identified annually</span>
        </div>
        <div>
          <b>{FINDINGS.length}</b>
          <span>{FINDINGS.filter((f) => f.kind === "confirmed").length} confirmed · {FINDINGS.filter((f) => f.kind === "investigate").length} investigate · {FINDINGS.filter((f) => f.kind === "opportunity").length} opportunity</span>
        </div>
        <div>
          <b style={{ color: "var(--warn)" }}>{fmt.pct(Math.abs(marginDrop))}</b>
          <span>Margin shift (first vs last half)</span>
        </div>
      </div>

      {/* Cost drift */}
      <section className="vcard" style={{ padding: 18 }}>
        <div className="card-h">
          <div>
            <h3>Cost structure drift</h3>
            <p>Labor and materials as % of revenue over time</p>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Month</th><th>Revenue</th><th>Labor %</th><th>Materials %</th><th>Gross margin</th>
              </tr>
            </thead>
            <tbody>
              {monthly.map((m) => {
                const labPct = (m.labor / m.revenue) * 100;
                const matPct = (m.materials / m.revenue) * 100;
                return (
                  <tr key={m.month}>
                    <td className="l">{m.shortLabel}</td>
                    <td>{fmt.usd(m.revenue)}</td>
                    <td style={{ color: labPct > lateLab - 0.5 ? "var(--warn)" : "var(--fg2)" }}>
                      {fmt.pct(labPct)}
                    </td>
                    <td style={{ color: matPct > lateMat - 0.5 ? "var(--warn)" : "var(--fg2)" }}>
                      {fmt.pct(matPct)}
                    </td>
                    <td>
                      <span style={{
                        display: "inline-flex", padding: "2px 9px", borderRadius: 999,
                        fontSize: 11.5, fontWeight: 600,
                        ...(m.grossMarginPct >= 40
                          ? { color: "#7BE3B8", background: "rgba(52,211,153,.12)", border: "1px solid rgba(52,211,153,.25)" }
                          : m.grossMarginPct >= 36
                          ? { color: "#F8CE78", background: "rgba(245,184,75,.12)", border: "1px solid rgba(245,184,75,.28)" }
                          : { color: "#F7A199", background: "rgba(242,115,107,.12)", border: "1px solid rgba(242,115,107,.28)" }),
                      }}>
                        {fmt.pct(m.grossMarginPct)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Findings */}
      <div className="card-h" style={{ marginBottom: 0 }}>
        <h3 style={{ font: "600 15px var(--font-display, sans-serif)", color: "var(--fg)" }}>Findings</h3>
        <span className="muted" style={{ fontSize: 12 }}>Ranked by estimated annual impact</span>
      </div>

      {[...FINDINGS].sort((a, b) => b.annual - a.annual).map((f) => {
        const meta = kindMeta[f.kind];
        return (
          <section key={f.title} className="vcard" style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  className={meta.cls}
                  style={{ display: "inline-flex", padding: "2px 9px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, flexShrink: 0 }}
                >
                  {meta.label}
                </span>
                <h3 style={{ font: "600 15px var(--font-display, sans-serif)", color: "var(--fg)", margin: 0 }}>{f.title}</h3>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <b style={{ display: "block", font: "600 17px var(--font-display, sans-serif)", color: "var(--fg)", fontVariantNumeric: "tabular-nums" }}>
                  {f.annual > 0 ? fmt.k(f.annual) + "/yr" : "—"}
                </b>
                <span style={{ fontSize: 11, color: "var(--fg3)" }}>{f.area} · {f.conf} confidence</span>
              </div>
            </div>
            <p style={{ fontSize: 13.5, color: "var(--fg2)", margin: "0 0 10px", lineHeight: 1.6 }}>{f.what}</p>
            <div style={{ background: "rgba(91,157,255,0.06)", border: "1px solid rgba(91,157,255,0.15)", borderRadius: 10, padding: "10px 14px" }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--acc)", textTransform: "uppercase", letterSpacing: ".07em", fontFamily: "var(--font-mono)" }}>
                Recommended action
              </span>
              <p style={{ fontSize: 13, color: "var(--fg2)", margin: "4px 0 0", lineHeight: 1.55 }}>{f.action}</p>
            </div>
          </section>
        );
      })}

    </div>
  );
}
