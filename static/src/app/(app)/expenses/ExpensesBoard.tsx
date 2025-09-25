// static/src/app/(app)/expenses/ExpensesBoard.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import EditExpenseModal from "./editexpenses";
import UploadReceiptModal from "./UploadReceiptModal";
import { useRouter } from "next/navigation";

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: number;
  tvaRate?: number | null;
  date: string;                // ISO string
  receiptUrl?: string | null;
};

type ListResponse = { items: Expense[]; total?: number; page?: number; limit?: number };

function formatEUR(n: number) {
  return Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
}

export default function ExpensesBoard() {
  const router = useRouter();

  // ---------------- State ----------------
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Expense[]>([]);

  // Modale édition
  const [editing, setEditing] = useState<Expense | null>(null);

  // Modale upload justificatif
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadExpenseId, setUploadExpenseId] = useState<string | null>(null);

  // Pagination simple (optionnel)
  const [page, setPage] = useState(1);
  const limit = 20;

  // ---------------- Data fetch ----------------
  async function fetchList(p = page) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/core/expenses?page=${p}&limit=${limit}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`GET /expenses failed (${res.status})`);
      const j = (await res.json()) as ListResponse;
      setItems(Array.isArray(j) ? (j as any) : (j.items ?? []));
    } catch (e: any) {
      setError(e?.message || "Impossible de charger les dépenses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const totals = useMemo(() => {
    const total = items.reduce((s, e) => s + Number(e.amount || 0), 0);
    const withReceipt = items.filter((e) => !!e.receiptUrl).length;
    return { total, withReceipt };
  }, [items]);

  // ---------------- Actions ----------------
  async function remove(id: string) {
    if (!confirm("Supprimer cette dépense ?")) return;
    try {
      const res = await fetch(`/api/core/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`DELETE failed (${res.status})`);
      await fetchList();
      router.refresh();
    } catch (e: any) {
      alert(e?.message || "Suppression impossible.");
    }
  }

  function openEdit(row: Expense) {
    // s'assurer d'une date string
    const safeDate = row.date ?? new Date().toISOString();
    setEditing({ ...row, date: safeDate });
  }

  function openUpload(id: string) {
    setUploadExpenseId(id);
    setUploadOpen(true);
  }

  async function exportMonthlyPDF() {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    window.open(`/api/core/reports/monthly/pdf?month=${ym}`, "_blank");
  }

  // ---------------- Render ----------------
  return (
    <div className="space-y-6">
      {/* Header actions + KPIs */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full md:w-auto">
          <KPI label="Total (page)" value={formatEUR(totals.total)} />
          <KPI label="Dépenses (page)" value={items.length} />
          <KPI label="Avec justificatif" value={totals.withReceipt} />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchList()}
            className="rounded-lg border px-3 py-2 hover:bg-gray-50"
            title="Rafraîchir"
          >
            Rafraîchir
          </button>
          <button
            onClick={exportMonthlyPDF}
            className="rounded-lg bg-blue-600 text-white px-4 py-2 hover:bg-blue-700"
          >
            PDF mensuel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="[&>th]:px-3 [&>th]:py-2 text-left">
              <th>Date</th>
              <th>Libellé</th>
              <th>Catégorie</th>
              <th className="text-right">Montant</th>
              <th>Justificatif</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  Chargement…
                </td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-red-600">
                  {error}
                </td>
              </tr>
            )}
            {!loading && !error && items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  Aucune dépense.
                </td>
              </tr>
            )}
            {!loading &&
              !error &&
              items.map((row) => (
                <tr key={row.id} className="border-t [&>td]:px-3 [&>td]:py-2">
                  <td>{row.date ? new Date(row.date).toLocaleDateString("fr-FR") : "—"}</td>
                  <td className="max-w-[24rem] truncate" title={row.label}>
                    {row.label}
                  </td>
                  <td>{row.category}</td>
                  <td className="text-right">{formatEUR(Number(row.amount || 0))}</td>
                  <td>
                    {row.receiptUrl ? (
                      <a className="text-blue-600 hover:underline" href={`/api/core${row.receiptUrl}`} target="_blank">
                        Voir
                      </a>
                    ) : (
                      <button className="text-blue-600 hover:underline" onClick={() => openUpload(row.id)}>
                        Ajouter
                      </button>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-3">
                      <button className="text-blue-600 hover:underline" onClick={() => openEdit(row)}>
                        Modifier
                      </button>
                      <button className="text-red-600 hover:underline" onClick={() => remove(row.id)}>
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination simple (optionnel) */}
      <div className="flex items-center justify-end gap-2">
        <button
          className="rounded-lg border px-3 py-1 disabled:opacity-50"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
        >
          ← Précédent
        </button>
        <div className="text-sm text-gray-600">Page {page}</div>
        <button
          className="rounded-lg border px-3 py-1"
          onClick={() => setPage((p) => p + 1)}
        >
          Suivant →
        </button>
      </div>

      {/* Modale Édition */}
      {editing && (
        <EditExpenseModal
          open={true}
          onClose={() => setEditing(null)}
          // Ceinture & bretelles : assure `date` non undefined
          expense={{ ...editing, date: editing.date ?? new Date().toISOString() }}
          apiBase="/api/core"
          onSaved={() => {
            setEditing(null);
            fetchList();
            router.refresh();
          }}
        />
      )}

      {/* Modale Upload justificatif */}
      {uploadOpen && uploadExpenseId && (
        <UploadReceiptModal
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
          expenseId={uploadExpenseId}
          apiBase="/api/core"
          onUploaded={() => {
            setUploadOpen(false);
            fetchList();
            router.refresh();
          }}
        />
      )}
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
