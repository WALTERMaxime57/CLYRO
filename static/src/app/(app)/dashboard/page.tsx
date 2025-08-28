import DashboardCharts from "./dashboardcharts";

type Invoice = {
  id: string;
  amountTTC: number;
  issuedAt?: string;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | string;
};
type Expense = { id: string; amount: number; date?: string };

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}
async function getInvoices(): Promise<Invoice[]> {
  const res = await fetch(`${apiBase()}/invoices`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch invoices");
  return res.json();
}
async function getExpenses(): Promise<Expense[]> {
  const res = await fetch(`${apiBase()}/expenses`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch expenses");
  return res.json();
}
function eur(n: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n || 0);
}
function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default async function DashboardPage() {
  const [invoices, expenses] = await Promise.all([getInvoices(), getExpenses()]);
  const totalCA = invoices.reduce((s, i) => s + Number(i.amountTTC || 0), 0);
  const totalDep = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const result = totalCA - totalDep;

  // alertes simples
  const overdue = invoices.filter((i) => i.status === "OVERDUE").length;

  // comparaison mois en cours vs précédent pour dépenses
  const today = new Date();
  const currKey = monthKey(today);
  const prevKey = monthKey(new Date(today.getFullYear(), today.getMonth() - 1, 1));
  const depByMonth = new Map<string, number>();
  expenses.forEach((e) => {
    const k = e.date ? monthKey(new Date(e.date)) : currKey;
    depByMonth.set(k, (depByMonth.get(k) ?? 0) + Number(e.amount || 0));
  });
  const currDep = depByMonth.get(currKey) ?? 0;
  const prevDep = depByMonth.get(prevKey) ?? 0;
  const depDeltaPct = prevDep > 0 ? Math.round(((currDep - prevDep) / prevDep) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Hero / Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Bienvenue 👋</h1>
          <p className="mt-1 text-sm text-gray-600">
            Un aperçu clair de votre activité financière.
          </p>
        </div>
        <a
          href="/invoices/new"
          className="inline-flex items-center rounded-full bg-blue-600 text-white px-5 py-2 text-sm font-medium shadow-sm hover:bg-blue-700 transition"
        >
          + Nouvelle facture
        </a>
      </div>

      {/* Alertes */}
      <div className="space-y-2">
        {overdue > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3">
            ⚠️ Vous avez {overdue} facture(s) en retard.
          </div>
        )}
        {prevDep > 0 && currDep > prevDep * 1.2 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-700 px-4 py-3">
            📈 Vos dépenses ce mois-ci dépassent de {depDeltaPct}% celles du mois dernier.
          </div>
        )}
      </div>

      {/* KPI cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <p className="text-sm text-gray-500">Chiffre d’affaires</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{eur(totalCA)}</p>
        </div>
        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <p className="text-sm text-gray-500">Dépenses</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{eur(totalDep)}</p>
        </div>
        <div className={`bg-white border rounded-2xl p-6 shadow-sm`}>
          <p className="text-sm text-gray-500">Résultat</p>
          <p className={`text-3xl font-bold mt-2 ${result >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
            {eur(result)}
          </p>
        </div>
      </section>

      {/* Graphiques */}
      <DashboardCharts invoices={invoices} expenses={expenses} />
    </div>
  );
}
