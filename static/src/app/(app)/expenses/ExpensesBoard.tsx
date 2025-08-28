"use client";

import { useMemo, useState } from "react";
import UploadReceiptModal from "./UploadReceiptModal";
import EditExpenseModal from "./editexpenses";


type Expense = {
  id: string;
  label: string;
  category: string;
  amount: number;
  tvaRate?: number | null;
  date?: string;
  receiptUrl?: string | null;
};

export default function ExpensesBoard({
  initialExpenses,
  apiBase,
}: {
  initialExpenses: Expense[];
  apiBase: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("ALL");
  const [period, setPeriod] = useState<string>("CURRENT_MONTH");
  const [data, setData] = useState<Expense[]>(initialExpenses);
  const [uploadFor, setUploadFor] = useState<string | null>(null);
  const [editFor, setEditFor] = useState<Expense | null>(null);


  const eur = (n: number) =>
    new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(Number(n || 0));

  const categories = useMemo(() => {
    const s = new Set<string>();
    data.forEach((e) => e.category && s.add(e.category));
    return ["ALL", ...Array.from(s).sort()];
  }, [data]);

  

  function inPeriod(e: Expense) {
    if (period === "ALL" || !e.date) return true;
    const d = new Date(e.date);
    const today = new Date();
    if (period === "LAST_30") {
      const d30 = new Date();
      d30.setDate(today.getDate() - 30);
      return d >= d30 && d <= today;
    }
    if (period === "CURRENT_MONTH") {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
      return d >= start && d <= end;
    }
    return true;
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((e) => {
      if (q && !(`${e.label} ${e.category}`.toLowerCase().includes(q))) return false;
      if (category !== "ALL" && e.category !== category) return false;
      if (!inPeriod(e)) return false;
      return true;
    });
  }, [data, query, category, period]);

  const grouped = useMemo(() => {
    const map = new Map<string, Expense[]>();
    filtered.forEach((e) => {
      const key = e.date ? new Date(e.date).toISOString().slice(0, 10) : "Sans date";
      const arr = map.get(key) ?? [];
      arr.push(e);
      map.set(key, arr);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const totalFiltered = filtered.reduce((s, e) => s + Number(e.amount || 0), 0);

  function toCSV() {
    const header = ["date", "label", "category", "amount", "tvaRate"];
    const rows = filtered.map((e) => [
      e.date ? new Date(e.date).toISOString().slice(0, 10) : "",
      e.label,
      e.category,
      e.amount,
      e.tvaRate ?? "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "expenses.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportMonthlyPDF() {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    window.open(`${apiBase}/expenses/report?month=${ym}`, "_blank");
  }

  async function removeExpense(id: string) {
    if (!confirm("Supprimer cette dépense ?")) return;
    await fetch(`${apiBase}/expenses/${id}`, { method: "DELETE" }).catch(()=>{});
    window.location.reload();
  }
  

  return (
    <div className="space-y-4">
      {/* Filtres */}
      <div className="bg-white border rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher libellé / catégorie…"
          className="flex-1 border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200 text-gray-800 placeholder:text-gray-400"
        />
        <select
          className="border rounded-xl px-3 py-2 text-gray-800"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "ALL" ? "Toutes catégories" : c}
            </option>
          ))}
        </select>
        <select
          className="border rounded-xl px-3 py-2 text-gray-800"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="CURRENT_MONTH">Mois courant</option>
          <option value="LAST_30">30 derniers jours</option>
          <option value="ALL">Toutes les périodes</option>
        </select>
        <div className="flex items-center gap-2">
          <button
            onClick={toCSV}
            className="rounded-full border border-gray-300 bg-white text-gray-800 px-4 py-2 text-sm hover:bg-gray-50"
          >
            Export CSV
          </button>
          <button
            onClick={exportMonthlyPDF}
            className="rounded-full bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700"
          >
            Export PDF (mois)
          </button>
        </div>
      </div>

      {/* Total période */}
      <div className="text-sm text-gray-800">
        Total période filtrée : <span className="font-semibold">
          {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(totalFiltered)}
        </span>
      </div>

      {/* Liste journalisée */}
      <div className="space-y-6">
        {grouped.length === 0 ? (
          <div className="bg-white border rounded-2xl p-8 text-center text-gray-600 shadow-sm">
            Aucune dépense pour ces critères.
          </div>
        ) : (
          grouped.map(([day, rows]) => {
            const sum = rows.reduce((s, e) => s + Number(e.amount || 0), 0);
            const nice =
              day === "Sans date"
                ? "Sans date"
                : new Date(day).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                  });
            return (
              <div key={day} className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <div className="font-medium text-gray-900">{nice}</div>
                  <div className="text-sm text-gray-700">
                    {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(sum)}
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3">Libellé</th>
                      <th className="px-6 py-3">Catégorie</th>
                      <th className="px-6 py-3 text-right">Montant</th>
                      <th className="px-6 py-3 text-right">TVA</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {rows.map((e) => (
                      <tr key={e.id} className="hover:bg-gray-50 text-gray-800">
                        <td className="px-6 py-3 font-medium text-gray-900">{e.label}</td>
                        <td className="px-6 py-3">{e.category}</td>
                        <td className="px-6 py-3 text-right font-medium text-gray-900">
                          {eur(Number(e.amount))}
                        </td>
                        <td className="px-6 py-3 text-right">{e.tvaRate ?? 0}%</td>
                        <td className="px-6 py-3 text-right space-x-2">
                          {e.receiptUrl ? (
                            <a href={e.receiptUrl} target="_blank" className="text-blue-600 hover:underline">📎 Justificatif</a>
                             ) : (
                             <button onClick={() => setUploadFor(e.id)} className="rounded-full border border-gray-300 bg-white text-gray-800 px-3 py-1 text-xs hover:bg-gray-50">
                             + Justificatif
                            </button>
                              )}
                            <button onClick={() => setEditFor(e)} className="rounded-full border border-gray-300 bg-white text-gray-800 px-3 py-1 text-xs hover:bg-gray-50">
                              Modifier
                            </button>
                            <button onClick={() => removeExpense(e.id)} className="text-rose-600 hover:text-rose-700 text-xs">
                              Supprimer
                            </button>
                          </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })
        )}
      </div>

      {uploadFor && (
        <UploadReceiptModal
          expenseId={uploadFor}
          apiBase={apiBase}
          onDone={() => {
            setUploadFor(null);
            window.location.reload();
          }}
        />
      )}
      {editFor && (
  <EditExpenseModal
    expense={editFor}
    apiBase={apiBase}
    onClose={() => setEditFor(null)}
    onSaved={() => { setEditFor(null); window.location.reload(); }}
  />
)}

    </div>
  );
}
