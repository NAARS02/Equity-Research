"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { PricePoint } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export function PriceChart({ prices }: { prices: PricePoint[] }) {
  if (prices.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-text-muted">
        Price history unavailable
      </div>
    );
  }

  const data = prices.map((p) => ({
    t: p.t,
    close: p.close,
    label: new Date(p.t).toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
  }));

  const first = data[0].close;
  const last = data[data.length - 1].close;
  const up = last >= first;
  const color = up ? "#10b981" : "#ef4444";

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            stroke="#6b7280"
            tick={{ fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            minTickGap={30}
          />
          <YAxis
            stroke="#6b7280"
            tick={{ fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            domain={["auto", "auto"]}
            tickFormatter={(v) => formatPrice(v)}
            width={70}
          />
          <Tooltip
            contentStyle={{ backgroundColor: "#11161f", border: "1px solid #1f2937", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#9ca3af", fontSize: 11 }}
            formatter={(v: number) => [formatPrice(v), "Close"]}
          />
          <Area type="monotone" dataKey="close" stroke={color} strokeWidth={2} fill="url(#priceGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
