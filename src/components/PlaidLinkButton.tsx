"use client";

import { useCallback, useState } from "react";
import { usePlaidLink } from "react-plaid-link";

interface Props {
  onSuccess?: (institutionName: string) => void;
  label?: string;
  style?: React.CSSProperties;
  className?: string;
}

export function PlaidLinkButton({ onSuccess, label = "Connect bank account", style, className }: Props) {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchToken = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/plaid/create-link-token", { method: "POST" });
      const data = await res.json();
      if (data.link_token) {
        setLinkToken(data.link_token);
      } else {
        setError("Failed to initialize bank connection.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const { open, ready } = usePlaidLink({
    token: linkToken ?? "",
    onSuccess: async (publicToken, metadata) => {
      setLoading(true);
      try {
        const res = await fetch("/api/plaid/exchange-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            public_token: publicToken,
            institution_name: metadata.institution?.name,
            institution_id: metadata.institution?.institution_id,
          }),
        });
        if (res.status === 307 || res.status === 401) {
          setError("Please sign in before connecting your bank.");
          return;
        }
        const text = await res.text();
        let data: { error?: string } = {};
        try { data = JSON.parse(text); } catch { /* non-JSON response */ }
        if (!res.ok) {
          setError(data.error ?? `Error ${res.status} — please try again.`);
        } else {
          onSuccess?.(metadata.institution?.name ?? "Bank");
        }
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
        setLinkToken(null);
      }
    },
    onExit: () => {
      setLinkToken(null);
    },
  });

  // Once we have a token, open the Plaid Link modal
  if (linkToken && ready) {
    open();
  }

  return (
    <div>
      <button
        onClick={fetchToken}
        disabled={loading}
        className={className}
        style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          padding: "10px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.6 : 1,
          background: "linear-gradient(180deg,#5FA2FF,#3E82E8)",
          color: "#06122b",
          border: "1px solid rgba(120,175,255,0.55)",
          boxShadow: "0 0 0 1px rgba(91,157,255,0.25), 0 8px 26px -8px rgba(91,157,255,0.7)",
          fontFamily: "inherit",
          ...style,
        }}
      >
        {loading ? (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{ animation: "spin 1s linear infinite" }}>
              <path d="M21 12a9 9 0 11-6.219-8.56" />
            </svg>
            Connecting…
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
            {label}
          </>
        )}
      </button>
      {error && (
        <p style={{ marginTop: 8, fontSize: 12.5, color: "var(--bad)" }}>{error}</p>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
