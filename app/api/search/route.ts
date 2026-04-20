import { NextRequest, NextResponse } from "next/server";
import { searchSymbols } from "@/lib/yahoo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  if (q.trim().length < 1) return NextResponse.json({ results: [] });
  const results = await searchSymbols(q);
  return NextResponse.json(
    { results },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } }
  );
}
