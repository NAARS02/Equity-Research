"use client";

import { useMemo } from "react";
import { useAssumptions } from "@/store/assumptions";
import type { CompanyData } from "@/lib/types";
import { projectFCF } from "@/lib/valuation/projections";
import { buildDCFInputsFromCompany, runDCF, verdictFor } from "@/lib/valuation/dcf";
import { runComparables } from "@/lib/valuation/comparables";
import { buildNarrative } from "@/lib/insights";

export function Risks({ data }: { data: CompanyData }) {
  const assumptions = useAssumptions((s) => s.assumptions);
  const items = useMemo(() => {
    if (!assumptions) return [];
    const forecast = projectFCF(data.annual, assumptions);
    const dcf = runDCF(forecast, buildDCFInputsFromCompany(data.quote, data.annual));
    const comps = runComparables(data.quote, data.annual, data.peers);
    const verdict = verdictFor(dcf.intrinsicPerShare, data.quote.price);
    return buildNarrative(data, comps, dcf, verdict).risks;
  }, [assumptions, data]);

  if (items.length === 0) return null;
  return (
    <ul className="space-y-2">
      {items.map((r, i) => (
        <li key={i} className="flex gap-2 text-sm">
          <span className="text-negative mt-1.5 w-1 h-1 rounded-full bg-negative shrink-0" />
          <span className="text-text-muted leading-relaxed">{r}</span>
        </li>
      ))}
    </ul>
  );
}
