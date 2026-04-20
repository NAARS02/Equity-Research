"use client";

import { useMemo } from "react";
import { useAssumptions } from "@/store/assumptions";
import type { CompanyData } from "@/lib/types";
import { projectFCF } from "@/lib/valuation/projections";
import { buildDCFInputsFromCompany, runDCF, verdictFor } from "@/lib/valuation/dcf";
import { runComparables } from "@/lib/valuation/comparables";
import { buildNarrative } from "@/lib/insights";
import { formatPercent, formatPrice } from "@/lib/format";
import { AIPill } from "./ui/Card";

export function VariantView({ data }: { data: CompanyData }) {
  const assumptions = useAssumptions((s) => s.assumptions);

  const result = useMemo(() => {
    if (!assumptions) return null;
    const forecast = projectFCF(data.annual, assumptions);
    const dcfInputs = buildDCFInputsFromCompany(data.quote, data.annual);
    const dcf = runDCF(forecast, dcfInputs);
    const comps = runComparables(data.quote, data.annual, data.peers);
    const verdict = verdictFor(dcf.intrinsicPerShare, data.quote.price);
    const narrative = buildNarrative(data, comps, dcf, verdict);
    return { dcf, verdict, narrative };
  }, [assumptions, data]);

  if (!result) return null;
  const { dcf, verdict, narrative } = result;
  const price = data.quote.price;
  const upside = price > 0 ? (dcf.intrinsicPerShare - price) / price : 0;

  const tone =
    verdict === "Undervalued"
      ? "border-positive/40 bg-positive/5"
      : verdict === "Overvalued"
      ? "border-negative/40 bg-negative/5"
      : "border-border";
  const valueTone =
    verdict === "Undervalued" ? "text-positive" : verdict === "Overvalued" ? "text-negative" : "text-text";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <AIPill>AI-assisted hypothesis · Not investment advice</AIPill>
      </div>

      <div className={`grid grid-cols-3 gap-4 p-5 border rounded-xl ${tone}`}>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Market price</div>
          <div className="text-2xl font-semibold mt-1 tabular">{formatPrice(price)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Model intrinsic</div>
          <div className="text-2xl font-semibold mt-1 tabular text-accent">{formatPrice(dcf.intrinsicPerShare)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Mispricing</div>
          <div className={`text-2xl font-semibold mt-1 tabular ${valueTone}`}>
            {upside >= 0 ? "+" : ""}{formatPercent(upside)}
          </div>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-text">{narrative.variantHypothesis}</p>
    </div>
  );
}
