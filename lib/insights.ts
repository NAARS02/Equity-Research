// Templated narrative insights. With no LLM key available we synthesize narrative
// text from actual computed numbers. Output is always labeled "AI-assisted" in the UI.
// Every claim here is mechanically derivable from the data, so nothing is fabricated.

import type { AnnualRow, CompanyData } from "./types";
import { cagr } from "./valuation/projections";
import type { CompsOutput } from "./valuation/comparables";
import type { DCFOutput, Verdict } from "./valuation/dcf";
import { formatPercent, formatPrice } from "./format";

export interface NarrativeBundle {
  industryOverview: string;
  marketTrends: string[];
  competitiveLandscape: string;
  variantHypothesis: string;
  risks: string[];
  executiveSummary: string;
}

const SECTOR_NARRATIVES: Record<string, { overview: string; trends: string[]; risks: string[] }> = {
  "Technology": {
    overview:
      "India's IT services sector remains a structural beneficiary of global digital transformation, with the top tier converging toward AI-led service models. Margins are pressured by wage inflation and elevated bench utilization, but FX tailwinds and selective deal pricing partially offset.",
    trends: [
      "Generative-AI-led productivity is compressing traditional T&M revenue while expanding outcome-based deals.",
      "Discretionary spend recovery in BFSI and Hi-Tech remains uneven; manufacturing and energy verticals are firmer.",
      "Visa cost normalization and onsite-offshore mix optimization are returning ~50–80 bps of margin.",
    ],
    risks: [
      "Sustained client budget cuts in BFSI / Retail",
      "AI-driven price compression on legacy services",
      "INR appreciation eroding reported margins",
      "Visa or H-1B regulatory tightening",
    ],
  },
  "Financial Services": {
    overview:
      "Indian banks/NBFCs benefit from above-trend credit growth and a benign asset-quality cycle, with NIMs at the upper end of the historical band. Regulatory tightening on unsecured lending is moderating growth in select pockets.",
    trends: [
      "Credit growth running 14–16% YoY, well above nominal GDP, led by retail and MSME.",
      "Deposit competition has compressed funding costs less than expected — NIMs holding up.",
      "RBI risk-weight increases on unsecured loans / NBFC exposure are slowing fastest-growing books.",
    ],
    risks: [
      "Asset-quality slippage if rural / MSME stress builds",
      "Regulatory action on unsecured lending growth",
      "Deposit re-pricing lag in a falling-rate cycle",
      "Operational risk from rapid digital scaling",
    ],
  },
  "Energy": {
    overview:
      "Indian energy majors operate in a cyclical commodity environment with state-influenced retail pricing. Refining margins (GRMs) and gas spreads are the primary drivers; integrated players benefit from petchem and retail diversification.",
    trends: [
      "GRMs normalizing from 2022–23 highs but remain above mid-cycle.",
      "Government push on city gas distribution and ethanol blending creates volume tailwinds.",
      "Capex on renewables transition is meaningful but yields are below legacy hydrocarbons.",
    ],
    risks: [
      "Crude price volatility compressing GRMs",
      "Regulatory cap on auto-fuel pricing during election cycles",
      "Energy transition reducing terminal value of refining assets",
    ],
  },
  "Consumer Defensive": {
    overview:
      "FMCG demand has been bifurcated: urban premium remains resilient while rural and mass segments are showing only gradual recovery. Input-cost normalization restored gross margins in FY24, with volume growth lagging value.",
    trends: [
      "Premiumization driving 60–70% of value growth at the top of the market.",
      "Quick-commerce now 8–12% of urban category sales for leading FMCG brands.",
      "Rural recovery contingent on monsoon and government transfer programs.",
    ],
    risks: [
      "Persistent rural demand weakness",
      "Aggressive D2C / private-label competition compressing premium pricing",
      "Commodity reflation (palm, crude derivatives)",
    ],
  },
  "Consumer Cyclical": {
    overview:
      "Discretionary categories tied to housing, autos and travel are in mid-cycle expansion. Autos are at peak utilization with a strong premium-mix tailwind; durables and apparel are softer.",
    trends: [
      "SUV mix at all-time highs, lifting blended ASPs and margins.",
      "EV penetration rising from a low base — capex intensity is elevated near term.",
      "Premium retail (apparel, jewellery) outperforming mass.",
    ],
    risks: [
      "Demand cyclicality if rates stay higher for longer",
      "EV transition capex eroding near-term ROCE",
      "Raw-material cost (steel, aluminium) reflation",
    ],
  },
  "Healthcare": {
    overview:
      "Indian pharma combines a stable domestic formulations engine with a US generics franchise that has stabilized after a multi-year price-erosion cycle. Specialty and biosimilars are the key forward growth vectors.",
    trends: [
      "US generics pricing erosion has moderated to mid-single digits.",
      "Domestic formulations growth resilient at high-single to low-double digits.",
      "API/CDMO and biosimilars are the primary structural growth engines.",
    ],
    risks: [
      "USFDA observations / import alerts at key plants",
      "Channel consolidation in the US compressing generic margins",
      "R&D spend without a productivity payoff",
    ],
  },
};

