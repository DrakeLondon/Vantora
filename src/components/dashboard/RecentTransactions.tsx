"use client";

type Transaction = { id: string; name: string; category: string | null; amount: number; date: Date | string };
import { format } from "date-fns";

type Props = {
  transactions: Transaction[];
};

export function RecentTransactions({ transactions }: Props) {
  return (
    <div className="vcard overflow-hidden">
      <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid var(--line)" }}>
        <h2 className="font-display font-semibold text-[15px]" style={{ color: "var(--fg)" }}>
          Recent Transactions
        </h2>
      </div>
      {transactions.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm" style={{ color: "var(--fg3)" }}>
          No transactions yet. Connect a bank account or import data.
        </div>
      ) : (
        <div>
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between px-6 py-3 transition-colors"
              style={{ borderBottom: "1px solid var(--line)" }}
            >
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--fg)" }}>{tx.name}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--fg3)" }}>
                  {tx.category ?? "Uncategorized"} · {format(new Date(tx.date), "MMM d, yyyy")}
                </p>
              </div>
              <span
                className="text-sm font-semibold num"
                style={{ color: tx.amount < 0 ? "var(--good)" : "var(--bad)" }}
              >
                {tx.amount < 0 ? "+" : "−"}$
                {Math.abs(tx.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
