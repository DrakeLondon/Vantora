"use client";

type Transaction = { id: string; category: string | null; amount: number };

type Budget = { id: string; category: string; amount: number };

type Props = {
  budgets: Budget[];
  transactions: Transaction[];
};

export function BudgetOverview({ budgets, transactions }: Props) {
  const budgetData = budgets.map((b) => {
    const spent = transactions
      .filter(
        (t) =>
          t.category?.toLowerCase() === b.category.toLowerCase() &&
          t.amount > 0
      )
      .reduce((sum, t) => sum + t.amount, 0);
    const pct = Math.min((spent / b.amount) * 100, 100);
    return { ...b, spent, pct };
  });

  return (
    <div className="vcard overflow-hidden h-full">
      <div className="px-6 py-4" style={{ borderBottom: "1px solid var(--line)" }}>
        <h2 className="font-display font-semibold text-[15px]" style={{ color: "var(--fg)" }}>
          Budget Status
        </h2>
      </div>
      {budgetData.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm" style={{ color: "var(--fg3)" }}>
          No budgets configured yet.
        </div>
      ) : (
        <div className="p-6 space-y-4">
          {budgetData.map((b) => (
            <div key={b.id}>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: "var(--fg2)" }}>{b.category}</span>
                <span className="num text-xs" style={{ color: b.pct > 90 ? "var(--bad)" : "var(--fg3)" }}>
                  ${b.spent.toLocaleString()} / ${b.amount.toLocaleString()}
                </span>
              </div>
              <div className="h-1.5 rounded-full" style={{ background: "rgba(148,170,210,0.1)" }}>
                <div
                  className="h-1.5 rounded-full transition-all"
                  style={{
                    width: `${b.pct}%`,
                    background: b.pct > 90 ? "var(--bad)" : b.pct > 70 ? "var(--warn)" : "var(--acc)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
