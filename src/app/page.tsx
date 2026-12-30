"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/* ─── Data ───────────────────────────────────────────────────────────────── */

const FEATURES = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
      </svg>
    ),
    title: "30/60/90-Day Forecasting",
    desc: "Linear trend projections from your real data so you always know what's coming. No guesswork — just math applied to your actuals.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
    title: "AI Financial Assistant",
    desc: "Ask anything in plain English. \"Which service line is losing margin?\" \"What was our best month?\" Get a real answer in seconds.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    title: "Profit Leak Detection",
    desc: "Automatically surface margin compression, rising costs, and underperforming product or service lines — before they hurt the business.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 20V10M12 20V4M6 20v-6" />
      </svg>
    ),
    title: "Product & Service Profitability",
    desc: "Break down gross margin, labor %, and materials cost by every product or service you offer. Know exactly what's worth selling.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
    title: "Live Bank Connection",
    desc: "Connects via Plaid — the same read-only, bank-grade technology used by Venmo and Robinhood. We never move money.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    title: "Automated Reports",
    desc: "P&L, cash flow, and service profitability on demand. Send them to your accountant in one click — no manual exports.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Connect your accounts",
    desc: "Link your bank, QuickBooks, and Stripe in under 2 minutes. Plaid handles the connection — your credentials are never stored with us.",
  },
  {
    num: "02",
    title: "Vantora analyzes your data",
    desc: "Our AI automatically processes your transactions, categorizes costs by service line, and builds your financial model from day one.",
  },
  {
    num: "03",
    title: "Get insights that drive decisions",
    desc: "See exactly where your profit is leaking, which services to push, and what your cash position will look like in 90 days.",
  },
];

const TESTIMONIALS = [
  {
    quote: "I used to spend half a Sunday pulling numbers together for Monday's meeting. Vantora just shows me everything the moment I open it. It paid for itself the first week when it caught that our emergency repair margin had dropped 8 points.",
    name: "Marcus T.",
    role: "Owner, field service company · Dallas, TX",
    initials: "MT",
    color: "#5B9DFF",
  },
  {
    quote: "My accountant charges $300/hr. Vantora answers the same questions in 10 seconds. The AI chat is genuinely useful — not some chatbot gimmick. I asked it why our Q3 margins were down and it told me exactly which product lines to look at.",
    name: "Carla R.",
    role: "Owner, specialty retail · Phoenix, AZ",
    initials: "CR",
    color: "#2DD4BF",
  },
  {
    quote: "We run 3 locations and I had no idea which one was actually profitable. Within an hour of connecting Vantora I had my answer. One location was bleeding $4k/month on overhead we didn't even realize we had.",
    name: "Derek F.",
    role: "Owner, multi-location services business · Atlanta, GA",
    initials: "DF",
    color: "#B08CFF",
  },
];

const PLANS = [
  {
    id: "starter" as const,
    name: "Starter",
    price: 99,
    desc: "For owner-operators who want visibility without the spreadsheet chaos.",
    features: [
      "1 bank account connection",
      "Cash flow dashboard",
      "AI financial assistant",
      "Monthly P&L report",
      "30-day forecasting",
      "Email support",
    ],
    cta: "Start free trial",
    accent: false,
  },
  {
    id: "professional" as const,
    name: "Professional",
    price: 299,
    desc: "For growing service businesses that need deeper insight and forecasting.",
    features: [
      "Unlimited bank connections",
      "30/60/90-day forecasting",
      "AI profit leak detection",
      "Service line profitability",
      "QuickBooks & Stripe sync",
      "Customer segment analysis",
      "Priority support",
    ],
    cta: "Start free trial",
    accent: true,
    badge: "Most popular",
  },
  {
    id: "enterprise" as const,
    name: "Enterprise",
    price: null,
    desc: "Multi-location, custom integrations, and a dedicated onboarding specialist.",
    features: [
      "Everything in Professional",
      "Multi-location dashboards",
      "Custom data integrations",
      "Dedicated account manager",
      "SSO & advanced permissions",
      "SLA guarantee",
    ],
    cta: "Talk to us",
    accent: false,
  },
];

