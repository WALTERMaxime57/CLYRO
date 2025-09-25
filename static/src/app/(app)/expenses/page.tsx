// static/src/app/(app)/expenses/page.tsx
import { apiGetSafe } from "@/lib/api";
import CreateExpenseButton from "@/components/expenses/CreateExpenseButton";

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: number;
  tvaRate?: number | null;
  date: string;
  receiptUrl?: string | null;
};

function formatEUR(n: number) {
  return Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
}

function isInCurrentMonth(d: Date) {
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export default async function ExpensesPage() {
  const res = await apiGetSafe<{ items: Expense[] }>("/expenses", { items: [] });
  const expenses = res.items;

  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const month = expenses
    .filter((e) => isInCurrentMonth(new Date(e.date)))
    .reduce((s, e) => s + Number(e.amount || 0), 0);

  return (
    <div className="space-y-6">
              <CreateExpenseButton/>
      {/* Header KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPI label="Total dépenses" value={formatEUR(total)} />
        <KPI label="Dépenses ce mois" value={formatEUR(month)} />
        <KPI label="Nombre" value={expenses.length} />
        <KPI label="Avec justificatif" value={expenses.filter((e) => !!e.receiptUrl).length} />
      </div>

      {/* Liste simple (tu peux garder ta vue avancée si tu en as une) */}
      <div className="rounded-xl border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="[&>th]:px-3 [&>th]:py-2 text-left">
              <th>Date</th>
              <th>Libellé</th>
              <th>Catégorie</th>
              <th className="text-right">Montant</th>
              <th>Justificatif</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id} className="border-t [&>td]:px-3 [&>td]:py-2">
                <td>{new Date(e.date).toLocaleDateString("fr-FR")}</td>
                <td>{e.label}</td>
                <td>{e.category}</td>
                <td className="text-right">{formatEUR(Number(e.amount || 0))}</td>
                <td>
                  {e.receiptUrl ? (
                    <a className="text-blue-600 hover:underline" href={`/api/core${e.receiptUrl}`} target="_blank">
                      Voir
                    </a>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-500">
                  Aucune dépense.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KPI({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xl font-semibold mt-1">{value}</div>
    </div>
  );
}
