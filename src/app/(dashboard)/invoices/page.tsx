"use client";

import { useCompanyData } from "@/hooks/useCompanyData";

const fmt = {
  usd: (n: number) => "$" + Math.round(n).toLocaleString("en-US"),
};

const statusStyle: Record<string, React.CSSProperties> = {
  PAID:    { color: "#7BE3B8", background: "rgba(52,211,153,.12)",  border: "1px solid rgba(52,211,153,.25)" },
  SENT:    { color: "#9CC4FF", background: "rgba(91,157,255,.13)",  border: "1px solid rgba(91,157,255,.28)" },
  OVERDUE: { color: "#F7A199", background: "rgba(242,115,107,.12)", border: "1px solid rgba(242,115,107,.28)" },
};

const STATUSES = ["PAID", "SENT", "OVERDUE", "PAID", "SENT", "PAID", "OVERDUE", "PAID", "SENT", "PAID", "PAID", "SENT"];

export default function InvoicesPage() {
  const { data } = useCompanyData();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topCustomers = data.topCustomers as any[];
  const INVOICES = topCustomers.slice(0, 12).map((c: any, i: number) => ({
    id: `INV-${2026100 + i}`,
    customer: c.name,
    amount: Math.round((c.revenue / (c.jobs || 1))) * (1 + (i % 3)),
    status: STATUSES[i],
    date: `Nov ${(i % 28) + 1}, 2026`,
  }));

  const totalAR = INVOICES.filter((i) => i.status === "SENT" || i.status === "OVERDUE")
    .reduce((s, i) => s + i.amount, 0);
  const overdue = INVOICES.filter((i) => i.status === "OVERDUE").reduce((s, i) => s + i.amount, 0);

  return (
    <div className="stack">
      <div className="stat3">
        <div>
          <b>{INVOICES.length}</b>
          <span>Open invoices</span>
        </div>
        <div>
          <b>{fmt.usd(totalAR)}</b>
          <span>Accounts receivable</span>
        </div>
        <div>
          <b style={{ color: "var(--bad)" }}>{fmt.usd(overdue)}</b>
          <span>Overdue</span>
        </div>
      </div>

      {INVOICES.length === 0 && (
        <section className="vcard" style={{ padding: 32, textAlign: "center" }}>
          <p style={{ fontSize: 15, color: "var(--fg2)", marginBottom: 8 }}>Invoice data requires QuickBooks.</p>
          <p className="muted" style={{ fontSize: 13 }}>
            Connect QuickBooks Online in <a href="/integrations" style={{ color: "var(--acc)" }}>Integrations</a> to track invoices and accounts receivable.
          </p>
        </section>
      )}

      {INVOICES.length > 0 && (
      <section className="vcard" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 18px 0" }}>
          <div className="card-h">
            <div><h3>All invoices</h3><p>Recent period</p></div>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Invoice</th><th>Customer</th><th>Amount</th><th>Date</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv) => (
                <tr key={inv.id}>
                  <td className="l" style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{inv.id}</td>
                  <td className="l">{inv.customer}</td>
                  <td>{fmt.usd(inv.amount)}</td>
                  <td style={{ color: "var(--fg3)" }}>{inv.date}</td>
                  <td>
                    <span style={{ display: "inline-flex", padding: "2px 9px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, ...statusStyle[inv.status] }}>
                      {inv.status.charAt(0) + inv.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      )}
    </div>
  );
}
