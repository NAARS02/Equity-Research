// Indian-units formatting. Yahoo returns raw INR; we render in lakh / crore.
// 1 lakh = 100,000   1 crore = 10,000,000

export function formatINR(
  value: number | null | undefined,
  opts: { compact?: boolean; decimals?: number } = {}
): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const { compact = true, decimals = 2 } = opts;
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (!compact) {
    return sign + "₹" + abs.toLocaleString("en-IN", { maximumFractionDigits: decimals });
  }

  if (abs >= 1e7 * 100) {
    // ≥ 100 cr → render in crore
    return sign + "₹" + (abs / 1e7).toLocaleString("en-IN", { maximumFractionDigits: decimals }) + " Cr";
  }
  if (abs >= 1e7) {
    return sign + "₹" + (abs / 1e7).toLocaleString("en-IN", { maximumFractionDigits: decimals }) + " Cr";
  }
  if (abs >= 1e5) {
    return sign + "₹" + (abs / 1e5).toLocaleString("en-IN", { maximumFractionDigits: decimals }) + " L";
  }
  return sign + "₹" + abs.toLocaleString("en-IN", { maximumFractionDigits: decimals });
}

export function formatPrice(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return "₹" + value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function formatPercent(
  value: number | null | undefined,
  opts: { decimals?: number; alreadyPercent?: boolean } = {}
): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const { decimals = 2, alreadyPercent = false } = opts;
  const v = alreadyPercent ? value : value * 100;
  return v.toFixed(decimals) + "%";
}

export function formatMultiple(value: number | null | undefined, decimals = 2): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return value.toFixed(decimals) + "×";
}

export function formatNumber(value: number | null | undefined, decimals = 2): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("en-IN", { maximumFractionDigits: decimals });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { year: "numeric", month: "short" });
}

export function fiscalYearLabel(iso: string): string {
  // Indian FY ending 31 March → "FY24"
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = d.getMonth();
  const fy = m >= 3 ? y + 1 : y;
  return "FY" + String(fy).slice(2);
}
