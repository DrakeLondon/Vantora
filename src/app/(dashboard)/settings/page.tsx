export default function SettingsPage() {
  return (
    <div className="stack">
      <section className="vcard" style={{ padding: 24 }}>
        <h2 style={{ font: "600 16px var(--font-display, sans-serif)", color: "var(--fg)", margin: "0 0 16px" }}>
          Company
        </h2>
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
          {[
            { label: "Company name", value: "Apex Mechanical" },
            { label: "Industry", value: "HVAC & Plumbing" },
            { label: "Fiscal year start", value: "December" },
            { label: "Currency", value: "USD" },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "var(--fg2)" }}>{label}</label>
              <input
                readOnly
                defaultValue={value}
                style={{ width: "100%" }}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="vcard" style={{ padding: 24 }}>
        <h2 style={{ font: "600 16px var(--font-display, sans-serif)", color: "var(--fg)", margin: "0 0 4px" }}>
          Data sources
        </h2>
        <p className="muted" style={{ fontSize: 13, marginBottom: 16 }}>
          Connect your financial data sources to get real-time insights.
        </p>
        {[
          { name: "QuickBooks", status: "Not connected", color: "#2CA01C" },
          { name: "Plaid (bank accounts)", status: "Not connected", color: "#00B4DB" },
          { name: "Stripe", status: "Not connected", color: "#635BFF" },
          { name: "ServiceTitan", status: "Not connected", color: "#F5B84B" },
        ].map(({ name, status, color }) => (
          <div
            key={name}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "11px 0", borderBottom: "1px solid var(--line)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 34, height: 34, borderRadius: 9, background: "rgba(148,170,210,0.09)",
                  display: "grid", placeItems: "center", flexShrink: 0,
                }}
              >
                <span
                  style={{
                    width: 10, height: 10, borderRadius: "50%",
                    background: color, display: "block",
                  }}
                />
              </div>
              <div>
                <b style={{ display: "block", fontSize: 13, color: "var(--fg)" }}>{name}</b>
                <span style={{ fontSize: 12, color: "var(--fg3)" }}>{status}</span>
              </div>
            </div>
            <button className="btn sm">Connect</button>
          </div>
        ))}
      </section>
    </div>
  );
}
