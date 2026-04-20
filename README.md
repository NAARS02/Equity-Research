# AlphaLens India — Automated Equity Research

A premium, single-page web app for institutional-grade equity research on Indian listed companies. Search any NSE/BSE ticker, get a live dashboard with price history, ten-year financials, a fully editable DCF model, peer comparables, and a one-click downloadable PDF analyst report.

Built with **Next.js 14 (App Router) + TypeScript + Tailwind + Recharts + Zustand + React-PDF**. No external API keys required — data comes from Yahoo Finance's public unauthenticated endpoints.

## Quick start

```bash
npm install
npm run dev
```

Then open http://localhost:3000 and search for a company (try `RELIANCE`, `TCS`, `HDFC Bank`).

## Production build

```bash
npm run build
npm start
```

## Architecture

```
app/
  page.tsx                       Landing / search page
  company/[ticker]/page.tsx      Company dashboard route
  api/
    search/route.ts              Symbol autocomplete
    company/[ticker]/route.ts    Full company bundle
    report/[ticker]/route.ts     PDF report (React-PDF, server-rendered)

components/
  SearchBar, PriceChart, FinancialsCharts, RatiosGrid,
  AssumptionSliders, ValuationPanel, IndustryAnalysis,
  VariantView, Risks, PeerTable, ReportButton, DashboardClient

lib/
  yahoo.ts                       Yahoo Finance client + crumb-auth
  format.ts                      ₹ / lakh / crore formatters
  cache.ts                       In-memory TTL cache
  insights.ts                    Sector-template narrative builder
  valuation/
    projections.ts               Revenue/FCF projection engine
    dcf.ts                       Discounted cash flow + verdict
    comparables.ts               Peer-multiple cross-check
  pdf/
    ReportDocument.tsx           React-PDF report (3-page A4)

store/
  assumptions.ts                 Zustand store for live model inputs
```

## Key design decisions

- **No fabricated data.** Every number on screen is either fetched or mechanically computed from fetched data. Where data is missing (Yahoo gaps), the UI shows `—` rather than zero.
- **Transparent valuation.** The DCF panel exposes WACC, terminal growth, every PV component, and lets the user move sliders to test sensitivity in real time. The financial formulas are written in plain TypeScript with comments — no black box.
- **AI-assisted narrative, not LLM-generated.** Without an API key, narrative sections (industry overview, variant view, risks) are synthesized from sector-specific templates plus the actual computed numbers. Every claim is derivable from the data and clearly labeled `AI-ASSISTED`.
- **PDF rendered server-side.** `/api/report/[ticker]` runs React-PDF in Node, returns the binary, and the browser downloads it. Same assumptions the user set in the UI are passed via query params and reflected in the report.
- **In-memory cache.** Yahoo responses are cached for 15 minutes per symbol; search responses for 10 minutes; the crumb token for 30 minutes. Swap to Redis for multi-instance deploys.

## Data sources & limits

- **Yahoo Finance** is the only data source. The fundamentals endpoint (`quoteSummary`) requires a "crumb" token — the client fetches one lazily and recovers gracefully if rate-limited.
- For thinly-covered names, fundamentals or peer multiples may be missing; the dashboard shows a banner and continues with the data it has.
- Indian company peers are curated in `lib/yahoo.ts` (`PEER_MAP`) — extend the map to add coverage.

## Disclaimer

For educational and informational use only. Not investment advice. Output is auto-generated and may be incomplete or inaccurate; verify independently before acting on it.
