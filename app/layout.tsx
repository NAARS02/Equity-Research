import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AlphaLens India — Automated Equity Research",
  description:
    "Institutional-grade equity research for Indian listed companies. Live data, DCF valuation, and downloadable analyst reports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg text-text">{children}</body>
    </html>
  );
}
