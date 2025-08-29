// SERVER COMPONENT
import { apiGetSafe } from "@/lib/api";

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

async function getData() {
  const [invoices, expenses] = await Promise.all([
    apiGetSafe<Invoice[]>("/invoices", []),   // via /api/core/invoices
    apiGetSafe<Expense[]>("/expenses", []),   // via /api/core/expenses
  ]);
  return { invoices, expenses };
}

function sum<T>(arr: T[], pick: (x: T) => number) {
  return arr.reduce((s, x) => s + Number(pick(x) || 0), 0);
}
function fmtEUR(n: number) {
  return Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
}

export default async function DashboardPage() {
  const { invoices, expenses } = await getData();

  const totalPaid = sum(invoices.filter(i => i.status === "PAID"), i => i.amountTTC);
  const totalExp  = sum(expenses, e => e.amount);
  const cashflow  = totalPaid - totalExp;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card label="Factures encaissées (TTC)" value={fmtEUR(totalPaid)} />
        <Card label="Total dépenses" value={fmtEUR(totalExp)} />
        <Card label="Solde (encaissé - dépenses)" value={fmtEUR(cashflow)} />
      </div>

      {/* Charts + Filtres (client) */}
      <DashboardCharts invoices={invoices} expenses={expenses} />
    </div>
  );
}

/* petit composant simple côté server */
function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-xl font-semibold text-gray-900">{value}</div>
    </div>
  );
}

/* on importe le client component ici pour passer les données */
import DashboardCharts from "./dashboardcharts";


