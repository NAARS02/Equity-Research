"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AnnualRow } from "@/lib/types";
import { fiscalYearLabel, formatINR, formatPercent } from "@/lib/format";

export function FinancialsCharts({ annual }: { annual: AnnualRow[] }) {
  if (annual.length === 0) {
    return <div className="text-sm text-text-muted py-8 text-center">No financial history available.</div>;
  }

  // Chart expects oldest → newest
  const rows = [...annual].reverse().slice(-10);

  const data = rows.map((r) => ({
    fy: fiscalYearLabel(r.fiscalYearEnd),
    revenue: r.revenue ?? null,
    ebitda: r.ebitda ?? null,
    netIncome: r.netIncome ?? null,
    margin:
      r.operatingIncome != null && r.revenue && r.revenue > 0
        ? (r.operatingIncome / r.revenue) * 100
        : r.ebitda != null && r.revenue && r.revenue > 0
        ? (r.ebitda / r.revenue) * 100
        : null,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartBlock title="Revenue" accent="#f5a524">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="#1a2230" vertical={false} />
            <XAxis dataKey="fy" stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatINR(v)}
              width={70}
            />
            <Tooltip
              contentStyle={{ backgroundColor: "#11161f", border: "1px solid #1f2937", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#9ca3af", fontSize: 11 }}
              formatter={(v: number) => [formatINR(v), "Revenue"]}
            />
            <Bar dataKey="revenue" fill="#f5a524" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="EBITDA" accent="#10b981">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="#1a2230" vertical={false} />
            <XAxis dataKey="fy" stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => formatINR(v)} width={70} />
            <Tooltip
              contentStyle={{ backgroundColor: "#11161f", border: "1px solid #1f2937", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#9ca3af", fontSize: 11 }}
              formatter={(v: number) => [formatINR(v), "EBITDA"]}
            />
            <Bar dataKey="ebitda" fill="#10b981" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="Net Income" accent="#60a5fa">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="#1a2230" vertical={false} />
            <XAxis dataKey="fy" stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => formatINR(v)} width={70} />
            <Tooltip
              contentStyle={{ backgroundColor: "#11161f", border: "1px solid #1f2937", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#9ca3af", fontSize: 11 }}
              formatter={(v: number) => [formatINR(v), "Net Income"]}
            />
            <Bar dataKey="netIncome" radius={[3, 3, 0, 0]}>
              {data.map((d, i) => (
                <Cell key={i} fill={(d.netIncome ?? 0) >= 0 ? "#60a5fa" : "#ef4444"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="Operating margin" accent="#a78bfa">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="#1a2230" vertical={false} />
            <XAxis dataKey="fy" stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => v + "%"}
              width={50}
            />
            <Tooltip
              contentStyle={{ backgroundColor: "#11161f", border: "1px solid #1f2937", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#9ca3af", fontSize: 11 }}
              formatter={(v: number) => [formatPercent(v, { alreadyPercent: true }), "Margin"]}
            />
            <Line type="monotone" dataKey="margin" stroke="#a78bfa" strokeWidth={2} dot={{ fill: "#a78bfa", r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBlock>
    </div>
  );
}

function ChartBlock({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
        <span className="text-[11px] uppercase tracking-wider text-text-muted">{title}</span>
      </div>
      {children}
    </div>
  );
}
