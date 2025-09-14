// src/app/(app)/dashboard/page.tsx
import { apiGetSafe } from "@/lib/api";
import DashboardCharts from "./dashboardcharts";

type Invoice = {
  id: string;
  number: string;
  client: string;
  amountHT: number;
  tvaRate: number;
  amountTTC: number;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE";
  issuedAt: string; // ISO
};

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: number;
  tvaRate?: number | null;
  date: string; // ISO
};

function sum<T>(arr: T[], pick: (x: T) => number) {
  return arr.reduce((s, x) => s + Number(pick(x) || 0), 0);
}
function fmtEUR(n: number) {
  return Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
}

async function getData() {
  const [invoices, expenses] = await Promise.all([
    apiGetSafe<Invoice[]>("/invoices", []), // proxy -> CORE /invoices
    apiGetSafe<Expense[]>("/expenses", []), // proxy -> CORE /expenses
  ]);
  return { invoices, expenses };
}

export default async function DashboardPage() {
  const { invoices, expenses } = await getData();

  const totalPaid = sum(invoices.filter(i => i.status === "PAID"), i => i.amountTTC);
  const totalExp  = sum(expenses, e => e.amount);
  const cashflow  = totalPaid - totalExp;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card label="Factures encaissées (TTC)" value={fmtEUR(totalPaid)} />
        <Card label="Total dépenses" value={fmtEUR(totalExp)} />
        <Card label="Solde (encaissé - dépenses)" value={fmtEUR(cashflow)} />
      </div>

      <DashboardCharts invoices={invoices} expenses={expenses} />
    </div>
  );
}

function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-xl font-semibold text-gray-900">{value}</div>
    </div>
  );
}