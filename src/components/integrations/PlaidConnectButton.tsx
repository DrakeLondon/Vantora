"use client";

import { useCallback, useState } from "react";
import { usePlaidLink } from "react-plaid-link";

function PlaidLinkInner({ linkToken }: { linkToken: string }) {
  const [connected, setConnected] = useState(false);

  const onSuccess = useCallback(
    async (publicToken: string | null) => {
      if (!publicToken) return;
      await fetch("/api/plaid/exchange-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_token: publicToken }),
      });
      setConnected(true);
    },
    []
  );

  const { open, ready } = usePlaidLink({ token: linkToken, onSuccess });

  if (connected) {
    return (
      <div className="w-full bg-emerald-500/20 text-emerald-400 text-sm py-2 rounded-lg text-center">
        Connected
      </div>
    );
  }

  return (
    <button
      onClick={() => open()}
      disabled={!ready}
      className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm py-2 rounded-lg transition-colors"
    >
      Connect Bank
    </button>
  );
}

export function PlaidConnectButton() {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function initPlaid() {
    setLoading(true);
    const res = await fetch("/api/plaid/create-link-token", { method: "POST" });
    const data = await res.json();
    setLinkToken(data.link_token);
    setLoading(false);
  }

  if (linkToken) {
    return <PlaidLinkInner linkToken={linkToken} />;
  }

  return (
    <button
      onClick={initPlaid}
      disabled={loading}
      className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm py-2 rounded-lg transition-colors"
    >
      {loading ? "Loading..." : "Connect Bank"}
    </button>
  );
}
