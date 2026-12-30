"use client";

import { useCompanyData } from "@/hooks/useCompanyData";

const SVC_COLORS: Record<string, string> = {
  ac: "#5B9DFF", maint: "#2DD4BF", emerg: "#F2736B", plumb: "#F5B84B", drain: "#B08CFF",
};
const SVC_NAMES: Record<string, string> = {
  ac: "Air conditioning installation", maint: "HVAC maintenance",
  emerg: "Emergency repairs", plumb: "Plumbing installations", drain: "Drain cleaning",
};

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
  k: (n: number) => {
    const a = Math.abs(n);
    return a >= 1e6 ? "$" + (a / 1e6).toFixed(2) + "M"
         : a >= 1e3 ? "$" + (a / 1e3).toFixed(1) + "k"
         : "$" + Math.round(a);
  },
  pct: (n: number) => n.toFixed(1) + "%",
};

export default function ServicesPage() {
  const { data } = useCompanyData();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const services = [...(data.byService as any[])].sort((a: any, b: any) => b.grossMarginPct - a.grossMarginPct);

  return (
    <div className="stack">
      <div className="stat3">
        <div>
          <b>{services.length || "—"}</b>
          <span>Service lines</span>
        </div>
        <div>
          <b>{fmt.pct(data.fullYear.grossMarginPct)}</b>
          <span>Blended gross margin</span>
        </div>
        <div>
          <b>{data.fullYear.totalJobs > 0 ? data.fullYear.totalJobs.toLocaleString() : "—"}</b>
          <span>Total jobs this year</span>
        </div>
      </div>

      {services.length === 0 && (
        <section className="vcard" style={{ padding: 32, textAlign: "center" }}>
          <p style={{ fontSize: 15, color: "var(--fg2)", marginBottom: 8 }}>
            Service line breakdown requires QuickBooks.
          </p>
          <p className="muted" style={{ fontSize: 13 }}>
            Connect QuickBooks Online in <a href="/integrations" style={{ color: "var(--acc)" }}>Integrations</a> to see margin by service, job costing, and technician performance.
          </p>
        </section>
      )}

      <div className="grid c2">
        {services.map((svc: any) => (
          <section key={svc.id} className="vcard" style={{ padding: 18 }}>
            <div className="card-h">
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <i
                  style={{
                    display: "inline-block", width: 10, height: 10, borderRadius: 3,
                    background: SVC_COLORS[svc.id] ?? "#5B9DFF",
                  }}
                />
                <div>
                  <h3>{SVC_NAMES[svc.id] ?? svc.name ?? svc.id}</h3>
                  <p>{svc.jobs?.toLocaleString?.() ?? 0} jobs · {svc.revSharePct?.toFixed?.(1) ?? 0}% of revenue</p>
                </div>
              </div>
            </div>

            <div className="stat3" style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}>
              <div>
                <b style={{ fontSize: 16, wordBreak: "keep-all" }}>{fmt.k(svc.revenue)}</b>
                <span>Revenue</span>
              </div>
              <div>
                <b style={{ fontSize: 16 }}>{fmt.pct(svc.grossMarginPct)}</b>
                <span>Gross margin</span>
              </div>
              <div>
                <b style={{ fontSize: 16, wordBreak: "keep-all" }}>{fmt.k(svc.avgTicket)}</b>
                <span>Avg ticket</span>
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              {[
                { label: "Labor", val: svc.laborCost, pct: (svc.laborCost / svc.revenue) * 100 },
                { label: "Materials", val: svc.materialCost, pct: (svc.materialCost / svc.revenue) * 100 },
                { label: "Vehicle", val: svc.vehicleCost, pct: (svc.vehicleCost / svc.revenue) * 100 },
              ].map((item) => (
                <div key={item.label} style={{ marginBottom: 8 }}>
                  <div className="spread" style={{ marginBottom: 4 }}>
                    <span className="sub" style={{ fontSize: 12 }}>{item.label}</span>
                    <span style={{ fontSize: 12, color: "var(--fg2)", fontVariantNumeric: "tabular-nums" }}>
                      {fmt.k(item.val)} <span className="muted">({fmt.pct(item.pct)})</span>
                    </span>
                  </div>
                  <div className="prog">
                    <i style={{ width: `${item.pct.toFixed(1)}%`, background: SVC_COLORS[svc.id] ?? "#5B9DFF" }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
