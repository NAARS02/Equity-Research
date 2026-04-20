import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default function CompanyPage({ params }: { params: { ticker: string } }) {
  const symbol = decodeURIComponent(params.ticker).toUpperCase();
  return (
    <main className="min-h-screen">
      <DashboardClient symbol={symbol} />
    </main>
  );
}
