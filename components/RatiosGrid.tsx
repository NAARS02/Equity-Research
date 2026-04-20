"use client";

import type { KeyRatios } from "@/lib/types";
import { formatMultiple, formatPercent } from "@/lib/format";
import { Stat } from "./ui/Card";

export function RatiosGrid({ ratios }: { ratios: KeyRatios }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      <Stat label="P/E (TTM)" value={formatMultiple(ratios.pe)} />
      <Stat label="Price / Book" value={formatMultiple(ratios.pb)} />
      <Stat label="ROE" value={formatPercent(ratios.roe)} />
      <Stat label="ROCE" value={formatPercent(ratios.roce)} />
      <Stat label="Debt / Equity" value={formatMultiple(ratios.debtToEquity)} />
      <Stat label="Current Ratio" value={formatMultiple(ratios.currentRatio)} />
      <Stat label="EBITDA margin" value={formatPercent(ratios.ebitdaMargin)} />
      <Stat label="Net margin" value={formatPercent(ratios.netMargin)} />
    </div>
  );
}
