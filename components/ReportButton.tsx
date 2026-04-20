"use client";

import { useState } from "react";
import { useAssumptions } from "@/store/assumptions";

export function ReportButton({ symbol }: { symbol: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const assumptions = useAssumptions((s) => s.assumptions);

  async function generate() {
    if (!assumptions) return;
    setBusy(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        rg: String(assumptions.revenueGrowth),
        em: String(assumptions.ebitdaMargin),
        tx: String(assumptions.taxRate),
        cx: String(assumptions.capexPctRevenue),
        wc: String(assumptions.wcPctRevenue),
        da: String(assumptions.daPctRevenue),
      });
      const url = `/api/report/${encodeURIComponent(symbol)}?${params.toString()}`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Server returned ${resp.status}`);
      const blob = await resp.blob();

      // Pull filename from Content-Disposition if server set one.
      const cd = resp.headers.get("Content-Disposition") || "";
      const match = cd.match(/filename="([^"]+)"/);
      const filename = match?.[1] || `${symbol}_Equity_Report.pdf`;

      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Report generation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={generate}
        disabled={busy || !assumptions}
        className="inline-flex items-center gap-2 bg-accent text-bg font-semibold text-sm px-4 py-2.5 rounded-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {busy ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-bg border-t-transparent rounded-full animate-spin" />
            Generating PDF…
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Full Report
          </>
        )}
      </button>
      {error && <span className="text-[11px] text-negative">{error}</span>}
    </div>
  );
}