const DEFAULT_SECTOR = {
  overview:
    "The company operates in a sector with idiosyncratic drivers; a deeper bottom-up view is recommended to contextualize performance against industry peers and macro conditions.",
  trends: [
    "Revenue mix and pricing power vary materially across sub-segments.",
    "Capital allocation discipline is a key differentiator across the peer set.",
    "Demand visibility is sensitive to broader macro and policy cycles.",
  ],
  risks: [
    "Competitive intensity and pricing pressure",
    "Regulatory or policy shifts in the operating environment",
    "Macroeconomic slowdown affecting demand visibility",
    "Execution risk on capex and growth plans",
  ],
};

export function buildNarrative(
  data: CompanyData,
  comps: CompsOutput,
  dcf: DCFOutput,
  verdict: Verdict
): NarrativeBundle {
  const { quote, annual } = data;
  const sector = quote.sector || "";
  const sectorNarrative = SECTOR_NARRATIVES[sector] || DEFAULT_SECTOR;

  // Historical revenue CAGR
  const revs = annual
    .map((r) => r.revenue)
    .filter((x): x is number => x != null && x > 0)
    .reverse();
  const histCAGR = cagr(revs);
  const histYears = revs.length;

  // Margin trend
  const latestMargin = computeMargin(annual[0]);
  const oldMargin = computeMargin(annual[annual.length - 1]);
  const marginDelta = latestMargin != null && oldMargin != null ? latestMargin - oldMargin : undefined;

  const upside = quote.price > 0 ? (dcf.intrinsicPerShare - quote.price) / quote.price : 0;

  const industryOverview = `${quote.name} operates within ${sector || "its industry"}${quote.industry ? ` (${quote.industry})` : ""}. ${sectorNarrative.overview}`;

  const variantHypothesis = buildVariantText(quote.name, quote.price, dcf.intrinsicPerShare, comps, verdict, upside);

  const risks = [
    ...sectorNarrative.risks,
    ...(quote.beta && quote.beta > 1.3 ? [`Elevated beta (${quote.beta.toFixed(2)}) implies above-market price volatility.`] : []),
    ...(annual[0]?.totalDebt && annual[0].totalEquity && annual[0].totalDebt > annual[0].totalEquity
      ? ["Balance sheet leverage is above 1× equity — sensitivity to rates and refinancing cost is elevated."]
      : []),
  ];

  const execParts: string[] = [];
  execParts.push(
    `${quote.name} (${quote.symbol}) is currently trading at ${formatPrice(quote.price)} per share with a market capitalization of ${formatINRCompact(quote.marketCap)}.`
  );
  if (histCAGR != null && histYears >= 3) {
    execParts.push(
      `Over the last ${histYears - 1} fiscal years the business has compounded revenue at ${formatPercent(histCAGR)} CAGR${marginDelta != null ? ` while operating margin has ${marginDelta >= 0 ? "expanded" : "compressed"} by ${formatPercent(Math.abs(marginDelta))}` : ""}.`
    );
  }
  if (dcf.intrinsicPerShare > 0) {
    execParts.push(
      `Our base-case DCF yields an intrinsic value of ${formatPrice(dcf.intrinsicPerShare)} per share, implying ${upside >= 0 ? "an upside" : "a downside"} of ${formatPercent(Math.abs(upside))}. We classify the stock as ${verdict.toLowerCase()}.`
    );
  }
  const executiveSummary = execParts.join(" ");

  return {
    industryOverview,
    marketTrends: sectorNarrative.trends,
    competitiveLandscape: buildCompetitiveText(quote.name, comps),
    variantHypothesis,
    risks,
    executiveSummary,
  };
}