const FAQS = [
  {
    q: "How is Vantora different from QuickBooks?",
    a: "QuickBooks is an accounting tool — it records what happened. Vantora is a financial intelligence layer that shows you what it means and what's coming. We sync with QuickBooks; we don't replace it. Think of it as the CFO layer on top of your accounting software.",
  },
  {
    q: "Is it safe to connect my bank account?",
    a: "Yes. We use Plaid — the same technology used by Venmo, Robinhood, and thousands of financial apps. The connection is read-only, which means Vantora can see your balances and transactions, but can never move money. Your login credentials are never stored with us.",
  },
  {
    q: "How long does setup take?",
    a: "Most customers are up and running in under 2 minutes. Connect your bank (via Plaid), link QuickBooks if you use it, and your dashboard populates automatically. No manual data entry.",
  },
  {
    q: "What type of businesses does Vantora work best for?",
    a: "Vantora works for any small or mid-size business that wants real financial clarity — service businesses, contractors, retail, e-commerce, agencies, and more. If you have $200k–$10M in annual revenue and want to understand your profitability without hiring a full-time CFO, you're the right fit.",
  },
  {
    q: "Can I try it before paying?",
    a: "Yes — 14-day free trial, no credit card required. You can also click 'Launch demo' on this page to explore a fully interactive demo loaded with realistic fictional data for a small business, right now, with no sign-up.",
  },
  {
    q: "What happens after the trial?",
    a: "You choose a plan and enter payment details. If you decide not to continue, your account is cancelled automatically — no calls, no hassle. We also do not raise prices on existing customers.",
  },
];

const STATS = [
  { value: "2 min", label: "Average setup time" },
  { value: "$47k+", label: "Avg profit recovered annually" },
  { value: "Read-only", label: "Bank access — money never moves" },
  { value: "SOC 2", label: "Security compliance via Plaid" },
];

/* ─── Mini Dashboard Preview (hero visual) ──────────────────────────────── */

function DashboardPreview() {
  const bars = [62, 71, 68, 83, 79, 91, 100, 88, 76, 84, 80, 87];
  const line = [52, 54, 50, 55, 51, 57, 60, 55, 52, 56, 54, 58];
  const maxBar = Math.max(...bars);
  const W = 320, H = 100;
  const barW = 18, gap = 8;

  return (
    <div
      style={{
        background: "linear-gradient(180deg,rgba(255,255,255,0.028),rgba(255,255,255,0)), #101A2E",
        border: "1px solid rgba(148,170,210,0.18)",
        borderRadius: 16,
        padding: 20,
        width: 340,
        boxShadow: "0 24px 64px -16px rgba(0,0,0,0.6), 0 0 0 1px rgba(91,157,255,0.08)",
      }}
    >
      {/* Top KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        {[
          { label: "Revenue", value: "$296k", delta: "+8.4%", good: true },
          { label: "Gross Margin", value: "38.2%", delta: "−1.1%", good: false },
          { label: "Net Profit", value: "$42k", delta: "+3.7%", good: true },
        ].map((k) => (
          <div key={k.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(148,170,210,0.1)", borderRadius: 10, padding: "10px 10px 8px" }}>
            <div style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: ".06em", textTransform: "uppercase", color: "#7383A3", marginBottom: 4 }}>{k.label}</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#E6ECF7", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{k.value}</div>
            <div style={{ fontSize: 10, fontWeight: 600, color: k.good ? "#34D399" : "#F2736B", marginTop: 3 }}>{k.delta}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(148,170,210,0.08)", borderRadius: 10, padding: "12px 10px 8px" }}>
        <div style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: ".06em", textTransform: "uppercase", color: "#7383A3", marginBottom: 10 }}>Revenue vs Costs · 12 months</div>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {/* Grid lines */}
          {[0.25, 0.5, 0.75, 1].map((t) => (
            <line key={t} x1={0} y1={H * t} x2={W} y2={H * t} stroke="rgba(148,170,210,0.07)" strokeWidth={1} />
          ))}
          {/* Revenue bars */}
          {bars.map((v, i) => {
            const bh = (v / maxBar) * (H - 10);
            const x = i * (barW + gap) + 2;
            return <rect key={i} x={x} y={H - bh} width={barW} height={bh} fill="#5B9DFF" opacity={0.75} rx={3} />;
          })}
          {/* Cost line */}
          <polyline
            fill="none"
            stroke="#F5B84B"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={line.map((v, i) => {
              const x = i * (barW + gap) + 2 + barW / 2;
              const y = H - (v / maxBar) * (H - 10);
              return `${x},${y}`;
            }).join(" ")}
          />
        </svg>
        <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
          {[{ color: "#5B9DFF", label: "Revenue" }, { color: "#F5B84B", label: "Costs" }].map((l) => (
            <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: "#7383A3" }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: l.color }} />
              {l.label}
            </div>
          ))}
        </div>
      </div>

      {/* AI insight chip */}
      <div style={{ marginTop: 12, padding: "9px 12px", background: "rgba(91,157,255,0.07)", border: "1px solid rgba(91,157,255,0.18)", borderRadius: 10, display: "flex", gap: 8, alignItems: "flex-start" }}>
        <div style={{ width: 18, height: 18, borderRadius: 5, background: "rgba(91,157,255,0.2)", display: "grid", placeItems: "center", flexShrink: 0, marginTop: 1 }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9CC4FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: "#A9B6CE", lineHeight: 1.5 }}>
          <strong style={{ color: "#E6ECF7" }}>AI insight:</strong> Labor cost rose from 31.2% → 36.8% of revenue since June. Overtime in peak months is the likely cause.
        </p>
      </div>
    </div>
  );
}

