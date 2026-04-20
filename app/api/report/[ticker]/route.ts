import { NextRequest } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import React, { type ReactElement } from "react";
import { getCompanyData } from "@/lib/yahoo";
import {
  buildDefaultAssumptions,
  projectFCF,
  type Assumptions,
} from "@/lib/valuation/projections";
import { buildDCFInputsFromCompany, runDCF, verdictFor } from "@/lib/valuation/dcf";
import { runComparables } from "@/lib/valuation/comparables";
import { buildNarrative } from "@/lib/insights";
import { ReportDocument } from "@/lib/pdf/ReportDocument";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Serverless functions can spin up slowly for PDF generation; give it room.
export const maxDuration = 60;

function parseAssumptions(req: NextRequest, base: Assumptions): Assumptions {
  const sp = req.nextUrl.searchParams;
  const getNum = (k: string) => {
    const v = sp.get(k);
    if (v == null) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  return {
    ...base,
    revenueGrowth: getNum("rg") ?? base.revenueGrowth,
    ebitdaMargin: getNum("em") ?? base.ebitdaMargin,
    taxRate: getNum("tx") ?? base.taxRate,
    capexPctRevenue: getNum("cx") ?? base.capexPctRevenue,
    wcPctRevenue: getNum("wc") ?? base.wcPctRevenue,
    daPctRevenue: getNum("da") ?? base.daPctRevenue,
    forecastYears: 5,
  };
}

export async function GET(req: NextRequest, ctx: { params: { ticker: string } }) {
  const ticker = decodeURIComponent(ctx.params.ticker).toUpperCase();
  const data = await getCompanyData(ticker);
  if (!data) return new Response("Not found", { status: 404 });

  const baseAssumptions = buildDefaultAssumptions(data.annual);
  const assumptions = parseAssumptions(req, baseAssumptions);
  const forecast = projectFCF(data.annual, assumptions);

  const dcfInputs = buildDCFInputsFromCompany(data.quote, data.annual);
  const dcf = runDCF(forecast, dcfInputs);
  const comps = runComparables(data.quote, data.annual, data.peers);
  const verdict = verdictFor(dcf.intrinsicPerShare, data.quote.price);
  const narrative = buildNarrative(data, comps, dcf, verdict);

  const generatedAt = new Date().toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // React-PDF's renderToBuffer expects a Document element; ReportDocument
  // returns one but the generic types from @react-pdf/renderer are narrow.
  const element = React.createElement(ReportDocument, {
    data,
    assumptions,
    forecast,
    dcf,
    comps,
    verdict,
    narrative,
    generatedAt,
  }) as unknown as ReactElement<DocumentProps>;

  const buffer = await renderToBuffer(element);

  const safeName = (data.quote.name || ticker).replace(/[^\w\s-]/g, "").replace(/\s+/g, "_");
  const filename = `${safeName}_Equity_Report.pdf`;

  return new Response(buffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
