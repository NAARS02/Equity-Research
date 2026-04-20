"use client";

import { useMemo } from "react";
import { useAssumptions } from "@/store/assumptions";
import type { CompanyData } from "@/lib/types";
import { projectFCF } from "@/lib/valuation/projections";
import { buildDCFInputsFromCompany, runDCF, verdictFor } from "@/lib/valuation/dcf";
import { runComparables } from "@/lib/valuation/comparables";
import { buildNarrative } from "@/lib/insights";
import { AIPill } from "./ui/Card";

export function IndustryAnalysis({ data }: { data: CompanyData }) {
  const assumptions = useAssumptions((s) => s.assumptions);

  const narrative = useMemo(() => {
    if (!assumptions) return null;
    const forecast = projectFCF(data.annual, assumptions);
    const dcfInputs = buildDCFInputsFromCompany(data.quote, data.annual);
    const dcf = runDCF(forecast, dcfInputs);
    const comps = runComparables(data.quote, data.annual, data.peers);
    const verdict = verdictFor(dcf.intrinsicPerShare, data.quote.price);
    return buildNarrative(data, comps, dcf, verdict);
  }, [assumptions, data]);

  if (!narrative) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <AIPill>AI-assisted · Sector template</AIPill>
      </div>
      <p className="text-sm leading-relaxed text-text">{narrative.industryOverview}</p>

      <div>
        <div className="text-[11px] uppercase tracking-wider text-text-muted mb-2">Key trends</div>
        <ul className="space-y-2">
          {narrative.marketTrends.map((t, i) => (
            <li key={i} className="flex gap-2 text-sm">
              <span className="text-accent mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
              <span className="text-text-muted leading-relaxed">{t}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="text-[11px] uppercase tracking-wider text-text-muted mb-2">Competitive landscape</div>
        <p className="text-sm leading-relaxed text-text-muted">{narrative.competitiveLandscape}</p>
      </div>
    </div>
  );
}
