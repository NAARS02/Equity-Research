// Yahoo Finance unauthenticated endpoint client.
//
// Yahoo's fundamentals endpoint (quoteSummary) now requires a "crumb" + cookie pair.
// We fetch them lazily and cache for ~30 min. If crumb auth fails entirely, we
// degrade gracefully and return chart-only data with a warning.
//
// All endpoints called here are publicly used by finance.yahoo.com itself.

import { memo, cacheGet, cacheSet } from "./cache";
import { searchLocalIndex } from "./nseIndex";
import type {
  AnnualRow,
  CompanyData,
  KeyRatios,
  Peer,
  PricePoint,
  Quote,
  SearchResult,
} from "./types";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const HEADERS_BASE: HeadersInit = {
  "User-Agent": UA,
  Accept: "application/json,text/plain,*/*",
  "Accept-Language": "en-US,en;q=0.9",
};

// ---- Crumb / cookie management ----------------------------------------------

interface CrumbState {
  crumb: string;
  cookie: string;
  fetchedAt: number;
}
const CRUMB_KEY = "yahoo:crumb";
const CRUMB_TTL = 30 * 60 * 1000;

async function getCrumb(): Promise<CrumbState | null> {
  const cached = cacheGet<CrumbState>(CRUMB_KEY);
  if (cached) return cached;

  try {
    // Step 1: hit fc.yahoo.com to receive Set-Cookie (A1/A3)
    const cookieResp = await fetch("https://fc.yahoo.com", {
      headers: HEADERS_BASE,
      redirect: "manual",
    });
    const setCookie = cookieResp.headers.get("set-cookie");
    if (!setCookie) return null;
    // Take the first cookie name=value pair from each Set-Cookie segment
    const cookie = setCookie
      .split(/,(?=[^ ])/)
      .map((c) => c.split(";")[0].trim())
      .filter(Boolean)
      .join("; ");

    // Step 2: with that cookie, request crumb
    const crumbResp = await fetch("https://query2.finance.yahoo.com/v1/test/getcrumb", {
      headers: { ...HEADERS_BASE, Cookie: cookie },
    });
    if (!crumbResp.ok) return null;
    const crumb = (await crumbResp.text()).trim();
    if (!crumb || crumb.length > 64) return null;

    const state: CrumbState = { crumb, cookie, fetchedAt: Date.now() };
    cacheSet(CRUMB_KEY, state, CRUMB_TTL);
    return state;
  } catch {
    return null;
  }
}

async function fetchJson<T>(url: string, withCrumb = false): Promise<T | null> {
  try {
    let finalUrl = url;
    const headers: Record<string, string> = { ...(HEADERS_BASE as Record<string, string>) };

    if (withCrumb) {
      const crumb = await getCrumb();
      if (crumb) {
        headers.Cookie = crumb.cookie;
        finalUrl += (url.includes("?") ? "&" : "?") + "crumb=" + encodeURIComponent(crumb.crumb);
      }
    }

    const resp = await fetch(finalUrl, { headers, cache: "no-store" });
    if (!resp.ok) return null;
    return (await resp.json()) as T;
  } catch {
    return null;
  }
}

// ---- Search -----------------------------------------------------------------

interface YSearchResp {
  quotes?: Array<{
    symbol: string;
    shortname?: string;
    longname?: string;
    exchange?: string;
    quoteType?: string;
  }>;
}

export async function searchSymbols(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) return [];

  // Primary: curated NSE index (instant, reliable, ~270 names).
  // Yahoo's `/v1/finance/search` ranks mutual funds and US ADRs above the
  // actual Indian listing for queries like "kotak", "icici", "axis", so we
  // never trust it as the sole source.
  const local = searchLocalIndex(q, 8);
  if (local.length >= 3) {
    return local.map((e) => ({
      symbol: e.symbol,
      name: e.name,
      exchange: "NSI",
      type: "EQUITY",
    }));
  }

  const key = "yahoo:search:" + q.toLowerCase();
  const yahoo = await memo(key, 10 * 60 * 1000, async () => {
    const url =
      "https://query1.finance.yahoo.com/v1/finance/search?q=" +
      encodeURIComponent(q) +
      "&quotesCount=15&newsCount=0&listsCount=0&region=IN&lang=en-IN";
    const data = await fetchJson<YSearchResp>(url);
    if (!data?.quotes) return [] as SearchResult[];
    return data.quotes
      .filter((x) => x.symbol && (x.symbol.endsWith(".NS") || x.symbol.endsWith(".BO")))
      .filter((x) => x.quoteType === "EQUITY" || !x.quoteType)
      .map<SearchResult>((x) => ({
        symbol: x.symbol,
        name: x.longname || x.shortname || x.symbol,
        exchange: x.exchange || (x.symbol.endsWith(".NS") ? "NSI" : "BSE"),
        type: x.quoteType || "EQUITY",
      }));
  });

  // Merge local + yahoo, dedupe by base symbol (RELIANCE.NS == RELIANCE.BO).
  const seen = new Set<string>();
  const merged: SearchResult[] = [];
  for (const e of local) {
    const base = e.symbol.replace(/\.(NS|BO)$/i, "");
    seen.add(base);
    merged.push({ symbol: e.symbol, name: e.name, exchange: "NSI", type: "EQUITY" });
  }
  for (const e of yahoo) {
    const base = e.symbol.replace(/\.(NS|BO)$/i, "");
    if (seen.has(base)) continue;
    seen.add(base);
    merged.push(e);
  }
  return merged.slice(0, 10);
}

