// React-PDF document for the equity research report.
// Rendered server-side (Node) by the /api/report route.

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { CompanyData } from "../types";
import type { DCFOutput, Verdict } from "../valuation/dcf";
import type { CompsOutput } from "../valuation/comparables";
import type { ForecastRow, Assumptions } from "../valuation/projections";
import type { NarrativeBundle } from "../insights";
import { formatINR, formatPercent, formatPrice, formatMultiple, fiscalYearLabel } from "../format";

// Use built-in Helvetica to avoid font-loading flakiness in serverless.
Font.registerHyphenationCallback((word) => [word]);

const colors = {
  ink: "#111827",
  body: "#374151",
  muted: "#6b7280",
  rule: "#d1d5db",
  subtle: "#f3f4f6",
  accent: "#b45309",
  positive: "#047857",
  negative: "#b91c1c",
};

const s = StyleSheet.create({
  page: {
    padding: 48,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: colors.body,
    lineHeight: 1.5,
  },
  header: {
    borderBottom: "1 solid " + colors.ink,
    paddingBottom: 10,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  brand: { fontSize: 9, fontFamily: "Helvetica-Bold", color: colors.accent, letterSpacing: 2 },
  brandSub: { fontSize: 8, color: colors.muted, marginTop: 2 },
  date: { fontSize: 8, color: colors.muted },
  title: { fontSize: 22, fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 8 },
  subtitle: { fontSize: 11, color: colors.muted, marginTop: 2 },
  tickerRow: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 18,
    flexWrap: "wrap",
    gap: 16,
  },
  tickerCell: { minWidth: 110 },
  tickerLabel: { fontSize: 7, color: colors.muted, letterSpacing: 0.5 },
  tickerValue: { fontSize: 11, fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 2 },
  sectionNum: { fontSize: 8, color: colors.accent, letterSpacing: 1, marginTop: 14 },
  sectionTitle: { fontSize: 13, fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 2, marginBottom: 6 },
  para: { marginBottom: 6, textAlign: "justify" },
  bullet: { flexDirection: "row", marginBottom: 3, paddingLeft: 8 },
  bulletDot: { width: 10, color: colors.accent },
  verdict: {
    padding: 10,
    marginTop: 6,
    marginBottom: 10,
    border: "1 solid " + colors.rule,
    backgroundColor: colors.subtle,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  verdictLabel: { fontSize: 9, color: colors.muted, letterSpacing: 1 },
  verdictValue: { fontSize: 14, fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 2 },
  table: { marginTop: 4, marginBottom: 8 },
  tableRow: { flexDirection: "row", borderBottom: "1 solid " + colors.rule },
  tableHead: { backgroundColor: colors.subtle },
  tableCell: { padding: 5, fontSize: 9, flex: 1 },
  tableCellR: { padding: 5, fontSize: 9, flex: 1, textAlign: "right" },
  tableCellLabel: { padding: 5, fontSize: 9, flex: 1.5, fontFamily: "Helvetica-Bold", color: colors.ink },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    fontSize: 7,
    color: colors.muted,
    borderTop: "1 solid " + colors.rule,
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  disclaimer: {
    marginTop: 20,
    padding: 10,
    border: "1 solid " + colors.rule,
    fontSize: 8,
    color: colors.muted,
    lineHeight: 1.4,
  },
  aiTag: {
    marginBottom: 6,
    fontSize: 7,
    color: colors.accent,
    letterSpacing: 1,
  },
  pillPositive: { color: colors.positive, fontFamily: "Helvetica-Bold" },
  pillNegative: { color: colors.negative, fontFamily: "Helvetica-Bold" },
  pillNeutral: { color: colors.ink, fontFamily: "Helvetica-Bold" },
});

export interface ReportProps {
  data: CompanyData;
  assumptions: Assumptions;
  forecast: ForecastRow[];
  dcf: DCFOutput;
  comps: CompsOutput;
  verdict: Verdict;
  narrative: NarrativeBundle;
  generatedAt: string;
}

function verdictStyle(v: Verdict) {
  if (v === "Undervalued") return s.pillPositive;
  if (v === "Overvalued") return s.pillNegative;
  return s.pillNeutral;
}

export function ReportDocument(props: ReportProps) {
  const { data, assumptions, forecast, dcf, comps, verdict, narrative, generatedAt } = props;
  const { quote, annual, ratios } = data;
  const upside = quote.price > 0 ? (dcf.intrinsicPerShare - quote.price) / quote.price : 0;

  // Use up to 5 most recent annuals for display (already most-recent-first)
  const annualDisplay = annual.slice(0, 5).reverse();

  return (
    <Document
      title={`${quote.name} — Equity Research Report`}
      author="AlphaLens India"
      subject="Automated equity research"
    >
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header} fixed>
          <View>
            <Text style={s.brand}>ALPHALENS INDIA</Text>
            <Text style={s.brandSub}>Automated Equity Research</Text>
          </View>
          <Text style={s.date}>{generatedAt}</Text>
        </View>

        <Text style={s.title}>{quote.name}</Text>
        <Text style={s.subtitle}>
          {quote.symbol} · {quote.exchange}
          {quote.sector ? " · " + quote.sector : ""}
          {quote.industry ? " · " + quote.industry : ""}
        </Text>

        {/* Snapshot row */}
        <View style={s.tickerRow}>
          <View style={s.tickerCell}>
            <Text style={s.tickerLabel}>CURRENT PRICE</Text>
            <Text style={s.tickerValue}>{formatPrice(quote.price)}</Text>
          </View>
          <View style={s.tickerCell}>
            <Text style={s.tickerLabel}>INTRINSIC (DCF)</Text>
            <Text style={s.tickerValue}>{formatPrice(dcf.intrinsicPerShare)}</Text>
          </View>
          <View style={s.tickerCell}>
            <Text style={s.tickerLabel}>UPSIDE / DOWNSIDE</Text>
            <Text style={[s.tickerValue, verdictStyle(verdict)]}>{formatPercent(upside)}</Text>
          </View>
          <View style={s.tickerCell}>
            <Text style={s.tickerLabel}>MARKET CAP</Text>
            <Text style={s.tickerValue}>{formatINR(quote.marketCap)}</Text>
          </View>
          <View style={s.tickerCell}>
            <Text style={s.tickerLabel}>VERDICT</Text>
            <Text style={[s.tickerValue, verdictStyle(verdict)]}>{verdict}</Text>
          </View>
        </View>

        {/* 1. Executive Summary */}
        <Text style={s.sectionNum}>SECTION 1</Text>
        <Text style={s.sectionTitle}>Executive Summary</Text>
        <Text style={s.aiTag}>AI-ASSISTED NARRATIVE · NOT INVESTMENT ADVICE</Text>
        <Text style={s.para}>{narrative.executiveSummary}</Text>

        {/* 2. Company Overview */}
        <Text style={s.sectionNum}>SECTION 2</Text>
        <Text style={s.sectionTitle}>Company Overview</Text>
        <View style={s.table}>
          <View style={[s.tableRow, s.tableHead]}>
            <Text style={s.tableCellLabel}>Metric</Text>
            <Text style={s.tableCellR}>Value</Text>
          </View>
          <Row label="Ticker" value={quote.symbol} />
          <Row label="Exchange" value={quote.exchange} />
          <Row label="Sector" value={quote.sector || "—"} />
          <Row label="Industry" value={quote.industry || "—"} />
          <Row label="Market Cap" value={formatINR(quote.marketCap)} />
          <Row label="52W High / Low" value={`${formatPrice(quote.fiftyTwoWeekHigh)} / ${formatPrice(quote.fiftyTwoWeekLow)}`} />
          <Row label="Beta" value={quote.beta != null ? quote.beta.toFixed(2) : "—"} />
        </View>

        {/* 3. Industry Analysis */}
        <Text style={s.sectionNum}>SECTION 3</Text>
        <Text style={s.sectionTitle}>Industry Analysis</Text>
        <Text style={s.aiTag}>AI-ASSISTED NARRATIVE · SECTOR-TEMPLATE DERIVED</Text>
        <Text style={s.para}>{narrative.industryOverview}</Text>
        <Text style={[s.para, { fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 6 }]}>Key trends</Text>
        {narrative.marketTrends.map((t, i) => (
          <View style={s.bullet} key={i}>
            <Text style={s.bulletDot}>•</Text>
            <Text style={{ flex: 1 }}>{t}</Text>
          </View>
        ))}
        <Text style={[s.para, { fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 6 }]}>
          Competitive landscape
        </Text>
        <Text style={s.para}>{narrative.competitiveLandscape}</Text>
      </Page>

      <Page size="A4" style={s.page}>
        <View style={s.header} fixed>
          <View>
            <Text style={s.brand}>ALPHALENS INDIA</Text>
            <Text style={s.brandSub}>{quote.name}</Text>
          </View>
          <Text style={s.date}>{generatedAt}</Text>
        </View>

        {/* 4. Financial Analysis */}
        <Text style={s.sectionNum}>SECTION 4</Text>
        <Text style={s.sectionTitle}>Financial Analysis</Text>
        <View style={s.table}>
          <View style={[s.tableRow, s.tableHead]}>
            <Text style={s.tableCellLabel}>INR (crore)</Text>
            {annualDisplay.map((r) => (
              <Text key={r.fiscalYearEnd} style={s.tableCellR}>{fiscalYearLabel(r.fiscalYearEnd)}</Text>
            ))}
          </View>
          <FinRow label="Revenue" rows={annualDisplay} get={(r) => r.revenue} />
          <FinRow label="EBITDA" rows={annualDisplay} get={(r) => r.ebitda} />
          <FinRow label="Operating Income" rows={annualDisplay} get={(r) => r.operatingIncome} />
          <FinRow label="Net Income" rows={annualDisplay} get={(r) => r.netIncome} />
          <FinRow label="Operating CF" rows={annualDisplay} get={(r) => r.operatingCashFlow} />
          <FinRow label="Free Cash Flow" rows={annualDisplay} get={(r) => r.freeCashFlow} />
        </View>

        <Text style={[s.para, { fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 8 }]}>Key ratios</Text>
        <View style={s.table}>
          <Row label="Trailing P/E" value={formatMultiple(ratios.pe)} />
          <Row label="Price / Book" value={formatMultiple(ratios.pb)} />
          <Row label="ROE" value={formatPercent(ratios.roe)} />
          <Row label="ROCE" value={formatPercent(ratios.roce)} />
          <Row label="Debt / Equity" value={formatMultiple(ratios.debtToEquity)} />
          <Row label="EBITDA margin" value={formatPercent(ratios.ebitdaMargin)} />
          <Row label="Net margin" value={formatPercent(ratios.netMargin)} />
        </View>

        {/* 5. Valuation */}
        <Text style={s.sectionNum}>SECTION 5</Text>
        <Text style={s.sectionTitle}>Valuation</Text>
        <Text style={s.para}>
          Base-case DCF uses a WACC of {formatPercent(assumptions ? dcf.inputs.wacc : 0)} and a terminal growth rate of {formatPercent(dcf.inputs.terminalGrowth)}.
          Revenue growth of {formatPercent(assumptions.revenueGrowth)} and EBITDA margin of {formatPercent(assumptions.ebitdaMargin)} are applied across the {assumptions.forecastYears}-year explicit forecast.
        </Text>

        <View style={s.table}>
          <View style={[s.tableRow, s.tableHead]}>
            <Text style={s.tableCellLabel}>Forecast (INR cr)</Text>
            {forecast.map((f) => (
              <Text key={f.year} style={s.tableCellR}>FY{String(f.year).slice(2)}</Text>
            ))}
          </View>
          <ForecastLine label="Revenue" rows={forecast} get={(f) => f.revenue} />
          <ForecastLine label="EBITDA" rows={forecast} get={(f) => f.ebitda} />
          <ForecastLine label="NOPAT" rows={forecast} get={(f) => f.nopat} />
          <ForecastLine label="Free Cash Flow" rows={forecast} get={(f) => f.fcf} />
        </View>

        <View style={s.table}>
          <Row label="PV (explicit period)" value={formatINR(dcf.pvExplicit)} />
          <Row label="PV (terminal value)" value={formatINR(dcf.pvTerminal)} />
          <Row label="Enterprise Value" value={formatINR(dcf.enterpriseValue)} />
          <Row label="Net debt" value={formatINR(dcf.inputs.netDebt)} />
          <Row label="Equity value" value={formatINR(dcf.equityValue)} />
          <Row label="Intrinsic per share" value={formatPrice(dcf.intrinsicPerShare)} />
        </View>

        {comps.peerCount > 0 && (
          <>
            <Text style={[s.para, { fontFamily: "Helvetica-Bold", color: colors.ink, marginTop: 8 }]}>
              Comparable multiples
            </Text>
            <View style={s.table}>
              <Row label={`Peer median P/E (n=${comps.peerCount})`} value={formatMultiple(comps.medianPE)} />
              <Row label="Peer median EV/EBITDA" value={formatMultiple(comps.medianEVEBITDA)} />
              <Row label="Implied price (P/E)" value={formatPrice(comps.impliedFromPE)} />
              <Row label="Implied price (EV/EBITDA)" value={formatPrice(comps.impliedFromEVEBITDA)} />
            </View>
          </>
        )}
      </Page>

      <Page size="A4" style={s.page}>
        <View style={s.header} fixed>
          <View>
            <Text style={s.brand}>ALPHALENS INDIA</Text>
            <Text style={s.brandSub}>{quote.name}</Text>
          </View>
          <Text style={s.date}>{generatedAt}</Text>
        </View>

        {/* 6. Variant View */}
        <Text style={s.sectionNum}>SECTION 6</Text>
        <Text style={s.sectionTitle}>Variant View — Market Mispricing Insight</Text>
        <Text style={s.aiTag}>AI-ASSISTED HYPOTHESIS · NOT INVESTMENT ADVICE</Text>
        <View style={s.verdict}>
          <View>
            <Text style={s.verdictLabel}>MODEL VERDICT</Text>
            <Text style={[s.verdictValue, verdictStyle(verdict)]}>{verdict}</Text>
          </View>
          <View>
            <Text style={s.verdictLabel}>IMPLIED UPSIDE</Text>
            <Text style={[s.verdictValue, verdictStyle(verdict)]}>{formatPercent(upside)}</Text>
          </View>
        </View>
        <Text style={s.para}>{narrative.variantHypothesis}</Text>

        {/* 7. Risks */}
        <Text style={s.sectionNum}>SECTION 7</Text>
        <Text style={s.sectionTitle}>Risks &amp; Sensitivities</Text>
        {narrative.risks.map((r, i) => (
          <View style={s.bullet} key={i}>
            <Text style={s.bulletDot}>•</Text>
            <Text style={{ flex: 1 }}>{r}</Text>
          </View>
        ))}

        <View style={s.disclaimer}>
          <Text style={{ fontFamily: "Helvetica-Bold", color: colors.ink, marginBottom: 4 }}>
            Important disclosures
          </Text>
          <Text>
            This report is generated automatically by AlphaLens India from publicly available data
            sourced from Yahoo Finance. Valuations reflect user-configurable assumptions and are
            explicitly transparent about methodology. Narrative sections labelled “AI-ASSISTED” are
            synthesized from the underlying numbers using sector-specific templates — no large language
            model has endorsed or generated factual claims beyond those derivable from the data.
            This document is for informational and educational use only and does not constitute
            investment advice, a recommendation, or a solicitation to buy or sell any security.
          </Text>
        </View>

        <View style={s.footer} fixed>
          <Text>AlphaLens India · {quote.symbol}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.tableRow}>
      <Text style={s.tableCellLabel}>{label}</Text>
      <Text style={s.tableCellR}>{value}</Text>
    </View>
  );
}

function FinRow({
  label,
  rows,
  get,
}: {
  label: string;
  rows: import("../types").AnnualRow[];
  get: (r: import("../types").AnnualRow) => number | undefined;
}) {
  return (
    <View style={s.tableRow}>
      <Text style={s.tableCellLabel}>{label}</Text>
      {rows.map((r) => (
        <Text key={r.fiscalYearEnd} style={s.tableCellR}>
          {formatINR(get(r))}
        </Text>
      ))}
    </View>
  );
}

function ForecastLine({
  label,
  rows,
  get,
}: {
  label: string;
  rows: ForecastRow[];
  get: (f: ForecastRow) => number;
}) {
  return (
    <View style={s.tableRow}>
      <Text style={s.tableCellLabel}>{label}</Text>
      {rows.map((f) => (
        <Text key={f.year} style={s.tableCellR}>
          {formatINR(get(f))}
        </Text>
      ))}
    </View>
  );
}
