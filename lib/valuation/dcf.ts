// Discounted Cash Flow valuation.
//
// Intrinsic equity value = PV(explicit FCF) + PV(terminal value) + cash - debt
// Per-share = equity value / shares outstanding
//
// Terminal value uses Gordon Growth: TV = FCF_n * (1 + g) / (wacc - g)
// All math is transparent; assumptions surface to the UI.

import type { AnnualRow, Quote } from "../types";
import type { ForecastRow } from "./projections";

export interface DCFInputs {
  wacc: number;              // discount rate, fraction
  terminalGrowth: number;    // perpetual growth, fraction
  netDebt: number;           // total debt - cash, INR raw
  sharesOutstanding: number;
}

export interface DCFOutput {
  pvExplicit: number;        // PV of explicit-period FCF
  pvTerminal: number;        // PV of terminal value
  enterpriseValue: number;
  equityValue: number;
  intrinsicPerShare: number;
  // Trace for transparency
  discountFactors: number[];
  pvByYear: number[];
  terminalValue: number;
  inputs: DCFInputs;
}

export function buildDCFInputsFromCompany(
  quote: Quote,
  annual: AnnualRow[]
): DCFInputs {
  const latest = annual[0] || {};
  const debt = latest.totalDebt ?? 0;
  const cash = latest.cash ?? 0;
  const netDebt = debt - cash;

  // WACC heuristic: 10% baseline, +0.5% per beta-unit > 1.0 if beta available.
  const beta = quote.beta ?? 1.0;
  const wacc = 0.10 + Math.max(0, beta - 1.0) * 0.005;

  return {
    wacc: Math.max(0.07, Math.min(0.18, wacc)),
    terminalGrowth: 0.04, // long-run India nominal GDP growth proxy
    netDebt,
    sharesOutstanding: quote.sharesOutstanding ?? 0,
  };
}

export function runDCF(forecast: ForecastRow[], inputs: DCFInputs): DCFOutput {
  if (forecast.length === 0 || inputs.wacc <= inputs.terminalGrowth) {
    // Defensive: avoid divide-by-zero / negative terminal denominator.
    return {
      pvExplicit: 0,
      pvTerminal: 0,
      enterpriseValue: 0,
      equityValue: 0,
      intrinsicPerShare: 0,
      discountFactors: [],
      pvByYear: [],
      terminalValue: 0,
      inputs,
    };
  }

  const { wacc, terminalGrowth, netDebt, sharesOutstanding } = inputs;
  const discountFactors: number[] = [];
  const pvByYear: number[] = [];
  let pvExplicit = 0;

  for (let i = 0; i < forecast.length; i++) {
    const t = i + 1;
    const df = 1 / Math.pow(1 + wacc, t);
    const pv = forecast[i].fcf * df;
    discountFactors.push(df);
    pvByYear.push(pv);
    pvExplicit += pv;
  }

  const lastFCF = forecast[forecast.length - 1].fcf;
  const terminalValue = (lastFCF * (1 + terminalGrowth)) / (wacc - terminalGrowth);
  const pvTerminal = terminalValue * discountFactors[discountFactors.length - 1];

  const enterpriseValue = pvExplicit + pvTerminal;
  const equityValue = enterpriseValue - netDebt;
  const intrinsicPerShare = sharesOutstanding > 0 ? equityValue / sharesOutstanding : 0;

  return {
    pvExplicit,
    pvTerminal,
    enterpriseValue,
    equityValue,
    intrinsicPerShare,
    discountFactors,
    pvByYear,
    terminalValue,
    inputs,
  };
}

export type Verdict = "Undervalued" | "Fair" | "Overvalued" | "Insufficient data";

export function verdictFor(intrinsic: number, market: number): Verdict {
  if (!intrinsic || !market || intrinsic <= 0 || market <= 0) return "Insufficient data";
  const upside = (intrinsic - market) / market;
  if (upside > 0.15) return "Undervalued";
  if (upside < -0.15) return "Overvalued";
  return "Fair";
}
