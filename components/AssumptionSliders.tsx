"use client";

import { useAssumptions } from "@/store/assumptions";
import { formatPercent } from "@/lib/format";

function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="text-xs font-medium text-text">{label}</label>
        <span className="text-sm font-mono text-accent tabular">{formatPercent(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} />
      {hint && <div className="text-[10px] text-text-dim mt-1">{hint}</div>}
    </div>
  );
}

export function AssumptionSliders() {
  const { assumptions, update, reset, base } = useAssumptions();
  if (!assumptions || !base) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">Model assumptions</div>
          <div className="text-xs text-text-muted mt-0.5">Adjust inputs — valuation reflows live.</div>
        </div>
        <button onClick={reset} className="text-[11px] uppercase tracking-wider text-text-muted hover:text-accent transition px-2 py-1">
          Reset defaults
        </button>
      </div>

      <Slider
        label="Revenue growth (5-yr)"
        hint={`Default ${formatPercent(base.revenueGrowth)} (derived from historical CAGR)`}
        value={assumptions.revenueGrowth}
        min={-0.10}
        max={0.30}
        step={0.005}
        onChange={(v) => update({ revenueGrowth: v })}
      />
      <Slider
        label="EBITDA margin"
        hint={`Default ${formatPercent(base.ebitdaMargin)} (trailing 5-yr avg)`}
        value={assumptions.ebitdaMargin}
        min={0.02}
        max={0.60}
        step={0.005}
        onChange={(v) => update({ ebitdaMargin: v })}
      />
      <Slider
        label="Tax rate"
        value={assumptions.taxRate}
        min={0.15}
        max={0.40}
        step={0.005}
        onChange={(v) => update({ taxRate: v })}
      />
      <Slider
        label="Capex % of revenue"
        hint={`Default ${formatPercent(base.capexPctRevenue)} (trailing 5-yr avg)`}
        value={assumptions.capexPctRevenue}
        min={0}
        max={0.25}
        step={0.005}
        onChange={(v) => update({ capexPctRevenue: v })}
      />
      <Slider
        label="ΔWorking capital % of ΔRevenue"
        value={assumptions.wcPctRevenue}
        min={0}
        max={0.20}
        step={0.005}
        onChange={(v) => update({ wcPctRevenue: v })}
      />
    </div>
  );
}
