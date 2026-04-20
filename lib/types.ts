// Shared domain types for AlphaLens India.
// All monetary values are stored in INR (rupees, not crore) as plain numbers
// unless explicitly suffixed _cr (crore). Formatters in lib/format.ts handle display.

export interface SearchResult {
  symbol: string;        // e.g. "RELIANCE.NS"
  name: string;          // e.g. "Reliance Industries Limited"
  exchange: string;      // "NSI" | "BSE"
  type: string;          // "EQUITY"
}

export interface PricePoint {
  t: number;             // unix ms
  close: number;         // INR per share
}

export interface Quote {
  symbol: string;
  name: string;
  exchange: string;
  sector?: string;
  industry?: string;
  currency: string;      // expected "INR"
  price: number;
  marketCap: number;     // INR (raw, not crore)
  trailingPE?: number;
  forwardPE?: number;
  priceToBook?: number;
  dividendYield?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  beta?: number;
  sharesOutstanding?: number;
}

// Annual financial line items (in INR raw, normalized to most-recent-first by yahoo)
export interface AnnualRow {
  fiscalYearEnd: string; // ISO date
  revenue?: number;
  costOfRevenue?: number;
  grossProfit?: number;
  ebitda?: number;
  operatingIncome?: number;
  netIncome?: number;
  // Balance sheet
  totalAssets?: number;
  totalLiabilities?: number;
  totalEquity?: number;
  totalDebt?: number;
  cash?: number;
  // Cash flow
  operatingCashFlow?: number;
  capex?: number;
  freeCashFlow?: number;
}

export interface KeyRatios {
  pe?: number;
  pb?: number;
  roe?: number;          // fraction (0.18 = 18%)
  roce?: number;
  debtToEquity?: number;
  currentRatio?: number;
  ebitdaMargin?: number;
  netMargin?: number;
  dividendYield?: number;
}

export interface Peer {
  symbol: string;
  name: string;
  marketCap?: number;
  pe?: number;
  evToEbitda?: number;
  priceToBook?: number;
}

export interface CompanyData {
  quote: Quote;
  prices: PricePoint[];        // 5y monthly
  annual: AnnualRow[];         // most recent first
  ratios: KeyRatios;
  peers: Peer[];
  fetchedAt: number;
  warnings: string[];          // user-visible data caveats
}
