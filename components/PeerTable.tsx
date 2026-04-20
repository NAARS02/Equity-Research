"use client";

import Link from "next/link";
import type { Peer } from "@/lib/types";
import { formatINR, formatMultiple } from "@/lib/format";

export function PeerTable({ peers }: { peers: Peer[] }) {
  if (peers.length === 0) {
    return <div className="text-sm text-text-muted py-4">No peer set configured for this name.</div>;
  }
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-text-muted">
            <th className="text-left font-medium py-2 px-1">Company</th>
            <th className="text-right font-medium py-2 px-1">Mkt Cap</th>
            <th className="text-right font-medium py-2 px-1">P/E</th>
            <th className="text-right font-medium py-2 px-1">EV/EBITDA</th>
            <th className="text-right font-medium py-2 px-1">P/B</th>
          </tr>
        </thead>
        <tbody className="text-text">
          {peers.map((p) => (
            <tr key={p.symbol} className="border-t border-border-subtle hover:bg-bg-subtle/50 transition">
              <td className="py-2.5 px-1">
                <Link href={`/company/${encodeURIComponent(p.symbol)}`} className="hover:text-accent transition">
                  <div className="text-sm">{p.name}</div>
                  <div className="text-[11px] text-text-dim font-mono">{p.symbol}</div>
                </Link>
              </td>
              <td className="text-right tabular py-2.5 px-1">{formatINR(p.marketCap)}</td>
              <td className="text-right tabular py-2.5 px-1">{formatMultiple(p.pe)}</td>
              <td className="text-right tabular py-2.5 px-1">{formatMultiple(p.evToEbitda)}</td>
              <td className="text-right tabular py-2.5 px-1">{formatMultiple(p.priceToBook)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
