"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

type Props = {
  totalBalance: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  accountsReceivable: number;
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function DashboardMetrics({
  totalBalance,
  monthlyRevenue,
  monthlyExpenses,
  accountsReceivable,
}: Props) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-metric]", {
        y: 20, opacity: 0, duration: 0.5, ease: "power2.out", stagger: 0.07,
      });
    }, gridRef);
    return () => ctx.revert();
  }, []);

  const metrics = [
    {
      label: "Cash Balance",
      value: fmt(totalBalance),
      sub: "Across all accounts",
      positive: true,
    },
    {
      label: "Revenue (MTD)",
      value: fmt(monthlyRevenue),
      sub: "Month to date",
      positive: true,
    },
    {
      label: "Expenses (MTD)",
      value: fmt(monthlyExpenses),
      sub: "Month to date",
      positive: false,
    },
    {
      label: "Accounts Receivable",
      value: fmt(accountsReceivable),
      sub: "Outstanding invoices",
      positive: null,
    },
  ];

  return (
    <div ref={gridRef} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {metrics.map((m) => (
        <div key={m.label} data-metric className="vcard p-4 flex flex-col gap-1.5 relative overflow-hidden">
          <p
            className="font-mono text-[11px] tracking-widest uppercase"
            style={{ color: "var(--fg3)" }}
          >
            {m.label}
          </p>
          <p
            className="font-display font-semibold text-2xl num leading-tight"
            style={{ color: "var(--fg)" }}
          >
            {m.value}
          </p>
          <p className="text-xs" style={{ color: "var(--fg3)" }}>{m.sub}</p>
        </div>
      ))}
    </div>
  );
}
