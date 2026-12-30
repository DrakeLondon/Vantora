"use client";

import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "@/types";

const SUGGESTIONS = [
  "What's our current runway?",
  "Which expense categories are over budget?",
  "Forecast our cash position for next quarter.",
  "Which invoices are overdue?",
  "How does this month's revenue compare to last month?",
];

export function AICFOChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "0",
      role: "assistant",
      content:
        "Hi, I'm your AI CFO. I have access to your financial data — accounts, transactions, budgets, and invoices. What would you like to know?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: data.content,
          timestamp: new Date(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: "Sorry, I ran into an error. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const canSend = !loading && !!input.trim();

  return (
    <div className="flex-1 flex flex-col overflow-hidden min-h-0" style={{ background: "var(--bg)" }}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((m) => (
          <div key={m.id} style={{ display: "flex", gap: 10, justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-start" }}>
            {m.role === "assistant" && (
              <div style={{
                width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                display: "grid", placeItems: "center",
                background: "linear-gradient(145deg, #1a3058 0%, #0d1f3c 100%)",
                border: "1px solid rgba(91,157,255,0.25)", color: "#7BAAFF",
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
            )}
            <div style={
              m.role === "user"
                ? {
                    maxWidth: 560, padding: "10px 16px",
                    borderRadius: "12px 12px 3px 12px",
                    background: "rgba(27,51,91,0.7)",
                    border: "1px solid rgba(91,157,255,0.2)",
                    color: "var(--fg)", fontSize: 13.5, lineHeight: 1.65,
                  }
                : {
                    maxWidth: 640, padding: "12px 16px",
                    borderRadius: "3px 12px 12px 12px",
                    background: "rgba(16,26,46,0.6)",
                    border: "1px solid var(--line)",
                    borderLeft: "2px solid rgba(91,157,255,0.3)",
                    fontSize: 13.5, lineHeight: 1.7, color: "var(--fg2)",
                  }
            }>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8, flexShrink: 0,
              display: "grid", placeItems: "center",
              background: "linear-gradient(145deg, #1a3058 0%, #0d1f3c 100%)",
              border: "1px solid rgba(91,157,255,0.25)", color: "#7BAAFF",
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "10px 14px", background: "rgba(16,26,46,0.6)", border: "1px solid var(--line)", borderRadius: "3px 12px 12px 12px" }}>
              {[0, 160, 320].map((delay) => (
                <span key={delay} style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--fg3)", display: "inline-block", animation: `blink 1.2s ${delay}ms infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div style={{ padding: "12px 24px 14px", borderTop: "1px solid var(--line)", background: "rgba(10,16,32,0.4)" }}>
          <p style={{ margin: "0 0 8px", fontSize: 10, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--fg3)", fontWeight: 600 }}>
            Suggested questions
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                style={{
                  fontSize: 12, padding: "5px 11px", borderRadius: 6, cursor: "pointer",
                  border: "1px solid var(--line)", color: "var(--fg2)", background: "transparent",
                  transition: "all 0.12s", fontFamily: "inherit",
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.background = "rgba(91,157,255,0.08)";
                  el.style.color = "var(--fg)";
                  el.style.borderColor = "rgba(91,157,255,0.28)";
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement;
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

      {/* Input */}
      <div style={{ padding: "12px 24px 14px", borderTop: "1px solid var(--line)", background: "rgba(10,16,32,0.6)" }}>
        <div style={{
          display: "flex", gap: 0, alignItems: "center",
          background: inputFocused ? "rgba(16,26,46,0.9)" : "rgba(16,26,46,0.7)",
          border: inputFocused ? "1px solid rgba(91,157,255,0.4)" : "1px solid var(--line2)",
          borderRadius: 10,
          boxShadow: inputFocused ? "0 0 0 3px rgba(91,157,255,0.07)" : "none",
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            placeholder="Ask your AI CFO anything…"
            style={{
              flex: 1, height: 44, padding: "0 16px", fontSize: 13.5,
              background: "transparent", border: "none", color: "var(--fg)",
              outline: "none", fontFamily: "inherit",
            }}
          />
          <div style={{ padding: "0 6px 0 0" }}>
            <button
              onClick={() => send(input)}
              disabled={!canSend}
              style={{
                width: 34, height: 34, borderRadius: 7, flexShrink: 0,
                display: "grid", placeItems: "center", cursor: canSend ? "pointer" : "default",
                background: canSend ? "linear-gradient(160deg, #5FA2FF 0%, #3A78E0 100%)" : "rgba(91,157,255,0.07)",
                border: canSend ? "1px solid rgba(120,175,255,0.4)" : "1px solid rgba(91,157,255,0.1)",
                color: canSend ? "#fff" : "var(--fg3)",
                transition: "all 0.15s",
                boxShadow: canSend ? "0 2px 12px -2px rgba(91,157,255,0.5)" : "none",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