// ---- Quote (price + lightweight stats) --------------------------------------

interface YQuoteResp {
  quoteResponse?: {
    result?: Array<Record<string, unknown>>;
  };
}

function num(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "object" && v && "raw" in v) {
    const r = (v as { raw: unknown }).raw;
    if (typeof r === "number" && Number.isFinite(r)) return r;
  }
  return undefined;
}

function str(v: unknown): string | undefined {
  if (typeof v === "string") return v;
  return undefined;
}

async function fetchQuote(symbol: string): Promise<Quote | null> {
  const url =
    "https://query1.finance.yahoo.com/v7/finance/quote?symbols=" +
    encodeURIComponent(symbol);
  const data = await fetchJson<YQuoteResp>(url, true);
  const r = data?.quoteResponse?.result?.[0];
  if (!r) return null;
  return {
    symbol: str(r.symbol) || symbol,
    name: str(r.longName) || str(r.shortName) || symbol,
    exchange: str(r.fullExchangeName) || str(r.exchange) || "NSI",
    currency: str(r.currency) || "INR",
    price: num(r.regularMarketPrice) ?? 0,
    marketCap: num(r.marketCap) ?? 0,
    trailingPE: num(r.trailingPE),
    forwardPE: num(r.forwardPE),
    priceToBook: num(r.priceToBook),
    dividendYield: num(r.trailingAnnualDividendYield) ?? num(r.dividendYield),
    fiftyTwoWeekHigh: num(r.fiftyTwoWeekHigh),
    fiftyTwoWeekLow: num(r.fiftyTwoWeekLow),
    beta: num(r.beta),
    sharesOutstanding: num(r.sharesOutstanding),
  };
}

// ---- Chart (historical prices) ----------------------------------------------

interface YChartResp {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: { quote?: Array<{ close?: (number | null)[] }> };
    }>;
  };
}

async function fetchPrices(symbol: string): Promise<PricePoint[]> {
  const url =
    "https://query1.finance.yahoo.com/v8/finance/chart/" +
    encodeURIComponent(symbol) +
    "?range=5y&interval=1mo";
  const data = await fetchJson<YChartResp>(url);
  const r = data?.chart?.result?.[0];
  const ts = r?.timestamp || [];
  const closes = r?.indicators?.quote?.[0]?.close || [];
  const out: PricePoint[] = [];
  for (let i = 0; i < ts.length; i++) {
    const c = closes[i];
    if (c != null && Number.isFinite(c)) {
      out.push({ t: ts[i] * 1000, close: c });
    }
  }
  return out;
}

// ---- QuoteSummary (financials, balance sheet, cash flow, profile) -----------

interface YStatement {
  endDate?: { raw: number };
  // common keys we read
  totalRevenue?: { raw: number };
  costOfRevenue?: { raw: number };
  grossProfit?: { raw: number };
  ebitda?: { raw: number };
  operatingIncome?: { raw: number };
  netIncome?: { raw: number };

  totalAssets?: { raw: number };
  totalLiab?: { raw: number };
  totalStockholderEquity?: { raw: number };
  shortLongTermDebt?: { raw: number };
  longTermDebt?: { raw: number };
  cash?: { raw: number };

  totalCashFromOperatingActivities?: { raw: number };
  capitalExpenditures?: { raw: number };
}

interface YQuoteSummaryResp {
  quoteSummary?: {
    result?: Array<{
      assetProfile?: {
        sector?: string;
        industry?: string;
        longBusinessSummary?: string;
      };
      summaryDetail?: Record<string, unknown>;
      defaultKeyStatistics?: Record<string, unknown>;
      financialData?: Record<string, unknown>;
      incomeStatementHistory?: { incomeStatementHistory?: YStatement[] };
      balanceSheetHistory?: { balanceSheetStatements?: YStatement[] };
      cashflowStatementHistory?: { cashflowStatements?: YStatement[] };
    }>;
  };
}

