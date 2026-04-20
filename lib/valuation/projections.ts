// Revenue & FCF projection engine.
// Inputs: historical annuals + user assumptions. Outputs: 5y forecast.

import type { AnnualRow } from "../types";

export interface Assumptions {
  revenueGrowth: number;     // fraction, e.g. 0.12 = 12% YoY for forecast horizon
  ebitdaMargin: number;      // fraction
  taxRate: number;           // fraction
  capexPctRevenue: number;   // capex as % of revenue (positive number)
  wcPctRevenue: number;      // incremental working capital as % of incremental revenue
  daPctRevenue: number;      // depreciation & amortization as % of revenue
  forecastYears: number;     // horizon, default 5
}

export interface ForecastRow {
  year: number;              // calendar year of FY end
  revenue: number;
  ebitda: number;
  ebit: number;              // EBIT = EBITDA - D&A
  taxes: number;
  nopat: number;             // EBIT * (1 - t)
  da: number;
  capex: number;
  changeWC: number;
  fcf: number;               // NOPAT + D&A - capex - ΔWC
}

// Compute compound annual growth rate from a numeric series, oldest first.
export function cagr(series: number[]): number | undefined {
  const filtered = series.filter((x) => Number.isFinite(x) && x > 0);
  if (filtered.length < 2) return undefined;
  const first = filtered[0];
  const last = filtered[filtered.length - 1];
  const periods = filtered.length - 1;
  return Math.pow(last / first, 1 / periods) - 1;
}

// Derive a sensible default growth rate from the last N annuals (most-recent-first input).
export function defaultGrowthFromHistory(annual: AnnualRow[]): number {
  const revs = annual
    .map((r) => r.revenue)
    .filter((x): x is number => x != null && Number.isFinite(x) && x > 0)
    .reverse(); // oldest → newest for CAGR
  const g = cagr(revs);
  if (g == null) return 0.10;
  // Clamp to sane long-run band: -5% to +25%
  return Math.max(-0.05, Math.min(0.25, g));
}

export function defaultEbitdaMargin(annual: AnnualRow[]): number {
  const margins: number[] = [];
  for (const r of annual.slice(0, 5)) {
    if (r.ebitda != null && r.revenue && r.revenue > 0) {
      margins.push(r.ebitda / r.revenue);
    }
  }
  if (margins.length === 0) return 0.18;
  const avg = margins.reduce((a, b) => a + b, 0) / margins.length;
  return Math.max(0.02, Math.min(0.6, avg));
}

export function defaultCapexPct(annual: AnnualRow[]): number {
  const ratios: number[] = [];
  for (const r of annual.slice(0, 5)) {
    if (r.capex != null && r.revenue && r.revenue > 0) {
      ratios.push(Math.abs(r.capex) / r.revenue);
    }
  }
  if (ratios.length === 0) return 0.05;
  const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
  return Math.max(0.005, Math.min(0.25, avg));
}

export function defaultDAPct(annual: AnnualRow[]): number {
  // Approximation: D&A ≈ EBITDA - EBIT (operating income)
  const ratios: number[] = [];
  for (const r of annual.slice(0, 5)) {
    if (r.ebitda != null && r.operatingIncome != null && r.revenue && r.revenue > 0) {
      const da = r.ebitda - r.operatingIncome;
      if (da > 0) ratios.push(da / r.revenue);
    }
  }
  if (ratios.length === 0) return 0.04;
  const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
  return Math.max(0.005, Math.min(0.20, avg));
}

export function buildDefaultAssumptions(annual: AnnualRow[]): Assumptions {
  return {
    revenueGrowth: defaultGrowthFromHistory(annual),
    ebitdaMargin: defaultEbitdaMargin(annual),
    taxRate: 0.25, // current Indian corporate tax rate (≈ 25.17% effective)
    capexPctRevenue: defaultCapexPct(annual),
    wcPctRevenue: 0.05,
    daPctRevenue: defaultDAPct(annual),
    forecastYears: 5,
  };
}

// Project FCF for the next `forecastYears` starting from latest annual revenue.
export function projectFCF(annual: AnnualRow[], a: Assumptions): ForecastRow[] {
  const latest = annual[0];
  if (!latest?.revenue) return [];
  const baseYear = new Date(latest.fiscalYearEnd).getFullYear();

  const out: ForecastRow[] = [];
  let prevRevenue = latest.revenue;

  for (let i = 1; i <= a.forecastYears; i++) {
    const revenue = prevRevenue * (1 + a.revenueGrowth);
    const ebitda = revenue * a.ebitdaMargin;
    const da = revenue * a.daPctRevenue;
    const ebit = ebitda - da;
    const taxes = Math.max(0, ebit) * a.taxRate;
    const nopat = ebit - taxes;
    const capex = revenue * a.capexPctRevenue;
    const changeWC = (revenue - prevRevenue) * a.wcPctRevenue;
    const fcf = nopat + da - capex - changeWC;

    out.push({
      year: baseYear + i,
      revenue,
      ebitda,
      ebit,
      taxes,
      nopat,
      da,
      capex,
      changeWC,
      fcf,
    });
    prevRevenue = revenue;
  }
  return out;
}
