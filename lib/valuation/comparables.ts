// Peer-multiple valuation. Uses median peer P/E and EV/EBITDA to bracket value.

import type { AnnualRow, Peer, Quote } from "../types";

export interface CompsOutput {
  peerCount: number;
  medianPE?: number;
  medianEVEBITDA?: number;
  impliedFromPE?: number;        // implied price per share
  impliedFromEVEBITDA?: number;  // implied price per share
}

function median(xs: number[]): number | undefined {
  const arr = xs.filter((x) => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
  if (arr.length === 0) return undefined;
  const mid = Math.floor(arr.length / 2);
  return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
}

export function runComparables(
  quote: Quote,
  annual: AnnualRow[],
  peers: Peer[]
): CompsOutput {
  const validPeers = peers.filter((p) => p.pe || p.evToEbitda);
  const medianPE = median(validPeers.map((p) => p.pe ?? NaN));
  const medianEVEBITDA = median(validPeers.map((p) => p.evToEbitda ?? NaN));

  const latest = annual[0] || {};
  const eps = latest.netIncome != null && quote.sharesOutstanding
    ? latest.netIncome / quote.sharesOutstanding
    : undefined;

  const impliedFromPE = medianPE && eps && eps > 0 ? medianPE * eps : undefined;

  let impliedFromEVEBITDA: number | undefined;
  if (medianEVEBITDA && latest.ebitda && latest.ebitda > 0 && quote.sharesOutstanding) {
    const impliedEV = medianEVEBITDA * latest.ebitda;
    const debt = latest.totalDebt ?? 0;
    const cash = latest.cash ?? 0;
    const impliedEquity = impliedEV - debt + cash;
    impliedFromEVEBITDA = impliedEquity / quote.sharesOutstanding;
  }

  return {
    peerCount: validPeers.length,
    medianPE,
    medianEVEBITDA,
    impliedFromPE,
    impliedFromEVEBITDA,
  };
}
