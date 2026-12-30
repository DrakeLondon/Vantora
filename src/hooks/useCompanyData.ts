/**
 * Client-side hook that returns the company's financial data.
 * Returns demo data instantly, then swaps to real data if the user
 * is signed in and has connected their bank.
 *
 * Also fires a background sync once per browser session so the
 * dashboard always reflects recent transactions without manual action.
 */

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import type { CompanyFinancials } from "@/lib/finance/aggregate";
import apexData from "@/lib/demo/apex-mechanical-data.json";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DEMO_DATA = apexData as any as CompanyFinancials;

const SESSION_SYNC_KEY = "vantora_synced_at";
const SYNC_COOLDOWN_MS = 15 * 60 * 1000; // don't re-sync within 15 minutes

function shouldSync(): boolean {
  try {
    const last = sessionStorage.getItem(SESSION_SYNC_KEY);
    if (!last) return true;
    return Date.now() - parseInt(last, 10) > SYNC_COOLDOWN_MS;
  } catch {
    return true; // sessionStorage blocked (private mode edge case)
  }
}

function markSynced() {
  try {
    sessionStorage.setItem(SESSION_SYNC_KEY, String(Date.now()));
  } catch { /* ignore */ }
}

export function useCompanyData() {
  const { isSignedIn, isLoaded } = useAuth();
  const [data, setData] = useState<CompanyFinancials>(DEMO_DATA);
  const [source, setSource] = useState<"demo" | "real">("demo");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setData(DEMO_DATA);
      setSource("demo");
      return;
    }

    // Load real financial data
    setLoading(true);
    fetch("/api/finance/real-data")
      .then((r) => r.json())
      .then((d: CompanyFinancials) => {
        setData(d);
        setSource(d.source);
      })
      .catch(() => { /* keep demo data on network error */ })
      .finally(() => setLoading(false));

    // Fire background sync once per session so data stays fresh
    if (shouldSync()) {
      markSynced();
      fetch("/api/plaid/sync", { method: "POST" }).catch(() => { /* silent */ });
    }
  }, [isLoaded, isSignedIn]);

  return { data, source, loading };
}
