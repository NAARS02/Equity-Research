"use client";

import { useMemo } from "react";
import { useAssumptions } from "@/store/assumptions";
import type { CompanyData } from "@/lib/types";
import { projectFCF } from "@/lib/valuation/projections";
import { buildDCFInputsFromCompany, runDCF, verdictFor } from "@/lib/valuation/dcf";
import { runComparables } from "@/lib/valuation/comparables";
import { formatINR, formatMultiple, formatPercent, formatPrice } from "@/lib/format";
import { Stat, AIPill } from "./ui/Card";

export function ValuationPanel({ data }: { data: CompanyData }) {
  const assumptions = useAssumptions((s) => s.assumptions);

  const result = useMemo(() => {
    if (!assumptions) return null;
    const forecast = projectFCF(data.annual, assumptions);
    const dcfInputs = buildDCFInputsFromCompany(data.quote, data.annual);
    const dcf = runDCF(forecast, dcfInputs);
    const comps = runComparables(data.quote, data.annual, data.peers);
    const verdict = verdictFor(dcf.intrinsicPerShare, data.quote.price);
    return { forecast, dcf, comps, verdict };
  }, [assumptions, data]);

  if (!result) return null;
  const { dcf, comps, verdict } = result;
  const price = data.quote.price;
  const upside = price > 0 ? (dcf.intrinsicPerShare - price) / price : 0;

  const verdictTone =
    verdict === "Undervalued" ? "positive" : verdict === "Overvalued" ? "negative" : "default";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <Stat label="Market price" value={formatPrice(price)} />
        <Stat label="Intrinsic (DCF)" value={formatPrice(dcf.intrinsicPerShare)} tone="accent" />
        <Stat
          label="Upside / downside"
          value={formatPercent(upside)}
          tone={upside > 0 ? "positive" : upside < 0 ? "negative" : "default"}
        />
        <Stat label="Verdict" value={verdict} tone={verdictTone as "positive" | "negative" | "default"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-text-muted mb-3">DCF breakdown</div>
          <div className="space-y-2 text-sm">
            <Line label="WACC" value={formatPercent(dcf.inputs.wacc)} />
            <Line label="Terminal growth" value={formatPercent(dcf.inputs.terminalGrowth)} />
            <Line label="PV — explicit period" value={formatINR(dcf.pvExplicit)} />
            <Line label="PV — terminal value" value={formatINR(dcf.pvTerminal)} />
            <Line label="Enterprise value" value={formatINR(dcf.enterpriseValue)} strong />
            <Line label="— Net debt" value={formatINR(dcf.inputs.netDebt)} muted />
            <Line label="Equity value" value={formatINR(dcf.equityValue)} strong />
            <Line label="÷ Shares outstanding" value={formatINR(dcf.inputs.sharesOutstanding, { compact: false, decimals: 0 })} muted />
            <Line label="Intrinsic per share" value={formatPrice(dcf.intrinsicPerShare)} strong accent />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] uppercase tracking-wider text-text-muted">Comparable multiples</div>
            <span className="text-[10px] text-text-dim">n = {comps.peerCount}</span>
          </div>
          {comps.peerCount === 0 ? (
            <div className="text-sm text-text-muted py-4">Peer set not available for this name.</div>
          ) : (
            <div className="space-y-2 text-sm">
              <Line label="Median peer P/E" value={formatMultiple(comps.medianPE)} />
              <Line label="Median peer EV/EBITDA" value={formatMultiple(comps.medianEVEBITDA)} />
              <div className="h-px bg-border-subtle my-2" />
              <Line label="Implied price — P/E" value={formatPrice(comps.impliedFromPE)} />
              <Line label="Implied price — EV/EBITDA" value={formatPrice(comps.impliedFromEVEBITDA)} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2 pt-4 border-t border-border-subtle">
        <AIPill>Transparent model</AIPill>
        <span className="text-[11px] text-text-muted">
          All computations are deterministic. See the full formulas in the Risks &amp; Methodology section.
        </span>
      </div>
    </div>
  );
}

function Line({
  label,
  value,
  muted,
  strong,
  accent,
}: {
  label: string;
  value: string;
  muted?: boolean;
  strong?: boolean;
  accent?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between ${strong ? "border-t border-border-subtle pt-2 mt-1" : ""}`}>
      <span className={`${muted ? "text-text-dim text-xs" : "text-text-muted text-[13px]"}`}>{label}</span>
      <span
        className={`font-mono tabular ${strong ? "font-semibold" : ""} ${
          accent ? "text-accent" : muted ? "text-text-dim" : "text-text"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