async function fetchSummary(symbol: string) {
  const modules = [
    "assetProfile",
    "summaryDetail",
    "defaultKeyStatistics",
    "financialData",
    "incomeStatementHistory",
    "balanceSheetHistory",
    "cashflowStatementHistory",
  ].join(",");
  const url =
    "https://query2.finance.yahoo.com/v10/finance/quoteSummary/" +
    encodeURIComponent(symbol) +
    "?modules=" +
    modules;
  const data = await fetchJson<YQuoteSummaryResp>(url, true);
  return data?.quoteSummary?.result?.[0] || null;
}

// Build merged annual rows: align income / balance / cashflow by fiscal year end.
function mergeAnnual(summary: NonNullable<Awaited<ReturnType<typeof fetchSummary>>>): AnnualRow[] {
  const inc = summary.incomeStatementHistory?.incomeStatementHistory || [];
  const bs = summary.balanceSheetHistory?.balanceSheetStatements || [];
  const cf = summary.cashflowStatementHistory?.cashflowStatements || [];

  const byYear = new Map<string, AnnualRow>();

  function key(s: YStatement): string | null {
    if (!s.endDate?.raw) return null;
    return new Date(s.endDate.raw * 1000).toISOString();
  }

  for (const s of inc) {
    const k = key(s);
    if (!k) continue;
    const row: AnnualRow = byYear.get(k) || { fiscalYearEnd: k };
    row.revenue = s.totalRevenue?.raw;
    row.costOfRevenue = s.costOfRevenue?.raw;
    row.grossProfit = s.grossProfit?.raw;
    row.ebitda = s.ebitda?.raw;
    row.operatingIncome = s.operatingIncome?.raw;
    row.netIncome = s.netIncome?.raw;
    byYear.set(k, row);
  }

  for (const s of bs) {
    const k = key(s);
    if (!k) continue;
    const row: AnnualRow = byYear.get(k) || { fiscalYearEnd: k };
    row.totalAssets = s.totalAssets?.raw;
    row.totalLiabilities = s.totalLiab?.raw;
    row.totalEquity = s.totalStockholderEquity?.raw;
    const shortDebt = s.shortLongTermDebt?.raw ?? 0;
    const longDebt = s.longTermDebt?.raw ?? 0;
    if (shortDebt || longDebt) row.totalDebt = shortDebt + longDebt;
    row.cash = s.cash?.raw;
    byYear.set(k, row);
  }

  for (const s of cf) {
    const k = key(s);
    if (!k) continue;
    const row: AnnualRow = byYear.get(k) || { fiscalYearEnd: k };
    row.operatingCashFlow = s.totalCashFromOperatingActivities?.raw;
    row.capex = s.capitalExpenditures?.raw;
    if (row.operatingCashFlow != null && row.capex != null) {
      // capex is reported as negative; FCF = OCF + capex
      row.freeCashFlow = row.operatingCashFlow + row.capex;
    }
    byYear.set(k, row);
  }

  return Array.from(byYear.values()).sort(
    (a, b) => new Date(b.fiscalYearEnd).getTime() - new Date(a.fiscalYearEnd).getTime()
  );
}

function computeRatios(quote: Quote, annual: AnnualRow[], summary: Record<string, unknown> | null): KeyRatios {
  const latest = annual[0];
  const fd = (summary as { financialData?: Record<string, unknown> } | null)?.financialData;
  const dks = (summary as { defaultKeyStatistics?: Record<string, unknown> } | null)?.defaultKeyStatistics;

  const r: KeyRatios = {
    pe: quote.trailingPE,
    pb: quote.priceToBook,
    dividendYield: quote.dividendYield,
    roe: num(fd?.returnOnEquity),
    debtToEquity: num(fd?.debtToEquity) ? (num(fd?.debtToEquity)! / 100) : undefined,
    currentRatio: num(fd?.currentRatio),
    ebitdaMargin: num(fd?.ebitdaMargins),
    netMargin: num(fd?.profitMargins),
  };

  // ROCE = EBIT / (Total Assets - Current Liabilities). Approximate using EBITDA & equity+debt.
  if (latest?.operatingIncome != null && latest.totalEquity != null && latest.totalDebt != null) {
    const capitalEmployed = latest.totalEquity + latest.totalDebt;
    if (capitalEmployed > 0) {
      r.roce = latest.operatingIncome / capitalEmployed;
    }
  }

  // Fallback for ROE if not in summary
  if (r.roe == null && latest?.netIncome != null && latest.totalEquity && latest.totalEquity > 0) {
    r.roe = latest.netIncome / latest.totalEquity;
  }

  // Fallback margins
  if (r.netMargin == null && latest?.netIncome != null && latest.revenue && latest.revenue > 0) {
    r.netMargin = latest.netIncome / latest.revenue;
  }
  if (r.ebitdaMargin == null && latest?.ebitda != null && latest.revenue && latest.revenue > 0) {
    r.ebitdaMargin = latest.ebitda / latest.revenue;
  }

  // void to silence unused dks
  void dks;
  return r;
}

