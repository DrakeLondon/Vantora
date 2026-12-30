"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlaidLinkButton } from "@/components/PlaidLinkButton";

const INDUSTRIES = [
  // Trades & field services
  "HVAC", "Plumbing", "Electrical", "Roofing", "Landscaping",
  "Pest Control", "Cleaning", "General Contractor",
  // Professional services
  "Consulting", "Marketing Agency", "Accounting / Bookkeeping", "Legal",
  "IT / Managed Services", "Real Estate",
  // Retail & product
  "Retail", "E-commerce", "Wholesale / Distribution",
  // Food & hospitality
  "Restaurant / Food Service", "Catering",
  // Health & wellness
  "Healthcare / Medical", "Fitness / Wellness", "Salon / Spa",
  // Other
  "Construction", "Manufacturing", "Transportation / Logistics", "Other",
];

function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan") as "starter" | "professional" | null;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [saving, setSaving] = useState(false);
  const [bankConnected, setBankConnected] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  async function goToDashboard() {
    if (plan) {
      setCheckingOut(true);
      try {
        const res = await fetch("/api/stripe/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });
        const { url } = await res.json();
        if (url) { window.location.href = url; return; }
      } catch {
        // fall through to dashboard
      }
      setCheckingOut(false);
    }
    router.push("/dashboard");
  }

  async function saveCompanyInfo() {
    if (!companyName.trim()) return;
    setSaving(true);
    await fetch("/api/company/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: companyName.trim(), industry }),
    });
    setSaving(false);
    setStep(2);
  }

  function handleBankSuccess(institutionName: string) {
    setBankConnected(institutionName);
    setStep(3);
  }

  return (
    <div style={{
      minHeight: "calc(100vh - 60px)", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24,
    }}>
      <div style={{ width: "100%", maxWidth: 520 }}>

        {/* Progress */}
        <div style={{ display: "flex", gap: 6, marginBottom: 36 }}>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              style={{
                flex: 1, height: 4, borderRadius: 999,
                background: n <= step ? "var(--acc)" : "rgba(148,170,210,0.15)",
                transition: "background 0.3s",
              }}
            />
          ))}
        </div>

        {/* Step 1: Company info */}
        {step === 1 && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ font: "700 26px var(--font-display, sans-serif)", color: "var(--fg)", margin: "0 0 8px", letterSpacing: "-.01em" }}>
                Tell us about your business
              </h1>
              <p style={{ fontSize: 15, color: "var(--fg2)", margin: 0, lineHeight: 1.6 }}>
                This helps Vantora tailor insights to your industry.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--fg2)", marginBottom: 6 }}>
                  Company name
                </label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveCompanyInfo()}
                  placeholder="Apex Mechanical LLC"
                  style={{ width: "100%", height: 44 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--fg2)", marginBottom: 6 }}>
                  Industry
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {INDUSTRIES.map((ind) => (
                    <button
                      key={ind}
                      onClick={() => setIndustry(ind)}
                      style={{
                        padding: "7px 14px", borderRadius: 8, fontSize: 13.5, cursor: "pointer",
                        fontFamily: "inherit", fontWeight: 500,
                        border: industry === ind ? "1px solid rgba(91,157,255,0.5)" : "1px solid var(--line2)",
                        background: industry === ind ? "rgba(91,157,255,0.12)" : "rgba(148,170,210,0.05)",
                        color: industry === ind ? "var(--fg)" : "var(--fg2)",
                        transition: "all 0.15s",
                      }}
                    >
                      {ind}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={saveCompanyInfo}
                disabled={!companyName.trim() || saving}
                style={{
                  marginTop: 8, height: 46, borderRadius: 11, fontSize: 15, fontWeight: 600,
                  cursor: !companyName.trim() || saving ? "not-allowed" : "pointer",
                  opacity: !companyName.trim() ? 0.5 : 1,
                  background: "linear-gradient(180deg,#5FA2FF,#3E82E8)",
                  color: "#06122b", border: "1px solid rgba(120,175,255,0.55)",
                  boxShadow: "0 0 0 1px rgba(91,157,255,0.25), 0 8px 26px -8px rgba(91,157,255,0.6)",
                  fontFamily: "inherit",
                }}
              >
                {saving ? "Saving…" : "Continue →"}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Connect bank */}
        {step === 2 && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ font: "700 26px var(--font-display, sans-serif)", color: "var(--fg)", margin: "0 0 8px", letterSpacing: "-.01em" }}>
                Connect your bank account
              </h1>
              <p style={{ fontSize: 15, color: "var(--fg2)", margin: "0 0 16px", lineHeight: 1.6 }}>
                Vantora reads your transactions to build your financial dashboard. It takes about 2 minutes.
              </p>
            </div>

            {/* Trust points */}
            <div style={{ padding: "16px 18px", borderRadius: 12, border: "1px solid rgba(91,157,255,0.2)", background: "rgba(91,157,255,0.04)", marginBottom: 24 }}>
              {[
                "Read-only access — Vantora can never move money",
                "Secured by Plaid, trusted by millions of apps",
                "Bank credentials are never stored with us",
                "Disconnect at any time",
              ].map((pt) => (
                <div key={pt} style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--good)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span style={{ fontSize: 13.5, color: "var(--fg2)" }}>{pt}</span>
                </div>
              ))}
            </div>

            <PlaidLinkButton
              label="Connect bank account"
              onSuccess={handleBankSuccess}
              style={{ width: "100%", justifyContent: "center", height: 46 }}
            />

            <button
              onClick={goToDashboard}
              style={{
                marginTop: 12, width: "100%", height: 42, borderRadius: 11, fontSize: 14,
                fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
                background: "none", border: "1px solid var(--line)", color: "var(--fg2)",
              }}
            >
              {plan ? "Skip bank — go to checkout" : "Skip for now — explore demo data"}
            </button>
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <div style={{ textAlign: "center" }}>
            <div style={{
              width: 64, height: 64, borderRadius: "50%", margin: "0 auto 24px",
              background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.3)",
              display: "grid", placeItems: "center",
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h1 style={{ font: "700 26px var(--font-display, sans-serif)", color: "var(--fg)", margin: "0 0 10px" }}>
              {bankConnected} connected!
            </h1>
            <p style={{ fontSize: 15, color: "var(--fg2)", margin: "0 0 32px", lineHeight: 1.6 }}>
              We&apos;re syncing your transactions now. Your dashboard will be ready in a moment.
            </p>
            <button
              onClick={goToDashboard}
              disabled={checkingOut}
              style={{
                height: 46, padding: "0 32px", borderRadius: 11, fontSize: 15, fontWeight: 600,
                cursor: checkingOut ? "wait" : "pointer", fontFamily: "inherit",
                background: "linear-gradient(180deg,#5FA2FF,#3E82E8)",
                color: "#06122b", border: "1px solid rgba(120,175,255,0.55)",
                boxShadow: "0 0 0 1px rgba(91,157,255,0.25), 0 8px 26px -8px rgba(91,157,255,0.6)",
                opacity: checkingOut ? 0.7 : 1,
              }}
            >
              {checkingOut ? "Redirecting to checkout…" : plan ? "Start subscription →" : "Go to my dashboard →"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingFlow />
    </Suspense>
  );
}
