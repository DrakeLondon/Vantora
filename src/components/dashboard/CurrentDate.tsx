"use client";

export function CurrentDate() {
  return (
    <p className="text-sm mt-1" style={{ color: "var(--fg3)" }}>
      {new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })}
    </p>
  );
}