// ---- Peers ------------------------------------------------------------------

// Sector/industry-based peer suggestions for Indian large/mid caps.
// Yahoo's recommendation API is unreliable; we curate a small map and fall back
// to a sector basket. Peer list is intentionally small (3–5).
const PEER_MAP: Record<string, string[]> = {
  "RELIANCE.NS": ["ONGC.NS", "BPCL.NS", "IOC.NS", "GAIL.NS"],
  "TCS.NS": ["INFY.NS", "WIPRO.NS", "HCLTECH.NS", "TECHM.NS"],
  "INFY.NS": ["TCS.NS", "WIPRO.NS", "HCLTECH.NS", "TECHM.NS"],
  "WIPRO.NS": ["TCS.NS", "INFY.NS", "HCLTECH.NS", "TECHM.NS"],
  "HCLTECH.NS": ["TCS.NS", "INFY.NS", "WIPRO.NS", "TECHM.NS"],
  "HDFCBANK.NS": ["ICICIBANK.NS", "AXISBANK.NS", "KOTAKBANK.NS", "SBIN.NS"],
  "ICICIBANK.NS": ["HDFCBANK.NS", "AXISBANK.NS", "KOTAKBANK.NS", "SBIN.NS"],
  "SBIN.NS": ["HDFCBANK.NS", "ICICIBANK.NS", "AXISBANK.NS", "BANKBARODA.NS"],
  "ITC.NS": ["HINDUNILVR.NS", "NESTLEIND.NS", "BRITANNIA.NS", "DABUR.NS"],
  "HINDUNILVR.NS": ["ITC.NS", "NESTLEIND.NS", "BRITANNIA.NS", "DABUR.NS"],
  "MARUTI.NS": ["TATAMOTORS.NS", "M&M.NS", "BAJAJ-AUTO.NS", "EICHERMOT.NS"],
  "TATAMOTORS.NS": ["MARUTI.NS", "M&M.NS", "BAJAJ-AUTO.NS", "EICHERMOT.NS"],
  "BHARTIARTL.NS": ["IDEA.NS", "RCOM.NS"],
  "ASIANPAINT.NS": ["BERGEPAINT.NS", "PIDILITIND.NS", "KANSAINER.NS"],
  "LT.NS": ["GMRINFRA.NS", "IRB.NS", "SIEMENS.NS", "ABB.NS"],
  "SUNPHARMA.NS": ["DRREDDY.NS", "CIPLA.NS", "DIVISLAB.NS", "LUPIN.NS"],
};

async function fetchPeers(symbol: string): Promise<Peer[]> {
  const list = PEER_MAP[symbol] || [];
  if (list.length === 0) return [];
  const url =
    "https://query1.finance.yahoo.com/v7/finance/quote?symbols=" +
    encodeURIComponent(list.join(","));
  const data = await fetchJson<YQuoteResp>(url, true);
  const rows = data?.quoteResponse?.result || [];
  return rows.map<Peer>((r) => ({
    symbol: str(r.symbol) || "",
    name: str(r.shortName) || str(r.longName) || str(r.symbol) || "",
    marketCap: num(r.marketCap),
    pe: num(r.trailingPE),
    evToEbitda: num(r.enterpriseToEbitda),
    priceToBook: num(r.priceToBook),
  }));
}

// ---- Public: full company bundle --------------------------------------------

export async function getCompanyData(symbol: string): Promise<CompanyData | null> {
  const sym = symbol.toUpperCase();
  const key = "yahoo:company:" + sym;
  return memo(key, 15 * 60 * 1000, async () => {
    const [quote, prices, summary, peers] = await Promise.all([
      fetchQuote(sym),
      fetchPrices(sym),
      fetchSummary(sym),
      fetchPeers(sym),
    ]);

    if (!quote && !summary) return null;

    const warnings: string[] = [];
    let annual: AnnualRow[] = [];
    let ratios: KeyRatios = {};

    if (summary) {
      annual = mergeAnnual(summary);
      // assetProfile gives sector/industry on the quote
      if (quote && summary.assetProfile) {
        quote.sector = summary.assetProfile.sector;
        quote.industry = summary.assetProfile.industry;
      }
      ratios = computeRatios(quote!, annual, summary as unknown as Record<string, unknown>);
    } else {
      warnings.push("Detailed financials unavailable from Yahoo Finance — showing price data only.");
    }

    if (prices.length === 0) {
      warnings.push("Price history unavailable for this symbol.");
    }

    return {
      quote: quote || {
        symbol: sym,
        name: sym,
        exchange: sym.endsWith(".NS") ? "NSI" : "BSE",
        currency: "INR",
        price: 0,
        marketCap: 0,
      },
      prices,
      annual,
      ratios,
      peers,
      fetchedAt: Date.now(),
      warnings,
    };
  });
}
