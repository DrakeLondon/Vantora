"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { PlaidLinkButton } from "@/components/PlaidLinkButton";

export default function IntegrationsPage() {
  const { isSignedIn } = useAuth();
  const [plaidConnected, setPlaidConnected] = useState(false);
  const [plaidBank, setPlaidBank] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  async function handlePlaidSuccess(institutionName: string) {
    setPlaidBank(institutionName);
    setPlaidConnected(true);
    setSyncing(true);
    try {
      await fetch("/api/plaid/sync", { method: "POST" });
    } finally {
      setSyncing(false);
    }
  }

  async function triggerSync() {
    setSyncing(true);
    try {
      await fetch("/api/plaid/sync", { method: "POST" });
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="stack">

      {!isSignedIn && (
        <div style={{ padding: "14px 18px", borderRadius: 12, background: "rgba(245,184,75,0.08)", border: "1px solid rgba(245,184,75,0.25)", fontSize: 13.5, color: "var(--fg2)" }}>
          <strong style={{ color: "var(--warn)" }}>Sign in required</strong> — Create a free account to connect your real financial data.
          {" "}<a href="/sign-up" style={{ color: "var(--acc)", textDecoration: "underline" }}>Sign up free →</a>
        </div>
      )}

      {/* Plaid */}
      <section className="vcard" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 11, background: "rgba(0,180,219,0.12)", display: "grid", placeItems: "center", border: "1px solid rgba(0,180,219,0.2)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00B4DB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </div>
            <div>
              <b style={{ display: "block", fontSize: 15, color: "var(--fg)" }}>Plaid — Bank accounts</b>
              <span style={{ fontSize: 12.5, color: "var(--fg3)" }}>Read-only access to your bank transactions</span>
            </div>
          </div>
          {plaidConnected && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: "rgba(52,211,153,0.1)", color: "#34D399", border: "1px solid rgba(52,211,153,0.25)" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34D399" }} />
              Connected{plaidBank ? ` · ${plaidBank}` : ""}
            </span>
          )}
        </div>

        <p style={{ fontSize: 13.5, color: "var(--fg2)", lineHeight: 1.65, marginBottom: 18 }}>
          Connect your business bank account to automatically pull in revenue, expenses, and cash flow. Powered by Plaid — the same technology used by Venmo and Robinhood. <strong style={{ color: "var(--fg)" }}>Read-only. We can never move money.</strong>
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          {plaidConnected ? (
            <>
              <button
                onClick={triggerSync}
                disabled={syncing}
                className="btn"
                style={{ opacity: syncing ? 0.6 : 1 }}
              >
                {syncing ? "Syncing…" : "Sync now"}
              </button>
              <PlaidLinkButton label="Add another bank" onSuccess={handlePlaidSuccess} />
            </>
          ) : (
            <PlaidLinkButton
              label={isSignedIn ? "Connect bank account" : "Sign in to connect"}
              onSuccess={handlePlaidSuccess}
            />
          )}
        </div>

        {syncing && (
          <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--fg3)" }}>
            Fetching your transactions — this may take a moment…
          </p>
        )}
        {plaidConnected && !syncing && (
          <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--good)" }}>
            Transactions synced. Your dashboard now shows real data.
          </p>
        )}
      </section>

      {/* QuickBooks */}
      <section className="vcard" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 11, background: "rgba(44,160,28,0.12)", display: "grid", placeItems: "center", flexShrink: 0, border: "1px solid rgba(44,160,28,0.2)" }}>
            <span style={{ fontWeight: 800, fontSize: 11, color: "#2CA01C" }}>QB</span>
          </div>
          <div>
            <b style={{ display: "block", fontSize: 15, color: "var(--fg)" }}>QuickBooks Online</b>
            <span style={{ fontSize: 12.5, color: "var(--fg3)" }}>P&L, service line costing, customer data</span>
          </div>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--fg2)", lineHeight: 1.65, marginBottom: 18 }}>
          Connecting QuickBooks unlocks service line profitability, customer segment analysis, and job costing — the full picture your bank alone can&apos;t provide.
        </p>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 13px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(245,184,75,0.08)", color: "var(--warn)", border: "1px solid rgba(245,184,75,0.2)" }}>
          Coming soon
        </span>
      </section>

      {/* Stripe */}
      <section className="vcard" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 11, background: "rgba(99,91,255,0.12)", display: "grid", placeItems: "center", flexShrink: 0, border: "1px solid rgba(99,91,255,0.2)" }}>
            <span style={{ fontWeight: 800, fontSize: 14, color: "#635BFF" }}>S</span>
          </div>
          <div>
            <b style={{ display: "block", fontSize: 15, color: "var(--fg)" }}>Stripe</b>
            <span style={{ fontSize: 12.5, color: "var(--fg3)" }}>Payment processing & invoice revenue</span>
          </div>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--fg2)", lineHeight: 1.65, marginBottom: 18 }}>
          Sync Stripe payments to see revenue broken down by payment type and reconcile with bank deposits automatically.
        </p>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 13px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(245,184,75,0.08)", color: "var(--warn)", border: "1px solid rgba(245,184,75,0.2)" }}>
          Coming soon
        </span>
      </section>

      {/* ServiceTitan */}
      <section className="vcard" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 11, background: "rgba(245,184,75,0.1)", display: "grid", placeItems: "center", flexShrink: 0, border: "1px solid rgba(245,184,75,0.2)" }}>
            <span style={{ fontWeight: 800, fontSize: 11, color: "#F5B84B" }}>ST</span>
          </div>
          <div>
            <b style={{ display: "block", fontSize: 15, color: "var(--fg)" }}>ServiceTitan</b>
            <span style={{ fontSize: 12.5, color: "var(--fg3)" }}>Job data, dispatch, technician performance</span>
          </div>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--fg2)", lineHeight: 1.65, marginBottom: 18 }}>
          Pull job revenue, technician productivity, and service call data directly from ServiceTitan for the most complete financial picture.
        </p>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 13px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(245,184,75,0.08)", color: "var(--warn)", border: "1px solid rgba(245,184,75,0.2)" }}>
          Coming soon
        </span>
      </section>

    </div>
  );
}