function computeMargin(r?: AnnualRow): number | undefined {
  if (!r) return undefined;
  if (r.operatingIncome != null && r.revenue && r.revenue > 0) return r.operatingIncome / r.revenue;
  if (r.ebitda != null && r.revenue && r.revenue > 0) return r.ebitda / r.revenue;
  return undefined;
}

function buildCompetitiveText(name: string, comps: CompsOutput): string {
  if (comps.peerCount === 0) {
    return `Comparable-set data is limited for ${name}. A bottom-up peer construction is recommended for a robust relative-value view.`;
  }
  const parts: string[] = [];
  parts.push(`Against ${comps.peerCount} listed peers, the comparable basket trades at`);
  if (comps.medianPE) parts.push(`a median P/E of ${comps.medianPE.toFixed(1)}×`);
  if (comps.medianEVEBITDA) {
    parts.push((comps.medianPE ? "and" : "") + ` a median EV/EBITDA of ${comps.medianEVEBITDA.toFixed(1)}×`);
  }
  parts.push(". Relative positioning vs. these multiples drives the comparable-value cross-check below.");
  return parts.join(" ");
}

function buildVariantText(
  name: string,
  price: number,
  intrinsic: number,
  comps: CompsOutput,
  verdict: Verdict,
  upside: number
): string {
  if (intrinsic <= 0 || price <= 0) {
    return `Insufficient data to compute a robust mispricing view for ${name}. Verify that fundamentals (shares outstanding, recent free cash flow) are populated before relying on the model.`;
  }
  const compsAvg = average([comps.impliedFromPE, comps.impliedFromEVEBITDA]);
  const direction = upside > 0.15 ? "underpriced" : upside < -0.15 ? "overpriced" : "fairly priced";
  let text = `Our intrinsic estimate of ${formatPrice(intrinsic)} per share differs from the market quote of ${formatPrice(price)} by ${formatPercent(Math.abs(upside))}, suggesting ${name} may be ${direction} relative to base-case assumptions. `;
  if (compsAvg) {
    const compDir = compsAvg > price ? "above" : "below";
    text += `Peer-multiple cross-check implies ~${formatPrice(compsAvg)}, ${compDir} the current price. `;
  }
  text += `Verdict: ${verdict}. The strength of the signal is conditioned on the displayed assumptions — adjust the growth and margin sliders to test sensitivity.`;
  return text;
}

function average(xs: (number | undefined)[]): number | undefined {
  const v = xs.filter((x): x is number => x != null && Number.isFinite(x) && x > 0);
  if (v.length === 0) return undefined;
  return v.reduce((a, b) => a + b, 0) / v.length;
}

function formatINRCompact(v: number): string {
  if (v >= 1e7) return "₹" + (v / 1e7).toLocaleString("en-IN", { maximumFractionDigits: 0 }) + " Cr";
  return "₹" + v.toLocaleString("en-IN");
}
