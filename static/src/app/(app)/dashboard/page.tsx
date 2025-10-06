// static/src/app/(app)/dashboard/page.tsx
import { apiGetSafe } from "@/lib/api";
import dynamic from "next/dynamic";

// 👇 si tu as un composant de charts local (optionnel)
// (lazy pour éviter le client-side si absent)
import DashboardCharts from "./dashboardcharts";

type Invoice = {
  id: string;
  number: string;
  client: string;
  amountHT: number;
  tvaRate: number;
  amountTTC: number;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE";
  issuedAt: string;
};

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: number;
  tvaRate?: number | null;
  date: string;
  receiptUrl?: string | null;
};

function isSameMonth(d: Date, ref = new Date()) {
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}

async function getData() {
  const [invRes, expRes] = await Promise.all([
    apiGetSafe<{ items: Invoice[] }>("/invoices", { items: [] }),
    apiGetSafe<{ items: Expense[] }>("/expenses", { items: [] }),
  ]);

  const invoices = invRes.items;
  const expenses = expRes.items;

  // KPIs
  const caMois = invoices
    .filter((i) => isSameMonth(new Date(i.issuedAt)))
    .reduce((s, i) => s + Number(i.amountTTC || 0), 0);

  const depMois = expenses
    .filter((e) => isSameMonth(new Date(e.date)))
    .reduce((s, e) => s + Number(e.amount || 0), 0);

  const soldeMois = caMois - depMois;
  const enRetard = invoices.filter((i) => i.status === "OVERDUE").length;

  return { invoices, expenses, caMois, depMois, soldeMois, enRetard };
}

export default async function DashboardPage() {
  const { invoices, expenses, caMois, depMois, soldeMois, enRetard } = await getData();

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPI label="CA (mois)" value={Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(caMois)} />
        <KPI label="Dépenses (mois)" value={Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(depMois)} />
        <KPI label="Solde (mois)" value={Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(soldeMois)} />
        <KPI label="Factures en retard" value={enRetard} />
      </div>

      {/* Charts (optionnel si composant présent) */}
      <DashboardCharts invoices={invoices} expenses={expenses} />
    </div>
  );
}

function KPI({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xl font-semibold mt-1">{value}</div>
    </div>
  );
}
