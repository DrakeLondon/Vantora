export type FinancialSummary = {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  cashBalance: number;
  accountsReceivable: number;
  monthOverMonthRevenue: number;
  burnRate: number;
  runway: number; // months
};

export type CashFlowData = {
  date: string;
  inflow: number;
  outflow: number;
  net: number;
  balance: number;
};

export type BudgetVsActual = {
  category: string;
  budgeted: number;
  actual: number;
  variance: number;
  variancePct: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};