/* ─── FAQ Item ───────────────────────────────────────────────────────────── */

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: "1px solid var(--line)" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "18px 0", background: "none", border: "none", cursor: "pointer",
          color: "var(--fg)", fontFamily: "inherit", textAlign: "left", gap: 16,
        }}
      >
        <span style={{ fontWeight: 600, fontSize: 15 }}>{q}</span>
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--fg3)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
          style={{ flexShrink: 0, transform: open ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}
        >
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
      {open && (
        <p style={{ margin: "0 0 18px", fontSize: 14, color: "var(--fg2)", lineHeight: 1.7, maxWidth: 680 }}>{a}</p>
      )}
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const { isSignedIn } = useAuth();
  const pageRef = useRef<HTMLDivElement>(null);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  async function startCheckout(planId: "starter" | "professional") {
    setCheckingOut(planId);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });
      const json = await res.json();
      if (json.url) {
        window.location.href = json.url;
        return;
      }
      // API returned but no URL — Stripe likely not configured yet
      setCheckoutError("Checkout isn't set up yet. Add your Stripe price IDs to .env.local to enable billing.");
    } catch {
      setCheckoutError("Something went wrong. Please try again or contact support.");
    } finally {
      setCheckingOut(null);
    }
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-anim=nav]",    { y: -18, opacity: 0, duration: 0.55, ease: "power2.out" });
      gsap.from("[data-anim=badge]",  { y: 14, opacity: 0, duration: 0.5,  ease: "power3.out", delay: 0.12 });
      gsap.from("[data-anim=title]",  { y: 22, opacity: 0, duration: 0.6,  ease: "power3.out", delay: 0.24 });
      gsap.from("[data-anim=sub]",    { y: 16, opacity: 0, duration: 0.55, ease: "power3.out", delay: 0.36 });
      gsap.from("[data-anim=cta]",    { y: 12, opacity: 0, duration: 0.5,  ease: "power3.out", delay: 0.46 });
      gsap.from("[data-anim=preview]",{ x: 24, opacity: 0, duration: 0.7,  ease: "power3.out", delay: 0.5  });
      gsap.from("[data-anim=stat]",   { y: 18, opacity: 0, duration: 0.45, ease: "power2.out", stagger: 0.07, delay: 0.65 });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} style={{ background: "var(--bg)", minHeight: "100vh", color: "var(--fg)" }}>

      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <nav
        data-anim="nav"
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 40px", height: 64,
          position: "sticky", top: 0, zIndex: 50,
          background: "rgba(10,16,32,0.88)", backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
            <rect width="30" height="30" rx="8" fill="url(#navLg)" />
            <path d="M8 8l7 14 7-14" stroke="#E6ECF7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="navLg" x1="0" y1="0" x2="30" y2="30">
                <stop stopColor="#1E3A8A" /><stop offset="1" stopColor="#1e40af" />
              </linearGradient>
            </defs>
          </svg>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, letterSpacing: ".01em" }}>Vantora</span>
        </div>

        {/* Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 32, fontSize: 14 }}>
          {[["#features", "Features"], ["#how-it-works", "How it works"], ["#pricing", "Pricing"], ["#demo", "Demo"]].map(([href, label]) => (
            <a key={label} href={href} style={{ color: "var(--fg2)", textDecoration: "none", transition: "color 0.15s" }}
              onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--fg)")}
              onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "var(--fg2)")}
            >
              {label}
            </a>
          ))}
        </div>

        {/* Auth CTAs */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {isSignedIn ? (
            <Link href="/dashboard" className="btn-acc" style={{ padding: "7px 20px", borderRadius: 10, fontSize: 13.5, fontWeight: 600, textDecoration: "none" }}>
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link href="/sign-in" style={{ fontSize: 13.5, fontWeight: 500, color: "var(--fg2)", textDecoration: "none", padding: "7px 14px" }}>
                Sign in
              </Link>
              <Link href="/sign-up" className="btn-acc" style={{ padding: "7px 20px", borderRadius: 10, fontSize: 13.5, fontWeight: 600, textDecoration: "none" }}>
                Start free trial
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="landing-hero" style={{ padding: "88px 40px 80px", maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", gap: 56, flexWrap: "wrap" }}>
        {/* Left copy */}
        <div style={{ flex: "1 1 460px", minWidth: 320 }}>
          <div
            data-anim="badge"
            style={{
              display: "inline-flex", alignItems: "center", gap: 7, marginBottom: 24,
              padding: "5px 13px 5px 8px", borderRadius: 999,
              background: "rgba(91,157,255,0.09)", border: "1px solid rgba(91,157,255,0.2)",
              fontSize: 12, fontFamily: "var(--font-mono)", fontWeight: 500,
              letterSpacing: ".06em", textTransform: "uppercase", color: "#9CC4FF",
            }}
          >
            <span style={{ background: "rgba(91,157,255,0.3)", borderRadius: 999, padding: "2px 7px", fontSize: 10.5 }}>New</span>
            AI-powered CFO for service businesses
          </div>

          <h1
            data-anim="title"
            style={{
              fontFamily: "var(--font-display)", fontWeight: 700,
              fontSize: "clamp(36px, 5vw, 60px)", lineHeight: 1.08,
              letterSpacing: "-.025em", margin: "0 0 20px", color: "var(--fg)",
            }}
          >
            Know exactly<br />where your{" "}
            <span style={{ color: "var(--acc)" }}>profit</span>
            <br />is going
          </h1>

          <p data-anim="sub" style={{ fontSize: 17, color: "var(--fg2)", lineHeight: 1.7, maxWidth: 500, margin: "0 0 32px" }}>
            Vantora connects to your accounts and gives you the financial clarity you&apos;ve been missing — forecasts, profit analysis, and an AI you can actually ask questions.
          </p>

          <div data-anim="cta" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Link
              href="/sign-up"
              className="btn-acc"
              style={{ padding: "13px 30px", borderRadius: 12, fontSize: 15, fontWeight: 600, textDecoration: "none" }}
            >
              Start free — 14 days
            </Link>
            <a
              href="#demo"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "13px 24px", borderRadius: 12, fontSize: 15, fontWeight: 600,
                background: "rgba(148,170,210,0.06)", border: "1px solid var(--line2)",
                color: "var(--fg)", textDecoration: "none",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              See live demo
            </a>
          </div>

          <p style={{ fontSize: 12, color: "var(--fg3)", marginTop: 14 }}>
            No credit card · Cancel any time · Setup in 2 minutes
          </p>
        </div>

        {/* Right — dashboard preview */}
        <div data-anim="preview" style={{ flex: "0 0 auto", display: "flex", justifyContent: "center" }}>
          <DashboardPreview />
        </div>
      </section>

      {/* ── Stats bar ───────────────────────────────────────────────────── */}
      <div style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", background: "rgba(255,255,255,0.013)" }}>
        <div className="landing-stats" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", maxWidth: 1000, margin: "0 auto", padding: "0 40px" }}>
          {STATS.map((s, i) => (
            <div
              key={s.label}
              data-anim="stat"
              style={{
                textAlign: "center", padding: "28px 16px",
                borderLeft: i > 0 ? "1px solid var(--line)" : "none",
              }}
            >
              <b style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24, color: "var(--fg)", marginBottom: 4 }}>{s.value}</b>
              <span style={{ fontSize: 12.5, color: "var(--fg3)", lineHeight: 1.4 }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Features ────────────────────────────────────────────────────── */}
      <section id="features" style={{ padding: "88px 40px 72px", maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--acc)", marginBottom: 12 }}>Features</p>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(28px,4vw,40px)", letterSpacing: "-.02em", margin: "0 0 14px" }}>
            Everything a CFO does —<br />in one dashboard
          </h2>
          <p style={{ fontSize: 16, color: "var(--fg2)", maxWidth: 480, margin: "0 auto" }}>
            Without the $200k salary.
          </p>
        </div>

        <div className="landing-features" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 14 }}>
          {FEATURES.map((f) => (
            <div key={f.title} className="vcard" style={{ padding: "24px 22px" }}>
              <div style={{
                width: 42, height: 42, borderRadius: 11, marginBottom: 16,
                background: "rgba(91,157,255,0.1)", display: "grid", placeItems: "center",
                color: "var(--acc)", border: "1px solid rgba(91,157,255,0.15)",
              }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15.5, margin: "0 0 7px", color: "var(--fg)" }}>{f.title}</h3>
              <p style={{ fontSize: 13.5, color: "var(--fg3)", lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────── */}
      <section id="how-it-works" style={{ padding: "72px 40px", borderTop: "1px solid var(--line)", background: "rgba(255,255,255,0.013)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--acc)", marginBottom: 12 }}>How it works</p>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(28px,4vw,38px)", letterSpacing: "-.02em", margin: 0 }}>
              Up and running in minutes
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 24 }}>
            {STEPS.map((step) => (
              <div key={step.num} style={{ position: "relative", textAlign: "center", padding: "0 12px" }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%", margin: "0 auto 20px",
                  background: "rgba(91,157,255,0.08)", border: "1px solid rgba(91,157,255,0.2)",
                  display: "grid", placeItems: "center",
                  fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 15, color: "var(--acc)",
                }}>
                  {step.num}
                </div>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 16, margin: "0 0 10px", color: "var(--fg)" }}>{step.title}</h3>
                <p style={{ fontSize: 13.5, color: "var(--fg3)", lineHeight: 1.65, margin: 0 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────────────────────── */}
      <section style={{ padding: "88px 40px", maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--acc)", marginBottom: 12 }}>What owners are saying</p>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(26px,4vw,36px)", letterSpacing: "-.02em", margin: 0 }}>
            Real results for service businesses
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 16 }}>
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="vcard" style={{ padding: "26px 24px" }}>
              {/* Stars */}
              <div style={{ display: "flex", gap: 3, marginBottom: 16 }}>
                {[1,2,3,4,5].map((s) => (
                  <svg key={s} width="13" height="13" viewBox="0 0 24 24" fill="#F5B84B" stroke="none">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <p style={{ fontSize: 14, color: "var(--fg2)", lineHeight: 1.7, margin: "0 0 20px", fontStyle: "italic" }}>
                &ldquo;{t.quote}&rdquo;
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: `${t.color}20`, border: `1px solid ${t.color}40`,
                  display: "grid", placeItems: "center",
                  fontWeight: 700, fontSize: 12, color: t.color, flexShrink: 0,
                }}>
                  {t.initials}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--fg)" }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: "var(--fg3)" }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Security trust ──────────────────────────────────────────────── */}
      <section style={{ padding: "0 40px 72px", maxWidth: 920, margin: "0 auto" }}>
        <div
          style={{
            border: "1px solid rgba(91,157,255,0.2)", borderRadius: 16, padding: "30px 32px",
            background: "rgba(91,157,255,0.04)",
            display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap",
          }}
        >
          <div style={{ width: 48, height: 48, borderRadius: 13, background: "rgba(91,157,255,0.12)", display: "grid", placeItems: "center", color: "var(--acc)", flexShrink: 0, border: "1px solid rgba(91,157,255,0.2)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 16, margin: "0 0 7px", color: "var(--fg)" }}>
              Your bank connection is read-only and secure
            </h3>
            <p style={{ fontSize: 13.5, color: "var(--fg2)", lineHeight: 1.7, margin: 0 }}>
              We connect via <strong style={{ color: "var(--fg)" }}>Plaid</strong> — the same technology used by Venmo, Robinhood, and thousands of other apps.
              Vantora can <strong style={{ color: "var(--fg)" }}>never move money</strong> — it only reads your balances and transactions.
              Your login credentials are never stored with us. All data is encrypted in transit and at rest.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
            {["Read-only access", "SOC 2 compliant", "256-bit encryption", "No stored credentials"].map((item) => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--fg2)" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--good)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────────────────────── */}
      <section id="pricing" style={{ padding: "80px 40px 88px", borderTop: "1px solid var(--line)", background: "rgba(255,255,255,0.013)" }}>
        <div style={{ textAlign: "center", maxWidth: 560, margin: "0 auto 56px" }}>
          <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--acc)", marginBottom: 12 }}>Pricing</p>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(28px,4vw,40px)", letterSpacing: "-.02em", margin: "0 0 14px" }}>
            Simple, transparent pricing
          </h2>
          <p style={{ fontSize: 16, color: "var(--fg2)", margin: 0 }}>
            Start free for 14 days. No credit card required.
          </p>
        </div>

        <div className="landing-pricing" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 16, maxWidth: 1020, margin: "0 auto" }}>
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              style={{
                borderRadius: 16, padding: "32px 26px",
                border: plan.accent ? "1px solid rgba(91,157,255,0.5)" : "1px solid var(--line)",
                background: plan.accent
                  ? "linear-gradient(180deg,rgba(91,157,255,0.1),rgba(91,157,255,0.03)), var(--panel)"
                  : "linear-gradient(180deg,rgba(255,255,255,0.025),rgba(255,255,255,0)), var(--panel)",
                position: "relative",
              }}
            >
              {plan.badge && (
                <div style={{
                  position: "absolute", top: -13, left: "50%", transform: "translateX(-50%)",
                  background: "var(--acc)", color: "#06122b",
                  padding: "3px 14px", borderRadius: 999, fontSize: 11.5, fontWeight: 700, whiteSpace: "nowrap",
                }}>
                  {plan.badge}
                </div>
              )}

              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 17, margin: "0 0 6px", color: "var(--fg)" }}>{plan.name}</h3>
              <p style={{ fontSize: 13, color: "var(--fg3)", margin: "0 0 18px", lineHeight: 1.5 }}>{plan.desc}</p>

              <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 20 }}>
                {plan.price ? (
                  <>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 44, color: "var(--fg)", lineHeight: 1 }}>${plan.price}</span>
                    <span style={{ fontSize: 14, color: "var(--fg3)" }}>/mo</span>
                  </>
                ) : (
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 32, color: "var(--fg)", lineHeight: 1 }}>Custom</span>
                )}
              </div>

              <ul style={{ listStyle: "none", margin: "0 0 28px", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {plan.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13.5, color: "var(--fg2)" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--good)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              {plan.id === "enterprise" ? (
                <a
                  href="mailto:hello@vantora.ai"
                  style={{
                    display: "flex", justifyContent: "center", padding: "12px 0",
                    borderRadius: 11, fontSize: 14, fontWeight: 600, textDecoration: "none",
                    background: "rgba(148,170,210,0.08)", border: "1px solid var(--line2)", color: "var(--fg)",
                  }}
                >
                  {plan.cta}
                </a>
              ) : isSignedIn ? (
                <button
                  onClick={() => startCheckout(plan.id as "starter" | "professional")}
                  disabled={checkingOut === plan.id}
                  className={plan.accent ? "btn-acc" : ""}
                  style={plan.accent ? {
                    display: "flex", justifyContent: "center", width: "100%", padding: "12px 0",
                    borderRadius: 11, fontSize: 14, fontWeight: 600, cursor: checkingOut ? "wait" : "pointer",
                    fontFamily: "inherit",
                  } : {
                    display: "flex", justifyContent: "center", width: "100%", padding: "12px 0",
                    borderRadius: 11, fontSize: 14, fontWeight: 600, cursor: checkingOut ? "wait" : "pointer",
                    fontFamily: "inherit",
                    background: "rgba(148,170,210,0.08)", border: "1px solid var(--line2)", color: "var(--fg)",
                  }}
                >
                  {checkingOut === plan.id ? "Redirecting…" : plan.cta}
                </button>
              ) : (
                <Link
                  href={`/sign-up?plan=${plan.id}`}
                  className={plan.accent ? "btn-acc" : ""}
                  style={plan.accent ? {
                    display: "flex", justifyContent: "center", padding: "12px 0",
                    borderRadius: 11, fontSize: 14, fontWeight: 600, textDecoration: "none",
                  } : {
                    display: "flex", justifyContent: "center", padding: "12px 0",
                    borderRadius: 11, fontSize: 14, fontWeight: 600, textDecoration: "none",
                    background: "rgba(148,170,210,0.08)", border: "1px solid var(--line2)", color: "var(--fg)",
                  }}
                >
                  {plan.cta}
                </Link>
              )}
            </div>
          ))}
        </div>

        {checkoutError && (
          <div style={{
            maxWidth: 540, margin: "20px auto 0",
            padding: "12px 18px", borderRadius: 10,
            background: "rgba(242,115,107,0.1)", border: "1px solid rgba(242,115,107,0.3)",
            fontSize: 13.5, color: "#F7A199", textAlign: "center",
          }}>
            {checkoutError}
          </div>
        )}
        <p style={{ textAlign: "center", fontSize: 13, color: "var(--fg3)", marginTop: 28 }}>
          All plans include a 14-day free trial · Cancel any time · No price increases for existing customers
        </p>
      </section>

      {/* ── Demo CTA ────────────────────────────────────────────────────── */}
      <section id="demo" style={{ padding: "80px 40px", maxWidth: 820, margin: "0 auto" }}>
        <div
          style={{
            borderRadius: 20, padding: "56px 48px", textAlign: "center",
            border: "1px solid rgba(91,157,255,0.25)",
            background: "linear-gradient(180deg,rgba(91,157,255,0.09),rgba(91,157,255,0.02)), var(--panel)",
            position: "relative", overflow: "hidden",
          }}
        >
          {/* Background glow */}
          <div style={{ position: "absolute", top: "-40%", left: "50%", transform: "translateX(-50%)", width: 500, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(91,157,255,0.12), transparent 70%)", pointerEvents: "none" }} />

          <div style={{
            width: 60, height: 60, borderRadius: 16, margin: "0 auto 20px",
            background: "rgba(91,157,255,0.15)", display: "grid", placeItems: "center", color: "var(--acc)",
            border: "1px solid rgba(91,157,255,0.25)", position: "relative",
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>

          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(26px,4vw,36px)", letterSpacing: "-.02em", margin: "0 0 14px", position: "relative" }}>
            See it in action — right now
          </h2>
          <p style={{ fontSize: 16, color: "var(--fg2)", lineHeight: 1.7, margin: "0 auto 32px", maxWidth: 500, position: "relative" }}>
            Explore a fully interactive demo loaded with 12 months of realistic data for
            Apex Mechanical, an HVAC &amp; plumbing company. All features unlocked. No sign-up required.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", position: "relative" }}>
            <Link
              href="/dashboard"
              className="btn-acc"
              style={{ padding: "14px 32px", borderRadius: 12, fontSize: 15, fontWeight: 600, textDecoration: "none" }}
            >
              Launch interactive demo
            </Link>
            <Link
              href="/sign-up"
              style={{
                display: "inline-flex", alignItems: "center",
                padding: "14px 28px", borderRadius: 12, fontSize: 15, fontWeight: 600,
                background: "rgba(148,170,210,0.08)", border: "1px solid var(--line2)",
                color: "var(--fg)", textDecoration: "none",
              }}
            >
              Start free trial
            </Link>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--fg3)", marginTop: 16, position: "relative" }}>
            Demo uses fictional data only · No login required · Full-featured
          </p>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <section style={{ padding: "0 40px 88px", maxWidth: 780, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--acc)", marginBottom: 12 }}>FAQ</p>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(26px,4vw,36px)", letterSpacing: "-.02em", margin: 0 }}>
            Common questions
          </h2>
        </div>
        <div>
          {FAQS.map((faq) => (
            <FaqItem key={faq.q} q={faq.q} a={faq.a} />
          ))}
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────── */}
      <section style={{ borderTop: "1px solid var(--line)", background: "rgba(255,255,255,0.013)", padding: "72px 40px", textAlign: "center" }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(26px,4vw,38px)", letterSpacing: "-.02em", margin: "0 0 14px" }}>
          Ready to see your numbers clearly?
        </h2>
        <p style={{ fontSize: 16, color: "var(--fg2)", margin: "0 auto 32px", maxWidth: 480 }}>
          Join service business owners who&apos;ve replaced guesswork with real financial intelligence.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/sign-up" className="btn-acc" style={{ padding: "14px 36px", borderRadius: 12, fontSize: 15, fontWeight: 600, textDecoration: "none" }}>
            Start free trial
          </Link>
          <Link href="/dashboard" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "14px 28px", borderRadius: 12, fontSize: 15, fontWeight: 600,
            background: "rgba(148,170,210,0.07)", border: "1px solid var(--line2)",
            color: "var(--fg)", textDecoration: "none",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
            Try the demo first
          </Link>
        </div>
        <p style={{ fontSize: 12, color: "var(--fg3)", marginTop: 14 }}>No credit card · 2-minute setup · Cancel any time</p>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid var(--line)", padding: "40px 40px 32px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 40, flexWrap: "wrap" }}>
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 12 }}>
              <svg width="26" height="26" viewBox="0 0 30 30" fill="none">
                <rect width="30" height="30" rx="8" fill="url(#ftLg)" />
                <path d="M8 8l7 14 7-14" stroke="#E6ECF7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <defs><linearGradient id="ftLg" x1="0" y1="0" x2="30" y2="30"><stop stopColor="#1E3A8A" /><stop offset="1" stopColor="#1e40af" /></linearGradient></defs>
              </svg>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: "var(--fg)" }}>Vantora</span>
            </div>
            <p style={{ fontSize: 13, color: "var(--fg3)", lineHeight: 1.65, maxWidth: 240, margin: "0 0 16px" }}>
              AI-powered financial intelligence for small and mid-size businesses.
            </p>
            <p style={{ fontSize: 12, color: "var(--fg3)" }}>© 2026 Vantora · All rights reserved</p>
          </div>

          {/* Product */}
          <div>
            <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fg3)", marginBottom: 14 }}>Product</p>
            {[["#features", "Features"], ["#how-it-works", "How it works"], ["#pricing", "Pricing"], ["#demo", "Demo"], ["/sign-up", "Start free trial"]].map(([href, label]) => (
              <div key={label} style={{ marginBottom: 9 }}>
                <a href={href} style={{ fontSize: 13.5, color: "var(--fg2)", textDecoration: "none" }}>{label}</a>
              </div>
            ))}
          </div>

          {/* Company */}
          <div>
            <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fg3)", marginBottom: 14 }}>Company</p>
            {[["mailto:hello@vantora.ai", "Contact us"], ["mailto:hello@vantora.ai", "Partnership"], ["/sign-in", "Sign in"]].map(([href, label]) => (
              <div key={label} style={{ marginBottom: 9 }}>
                <a href={href} style={{ fontSize: 13.5, color: "var(--fg2)", textDecoration: "none" }}>{label}</a>
              </div>
            ))}
          </div>

          {/* Security */}
          <div>
            <p style={{ fontSize: 11.5, fontFamily: "var(--font-mono)", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fg3)", marginBottom: 14 }}>Security</p>
            {["Bank-grade encryption", "Read-only bank access", "SOC 2 via Plaid", "No stored credentials"].map((item) => (
              <div key={item} style={{ marginBottom: 9 }}>
                <span style={{ fontSize: 13, color: "var(--fg3)" }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </footer>

    </div>
  );
}
