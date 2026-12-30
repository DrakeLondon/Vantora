"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "What's our full-year revenue and gross margin?",
  "Which service line is most profitable?",
  "Break down revenue by customer segment.",
  "Which software subscriptions should we cut?",
  "Who are our top 5 customers?",
  "How did Q2 compare to Q3?",
  "What's our after-hours emergency business worth?",
  "Where is margin declining month over month?",
];

const KPI_DATA = [
  { label: "Revenue",      value: "$3,544,357", sub: "full year",       color: "#5B9DFF" },
  { label: "Gross Margin", value: "37.77%",     sub: "of revenue",      color: "#34D399" },
  { label: "Total Jobs",   value: "5,656",      sub: "all services",    color: "#B08CFF" },
  { label: "Avg Ticket",   value: "$627",       sub: "per job",         color: "#F5B84B" },
  { label: "Best Month",   value: "July 2026",  sub: "$366,847",        color: "#2DD4BF" },
  { label: "Software",     value: "$13,008",    sub: "potential savings", color: "#F2736B" },
];

function AssistantAvatar() {
  return (
    <div
      style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        display: "grid", placeItems: "center",
        background: "linear-gradient(145deg, #1a3058 0%, #0d1f3c 100%)",
        border: "1px solid rgba(91,157,255,0.25)",
        color: "#7BAAFF",
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "0 0 0 0" }}>
      <AssistantAvatar />
      <div
        style={{
          display: "flex", alignItems: "center", gap: 5,
          padding: "10px 14px",
          background: "rgba(16,26,46,0.6)",
          border: "1px solid var(--line)",
          borderRadius: "3px 12px 12px 12px",
        }}
      >
        {[0, 160, 320].map((delay) => (
          <span
            key={delay}
            style={{
              width: 4, height: 4, borderRadius: "50%",
              background: "var(--fg3)",
              display: "inline-block",
              animation: `blink 1.2s ${delay}ms infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function MessageContent({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {lines.map((line, i) => {
        if (line === "") return <div key={i} style={{ height: 4 }} />;
        const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={j} style={{ color: "var(--fg)", fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
          }
          return part;
        });
        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={i} style={{ display: "flex", gap: 10, fontSize: 13.5, lineHeight: 1.65 }}>
              <span style={{ color: "var(--acc)", marginTop: 2, flexShrink: 0, fontSize: 10, opacity: 0.8 }}>◆</span>
              <span style={{ color: "var(--fg2)" }}>{parts.slice(1)}</span>
            </div>
          );
        }
        return <p key={i} style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "var(--fg2)" }}>{parts}</p>;
      })}
    </div>
  );
}

function SendIcon({ active }: { active: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: active ? "translateX(1px)" : "none", transition: "transform 0.15s" }}>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

export default function DemoPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      role: "assistant",
      content:
        "I have Apex Mechanical's complete financials loaded — 12 months of revenue, cost breakdown by service and segment, customer data, software stack, and more. Ask me anything.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/demo-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const content = data.content ?? `Error: ${data.error ?? "Unknown error"}`;
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: "assistant", content },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: "assistant", content: `Error: ${msg}` },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  const canSend = !loading && !!input.trim();

  return (
    <div style={{
      display: "flex", flexDirection: "column",
      height: "calc(100dvh - 60px - 22px)",
      margin: "0 -28px -64px",
      overflow: "hidden",
      background: "var(--bg)",
    }}>

      {/* ── Header ────────────────────────────────────────── */}
      <div style={{
        flexShrink: 0,
        borderBottom: "1px solid var(--line)",
        background: "rgba(13,21,39,0.8)",
        backdropFilter: "blur(12px)",
      }}>

        {/* Title row */}
        <div style={{ padding: "16px 28px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 9, flexShrink: 0,
              background: "linear-gradient(145deg, #1a3058 0%, #0d1f3c 100%)",
              border: "1px solid rgba(91,157,255,0.2)",
              display: "grid", placeItems: "center", color: "#7BAAFF",
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8M12 17v4" />
              </svg>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h1 style={{ margin: 0, fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", color: "var(--fg)", fontFamily: "var(--font-display, sans-serif)" }}>
                  Apex Mechanical
                </h1>
                <span style={{
                  fontSize: 9.5, fontFamily: "var(--font-mono)", fontWeight: 700,
                  padding: "2px 7px", borderRadius: 4, letterSpacing: ".09em", textTransform: "uppercase",
                  background: "rgba(91,157,255,0.08)", color: "rgba(91,157,255,0.75)", border: "1px solid rgba(91,157,255,0.18)",
                }}>
                  Demo
                </span>
              </div>
              <p style={{ margin: "2px 0 0", fontSize: 11.5, color: "var(--fg3)", letterSpacing: "0.01em" }}>
                HVAC &amp; Plumbing · Dec 2025 – Nov 2026 · Fictional data
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "5px 12px", borderRadius: 6, background: "rgba(52,211,153,0.07)", border: "1px solid rgba(52,211,153,0.15)" }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%", background: "#34D399",
              boxShadow: "0 0 5px rgba(52,211,153,0.5)",
              display: "inline-block", flexShrink: 0,
            }} />
            <span style={{ fontSize: 11.5, color: "#34D399", fontWeight: 500 }}>Connected</span>
          </div>
        </div>

        {/* KPI strip */}
        <div style={{ display: "flex", overflowX: "auto", scrollbarWidth: "none", padding: "0 20px 14px", gap: 2 }}>
          {KPI_DATA.map((kpi) => (
            <div
              key={kpi.label}
              style={{
                flexShrink: 0, padding: "9px 16px", borderRadius: 8,
                display: "flex", flexDirection: "column", gap: 3,
                background: "rgba(148,170,210,0.03)",
                border: "1px solid var(--line)",
                minWidth: 110,
              }}
            >
              <span style={{ fontSize: 9.5, fontFamily: "var(--font-mono)", letterSpacing: ".09em", textTransform: "uppercase", color: "var(--fg3)" }}>
                {kpi.label}
              </span>
              <span style={{ fontSize: 14.5, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: kpi.color, letterSpacing: "-0.01em" }}>
                {kpi.value}
              </span>
              <span style={{ fontSize: 10.5, color: "var(--fg3)" }}>{kpi.sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Messages ──────────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px", display: "flex", flexDirection: "column", gap: 12, minHeight: 0 }}>
        {messages.map((m) => (
          <div key={m.id} style={{ display: "flex", gap: 10, justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-start" }}>
            {m.role === "assistant" && <AssistantAvatar />}
            <div
              style={
                m.role === "user"
                  ? {
                      maxWidth: 580,
                      padding: "10px 16px",
                      borderRadius: "12px 12px 3px 12px",
                      background: "rgba(27,51,91,0.7)",
                      border: "1px solid rgba(91,157,255,0.2)",
                      color: "var(--fg)",
                      fontSize: 13.5,
                      lineHeight: 1.65,
                    }
                  : {
                      maxWidth: 660,
                      padding: "12px 16px",
                      borderRadius: "3px 12px 12px 12px",
                      background: "rgba(16,26,46,0.6)",
                      border: "1px solid var(--line)",
                      borderLeft: "2px solid rgba(91,157,255,0.3)",
                    }
              }
            >
              {m.role === "assistant" ? (
                <MessageContent text={m.content} />
              ) : (
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65 }}>{m.content}</p>
              )}
            </div>
          </div>
        ))}
        {loading && <TypingDots />}
        <div ref={bottomRef} />
      </div>

      {/* ── Suggestions ───────────────────────────────────── */}
      {messages.length === 1 && (
        <div style={{ flexShrink: 0, padding: "12px 28px 14px", borderTop: "1px solid var(--line)", background: "rgba(10,16,32,0.4)" }}>
          <p style={{ margin: "0 0 9px", fontSize: 10, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--fg3)", fontWeight: 600 }}>
            Suggested questions
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                style={{
                  fontSize: 12, padding: "5px 11px", borderRadius: 6, cursor: "pointer",
                  border: "1px solid var(--line)", color: "var(--fg2)",
                  background: "transparent",
                  transition: "all 0.12s",
                  fontFamily: "inherit",
                  letterSpacing: "0.01em",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLButtonElement;
                  el.style.background = "rgba(91,157,255,0.08)";
                  el.style.color = "var(--fg)";
                  el.style.borderColor = "rgba(91,157,255,0.28)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLButtonElement;
                  el.style.background = "transparent";
                  el.style.color = "var(--fg2)";
                  el.style.borderColor = "var(--line)";
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Input ─────────────────────────────────────────── */}
      <div style={{
        flexShrink: 0, padding: "12px 28px 14px",
        borderTop: "1px solid var(--line)",
        background: "rgba(10,16,32,0.6)",
        backdropFilter: "blur(8px)",
      }}>
        <div style={{
          display: "flex", gap: 0, alignItems: "center",
          background: inputFocused ? "rgba(16,26,46,0.9)" : "rgba(16,26,46,0.7)",
          border: inputFocused ? "1px solid rgba(91,157,255,0.4)" : "1px solid var(--line2)",
          borderRadius: 10,
          boxShadow: inputFocused ? "0 0 0 3px rgba(91,157,255,0.07)" : "none",
          transition: "border-color 0.15s, box-shadow 0.15s, background 0.15s",
        }}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            placeholder="Ask about Apex Mechanical's financials…"
            style={{
              flex: 1, height: 44, padding: "0 16px", fontSize: 13.5,
              background: "transparent", border: "none",
              color: "var(--fg)", outline: "none",
              fontFamily: "inherit",
            }}
          />
          <div style={{ padding: "0 6px 0 0", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 10.5, color: "var(--fg3)", fontFamily: "var(--font-mono)", letterSpacing: ".05em", display: input ? "none" : "block" }}>
              ↵ enter
            </span>
            <button
              onClick={() => send(input)}
              disabled={!canSend}
              style={{
                width: 34, height: 34, borderRadius: 7, flexShrink: 0,
                display: "grid", placeItems: "center", cursor: canSend ? "pointer" : "default",
                background: canSend
                  ? "linear-gradient(160deg, #5FA2FF 0%, #3A78E0 100%)"
                  : "rgba(91,157,255,0.07)",
                border: canSend
                  ? "1px solid rgba(120,175,255,0.4)"
                  : "1px solid rgba(91,157,255,0.1)",
                color: canSend ? "#fff" : "var(--fg3)",
                transition: "all 0.15s",
                boxShadow: canSend ? "0 2px 12px -2px rgba(91,157,255,0.5)" : "none",
              }}
            >
              <SendIcon active={canSend} />
            </button>
          </div>
        </div>
        <p style={{ margin: "7px 0 0", fontSize: 10.5, color: "var(--fg3)", textAlign: "center", letterSpacing: "0.01em" }}>
          Powered by Claude · Demo data only · Not connected to real financials
        </p>
      </div>
    </div>
  );
}
