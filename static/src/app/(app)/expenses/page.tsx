import { apiGetSafe } from "@/lib/api";
import type { Expense } from "@/types/domain";

type Stats = { total: number; month: number; count: number };

async function getData() {
  const [expenses, stats] = await Promise.all([
    apiGetSafe<Expense[]>("/expenses", []),
    apiGetSafe<Stats>("/expenses/stats", { total: 0, month: 0, count: 0 }),
  ]);
  return { expenses, stats };
}

export default async function ExpensesPage() {
  const { expenses, stats } = await getData();

  return (
    <div className="space-y-6">
      {/* Résumé haut de page */}
      <header className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          label="Total dépenses"
          value={Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
            stats.total
          )}
        />
        <Card
          label="Ce mois-ci"
          value={Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
            stats.month
          )}
        />
        <Card label="Nombre de dépenses" value={stats.count} />
      </header>

      {/* Tableau des dépenses */}
      <div className="overflow-hidden rounded-xl border border-#ededed bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="[&>th]:px-3 [&>th]:py-2 text-left">
              <th>Libellé</th>
              <th>Catégorie</th>
              <th>Date</th>
              <th>Montant</th>
              <th>TVA</th>
              <th>Justificatif</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id} className="border-t [&>td]:px-3 [&>td]:py-2">
                <td>{e.label}</td>
                <td>{e.category}</td>
                <td>{new Date(e.date).toLocaleDateString("fr-FR")}</td>
                <td>
                  {Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
                    e.amount
                  )}
                </td>
                <td>{e.tvaRate ? `${e.tvaRate}%` : "-"}</td>
                <td>
                  {e.receiptUrl ? (
                    <a
                      href={e.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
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
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  Aucune dépense
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* --- Composants locaux --- */

function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}