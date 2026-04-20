import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";

const FEATURED: { symbol: string; name: string; tag: string }[] = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries", tag: "Energy & Retail" },
  { symbol: "TCS.NS", name: "Tata Consultancy Services", tag: "IT Services" },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank", tag: "Banking" },
  { symbol: "INFY.NS", name: "Infosys", tag: "IT Services" },
  { symbol: "ITC.NS", name: "ITC Limited", tag: "Consumer" },
  { symbol: "SUNPHARMA.NS", name: "Sun Pharmaceutical", tag: "Pharma" },
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen">
      {/* Ambient gradient */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-accent/10 rounded-full blur-[160px]" />
      </div>

      <div className="relative max-w-5xl mx-auto px-6 pt-16 pb-24">
        <nav className="flex items-center justify-between mb-24">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-accent to-accent-muted rounded flex items-center justify-center font-bold text-bg">α</div>
            <div>
              <div className="text-sm font-semibold tracking-tight">AlphaLens</div>
              <div className="text-[10px] uppercase tracking-widest text-text-muted">India</div>
            </div>
          </div>
          <div className="text-xs text-text-muted">Automated Equity Research</div>
        </nav>

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-accent border border-accent/30 bg-accent/5 px-3 py-1 rounded-full mb-6">
            <span className="w-1 h-1 rounded-full bg-accent animate-pulse" />
            Live NSE & BSE coverage
          </div>
          <h1 className="font-serif text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05] mb-5">
            Institutional-grade research
            <br />
            <span className="text-text-muted">for every Indian listed company.</span>
          </h1>
          <p className="text-text-muted max-w-2xl mx-auto text-base leading-relaxed">
            Search any NSE or BSE ticker to get a full equity dashboard — live price, ten-year
            financials, a live-editable DCF model, peer comparables, and a downloadable analyst
            report. No spreadsheets, no scraping.
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-6">
          <SearchBar autoFocus />
          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-text-dim">
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 border border-border-subtle rounded font-mono">↑↓</kbd> navigate</span>
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 border border-border-subtle rounded font-mono">↵</kbd> open dashboard</span>
          </div>
        </div>

        <div className="max-w-3xl mx-auto mt-16">
          <div className="text-[11px] uppercase tracking-widest text-text-muted mb-4 text-center">
            Featured coverage
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {FEATURED.map((f) => (
              <Link
                key={f.symbol}
                href={`/company/${encodeURIComponent(f.symbol)}`}
                className="group card p-4 hover:border-accent/40 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate group-hover:text-accent transition">{f.name}</div>
                    <div className="text-[11px] text-text-muted mt-1 font-mono">{f.symbol}</div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-text-dim">{f.tag}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24">
          <Feature
            title="Live financials"
            body="Ten years of audited income-statement, balance-sheet, and cash-flow data — normalized to ₹ crore."
          />
          <Feature
            title="Transparent DCF"
            body="Every assumption is a slider. Revenue growth, margin, WACC — change an input and watch intrinsic value reflow in real time."
          />
          <Feature
            title="Downloadable report"
            body="One click compiles an eight-page analyst report — executive summary through variant view — and downloads as PDF."
          />
        </div>

        <footer className="mt-32 pt-6 border-t border-border-subtle text-xs text-text-dim flex items-center justify-between">
          <span>© {new Date().getFullYear()} AlphaLens India</span>
          <span>Data via Yahoo Finance. Not investment advice.</span>
        </footer>
      </div>
    </main>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="border-t border-border-subtle pt-5">
      <div className="text-sm font-semibold mb-2">{title}</div>
      <p className="text-sm text-text-muted leading-relaxed">{body}</p>
    </div>
  );
}
