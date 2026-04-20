"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { CompanyData } from "@/lib/types";
import { useAssumptions } from "@/store/assumptions";
import { buildDefaultAssumptions } from "@/lib/valuation/projections";
import { formatINR, formatPercent, formatPrice } from "@/lib/format";
import { Card, Stat } from "./ui/Card";
import { DashboardSkeleton } from "./ui/Skeleton";
import { SearchBar } from "./SearchBar";
import { PriceChart } from "./PriceChart";
import { FinancialsCharts } from "./FinancialsCharts";
import { RatiosGrid } from "./RatiosGrid";
import { AssumptionSliders } from "./AssumptionSliders";
import { ValuationPanel } from "./ValuationPanel";
import { IndustryAnalysis } from "./IndustryAnalysis";
import { VariantView } from "./VariantView";
import { Risks } from "./Risks";
import { PeerTable } from "./PeerTable";
import { ReportButton } from "./ReportButton";

export function DashboardClient({ symbol }: { symbol: string }) {
  const [data, setData] = useState<CompanyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const setBase = useAssumptions((s) => s.setBase);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError(null);
    fetch(`/api/company/${encodeURIComponent(symbol)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(r.status === 404 ? "Company not found" : `Server error (${r.status})`);
        return r.json();
      })
      .then((d: CompanyData) => {
        if (cancelled) return;
        setData(d);
        setBase(buildDefaultAssumptions(d.annual));
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [symbol, setBase]);

  if (error) return <ErrorState message={error} />;
  if (!data) return <LoadingState symbol={symbol} />;

  return <Dashboard data={data} />;
}

function LoadingState({ symbol }: { symbol: string }) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <Header />
      <div className="mt-8 flex items-center gap-3 text-text-muted text-sm">
        <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        Loading {symbol}…
      </div>
      <div className="mt-6">
        <DashboardSkeleton />
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <Header />
      <Card className="mt-8">
        <div className="text-center py-8">
          <div className="text-2xl font-semibold mb-2">Couldn’t load this company</div>
          <p className="text-text-muted">{message}</p>
          <Link href="/" className="inline-block mt-6 text-accent hover:underline">
            ← Back to search
          </Link>
        </div>
      </Card>
    </div>
  );
}

function Dashboard({ data }: { data: CompanyData }) {
  const { quote, prices, annual, ratios, peers, warnings } = data;

  const priceChange = useMemo(() => {
    if (prices.length < 2) return { abs: 0, pct: 0 };
    const first = prices[0].close;
    const last = prices[prices.length - 1].close;
    return { abs: last - first, pct: (last - first) / first };
  }, [prices]);

  const fiftyTwoWeekRange = quote.fiftyTwoWeekHigh && quote.fiftyTwoWeekLow
    ? `${formatPrice(quote.fiftyTwoWeekLow)} – ${formatPrice(quote.fiftyTwoWeekHigh)}`
    : "—";

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <Header />

      {/* Hero */}
      <section className="mt-8 flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[11px] uppercase tracking-widest text-text-muted font-mono">{quote.symbol}</span>
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-border-subtle rounded text-text-muted">
              {quote.exchange === "NSI" ? "NSE" : quote.exchange}
            </span>
            {quote.sector && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-border-subtle rounded text-text-muted">
                {quote.sector}
              </span>
            )}
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight">{quote.name}</h1>
          {quote.industry && <div className="text-sm text-text-muted mt-1">{quote.industry}</div>}
        </div>
        <ReportButton symbol={quote.symbol} />
      </section>

      {warnings.length > 0 && (
        <div className="mt-6 p-3 border border-accent/30 bg-accent/5 rounded text-xs text-accent">
          {warnings.join(" · ")}
        </div>
      )}

      {/* Snapshot stats */}
      <section className="mt-8 card p-5">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          <Stat
            label="Last price"
            value={formatPrice(quote.price)}
            sub={
              prices.length >= 2
                ? `${priceChange.pct >= 0 ? "▲" : "▼"} ${formatPercent(priceChange.pct)} 5y`
                : undefined
            }
            tone={priceChange.pct >= 0 ? "positive" : "negative"}
          />
          <Stat label="Market cap" value={formatINR(quote.marketCap)} />
          <Stat label="P/E (TTM)" value={ratios.pe ? ratios.pe.toFixed(1) + "×" : "—"} />
          <Stat label="ROE" value={formatPercent(ratios.roe)} />
          <Stat label="52W range" value={fiftyTwoWeekRange} />
        </div>
      </section>

      {/* Price + ratios */}
      <section className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Price history" subtitle="5-year monthly close" className="lg:col-span-2">
          <PriceChart prices={prices} />
        </Card>
        <Card title="Key ratios" subtitle="Trailing twelve months">
          <RatiosGrid ratios={ratios} />
        </Card>
      </section>

      {/* Financials */}
      <section className="mt-6">
        <Card title="Financial trends" subtitle="Up to ten fiscal years (₹ crore)">
          <FinancialsCharts annual={annual} />
        </Card>
      </section>

      {/* Industry */}
      <section className="mt-6">
        <Card title="Industry analysis" subtitle="Sector context and trends">
          <IndustryAnalysis data={data} />
        </Card>
      </section>

      {/* Valuation engine */}
      <section className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Model assumptions" subtitle="Live-editable" className="lg:col-span-1">
          <AssumptionSliders />
        </Card>
        <Card title="DCF valuation" subtitle="Reflows on every input change" className="lg:col-span-2">
          <ValuationPanel data={data} />
        </Card>
      </section>

      {/* Peers */}
      <section className="mt-6">
        <Card title="Peer comparison" subtitle="Curated comparable basket">
          <PeerTable peers={peers} />
        </Card>
      </section>

      {/* Variant view */}
      <section className="mt-6">
        <Card title="Variant view — market mispricing insight" subtitle="Model vs. market">
          <VariantView data={data} />
        </Card>
      </section>

      {/* Risks */}
      <section className="mt-6">
        <Card title="Risks &amp; sensitivities" subtitle="What could break the thesis">
          <Risks data={data} />
        </Card>
      </section>

      <footer className="mt-12 pt-6 border-t border-border-subtle text-xs text-text-dim flex items-center justify-between">
        <span>Data via Yahoo Finance · Fetched {new Date(data.fetchedAt).toLocaleString("en-IN")}</span>
        <span>Not investment advice</span>
      </footer>
    </div>
  );
}

function Header() {
  return (
    <nav className="flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-7 h-7 bg-gradient-to-br from-accent to-accent-muted rounded flex items-center justify-center font-bold text-bg text-sm">α</div>
        <div>
          <div className="text-sm font-semibold tracking-tight group-hover:text-accent transition">AlphaLens</div>
          <div className="text-[9px] uppercase tracking-widest text-text-muted">India</div>
        </div>
      </Link>
      <div className="w-full max-w-md ml-8">
        <SearchBar variant="header" />
      </div>
    </nav>
  );
}
