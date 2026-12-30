"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const MOCK_DATA = Array.from({ length: 12 }, (_, i) => {
  const month = new Date(2026, i, 1).toLocaleString("default", {
    month: "short",
  });
  const inflow = Math.floor(Math.random() * 80000) + 40000;
  const outflow = Math.floor(Math.random() * 60000) + 30000;
  return { month, inflow, outflow, net: inflow - outflow };
});

export function CashFlowChart() {
  return (
    <div className="vcard p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-semibold text-[15px]" style={{ color: "var(--fg)" }}>
          Cash Flow (12 months)
        </h2>
        <div className="flex gap-4 text-xs" style={{ color: "var(--fg3)" }}>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm inline-block" style={{ background: "#5B9DFF" }} />
            Revenue
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm inline-block" style={{ background: "#F2736B" }} />
            Expenses
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={MOCK_DATA} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="inflow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#5B9DFF" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#5B9DFF" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="outflow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#F2736B" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#F2736B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,170,210,0.1)" />
          <XAxis
            dataKey="month"
            tick={{ fill: "#7383A3", fontSize: 11, fontFamily: "inherit" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#7383A3", fontSize: 11, fontFamily: "inherit" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            width={48}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0B1326",
              border: "1px solid rgba(148,170,210,0.24)",
              borderRadius: "10px",
              color: "#E6ECF7",
              fontSize: 12,
              boxShadow: "0 12px 34px rgba(0,0,0,.5)",
            }}
            formatter={(value) => [`$${Number(value).toLocaleString()}`, ""]}
          />
          <Area type="monotone" dataKey="inflow"  name="Revenue"  stroke="#5B9DFF" fill="url(#inflow)"  strokeWidth={2} />
          <Area type="monotone" dataKey="outflow" name="Expenses" stroke="#F2736B" fill="url(#outflow)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
