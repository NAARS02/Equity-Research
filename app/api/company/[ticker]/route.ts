import { NextRequest, NextResponse } from "next/server";
import { getCompanyData } from "@/lib/yahoo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: { ticker: string } }) {
  const ticker = decodeURIComponent(ctx.params.ticker).toUpperCase();
  const data = await getCompanyData(ticker);
  if (!data) {
    return NextResponse.json({ error: "Company not found" }, { status: 404 });
  }
  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, max-age=120, s-maxage=600" },
  });
}
