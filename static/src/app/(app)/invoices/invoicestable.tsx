// static/src/components/invoices/InvoicesTable.tsx
"use client";

import { useMemo, useState } from "react";

type Invoice = {
  id: string; number: string; client: string;
  amountHT: number; tvaRate: number; amountTTC: number;
  status: "DRAFT"|"PENDING"|"PAID"|"OVERDUE";
  issuedAt?: string;
};

export default function InvoicesTable({
  initialInvoices,
  apiBase,
}: {
  initialInvoices: Invoice[];
  apiBase: string;
}) {
  const [data, setData] = useState<Invoice[]>(initialInvoices);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"ALL" | Invoice["status"]>("ALL");
  const [sort, setSort] = useState<"date" | "number" | "amount">("date");
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState<Record<string, boolean>>({});
  const pageSize = 10;

  const eur = (n: number) =>
    new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(Number(n || 0));

  const filtered = useMemo(() => {
    let arr = [...data];

    // recherche
    const q = query.trim().toLowerCase();
    if (q) arr = arr.filter(i => i.number.toLowerCase().includes(q) || i.client.toLowerCase().includes(q));

    // filtre statut
    if (status !== "ALL") arr = arr.filter(i => i.status === status);

    // tri
    arr.sort((a, b) => {
      if (sort === "number") return a.number.localeCompare(b.number);
      if (sort === "amount") return Number(b.amountTTC) - Number(a.amountTTC);
      // date (issuedAt) — fallback: PA en tête
      const da = a.issuedAt ? +new Date(a.issuedAt) : 0;
      const db = b.issuedAt ? +new Date(b.issuedAt) : 0;
      return db - da;
    });

    return arr;
  }, [data, query, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);

  function toggleAll(checked: boolean) {
    const obj: Record<string, boolean> = {};
    current.forEach(i => (obj[i.id] = checked));
    setSelection(obj);
  }
  function toggleOne(id: string, checked: boolean) {
    setSelection(s => ({ ...s, [id]: checked }));
  }
  const selectedIds = Object.entries(selection).filter(([, v]) => v).map(([k]) => k);

  function toCSV(invs: Invoice[]) {
    const header = ["id","number","client","amountHT","tvaRate","amountTTC","status","issuedAt"];
    const rows = invs.map(i => [
      i.id, i.number, i.client, i.amountHT, i.tvaRate, i.amountTTC, i.status, i.issuedAt ?? ""
    ]);
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "invoices.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  async function bulkMarkPaid() {
    if (selectedIds.length === 0) return;
    await Promise.all(
      selectedIds.map(id =>
        fetch(`${apiBase}/invoices/${id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "PAID" }),
        })
      )
    ).catch(() => {});
    // maj locale
    setData(d => d.map(i => selectedIds.includes(i.id) ? { ...i, status: "PAID" } : i));
    setSelection({});
  }

  async function bulkDelete() {
    if (selectedIds.length === 0) return;
    await Promise.all(
      selectedIds.map(id =>
        fetch(`${apiBase}/invoices/${id}`, { method: "DELETE" })
      )
    ).catch(() => {});
    setData(d => d.filter(i => !selectedIds.includes(i.id)));
    setSelection({});
  }

  async function markPaid(id: string) {
    await fetch(`${apiBase}/invoices/${id}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" })
    }).catch(()=>{});
    setData(d => d.map(i => i.id === id ? { ...i, status: "PAID" } : i));
  }

  async function remove(id: string) {
    await fetch(`${apiBase}/invoices/${id}`, { method: "DELETE" }).catch(()=>{});
    setData(d => d.filter(i => i.id !== id));
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
        <div className="flex-1">
          <input
            value={query}
            onChange={e=>{ setQuery(e.target.value); setPage(1); }}
            placeholder="Rechercher par numéro ou client…"
            className="w-full md:max-w-sm border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200 text-gray-800 placeholder:text-gray-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={status}
            onChange={e=>{ setStatus(e.target.value as any); setPage(1); }}
            className="border rounded-xl px-3 py-2 text-gray-800"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="DRAFT">Brouillon</option>
            <option value="PENDING">En attente</option>
            <option value="PAID">Payée</option>
            <option value="OVERDUE">En retard</option>
          </select>
          <select
            value={sort}
            onChange={e=> setSort(e.target.value as any)}
            className="border rounded-xl px-3 py-2 text-gray-800"
          >
            <option value="date">Trier par date</option>
            <option value="number">Trier par N°</option>
            <option value="amount">Trier par Montant</option>
          </select>
          <button
            onClick={()=> toCSV(filtered)}
            className="inline-flex items-center rounded-full border border-gray-300 bg-white text-gray-800 px-4 py-2 text-sm font-medium hover:bg-gray-50 transition"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Actions de masse */}
      <div className="flex items-center gap-2">
        <button
          onClick={bulkMarkPaid}
          className="inline-flex items-center rounded-full bg-blue-600 text-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-blue-700 transition disabled:opacity-50"
          disabled={selectedIds.length===0}
        >
          Marquer payées
        </button>
        <button
          onClick={bulkDelete}
          className="inline-flex items-center rounded-full border border-gray-300 bg-white text-gray-800 px-4 py-2 text-sm font-medium hover:bg-gray-50 transition disabled:opacity-50"
          disabled={selectedIds.length===0}
        >
          Supprimer
        </button>
        {selectedIds.length > 0 && (
          <span className="text-sm text-gray-700">{selectedIds.length} sélectionnée(s)</span>
        )}
      </div>

      {/* Table */}
      <div className="bg-white shadow-sm border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3">
                <input
                  type="checkbox"
                  onChange={e=> toggleAll(e.target.checked)}
                  checked={current.length>0 && current.every(i => selection[i.id])}
                />
              </th>
              <th className="px-6 py-3">N°</th>
              <th className="px-6 py-3">Client</th>
              <th className="px-6 py-3 text-right">HT</th>
              <th className="px-6 py-3 text-right">TVA</th>
              <th className="px-6 py-3 text-right">TTC</th>
              <th className="px-6 py-3">Statut</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {current.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-10 text-center text-gray-600">
                  Aucune facture pour ces critères.
                </td>
              </tr>
            ) : current.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50 text-gray-800">
                <td className="px-6 py-3">
                  <input
                    type="checkbox"
                    checked={!!selection[inv.id]}
                    onChange={e=> toggleOne(inv.id, e.target.checked)}
                  />
                </td>
                <td className="px-6 py-3 font-medium text-gray-900">{inv.number}</td>
                <td className="px-6 py-3">{inv.client}</td>
                <td className="px-6 py-3 text-right">{eur(inv.amountHT)}</td>
                <td className="px-6 py-3 text-right">{Number(inv.tvaRate)}%</td>
                <td className="px-6 py-3 text-right font-medium text-gray-900">{eur(inv.amountTTC)}</td>
                <td className="px-6 py-3">
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium
                    ${inv.status === "PAID" ? "bg-emerald-100 text-emerald-700" :
                      inv.status === "PENDING" ? "bg-amber-100 text-amber-700" :
                      inv.status === "OVERDUE" ? "bg-rose-100 text-rose-700" :
                      "bg-gray-100 text-gray-700"}`}>
                    {inv.status === "DRAFT" ? "BROUILLON" :
                     inv.status === "PENDING" ? "EN ATTENTE" :
                     inv.status === "PAID" ? "PAYÉE" : "EN RETARD"}
                  </span>
                </td>
                <td className="px-6 py-3 text-right space-x-2">
                  {inv.status !== "PAID" && (
                    <button onClick={()=> markPaid(inv.id)}
                      className="rounded-full bg-blue-600 text-white px-3 py-1 text-xs font-medium hover:bg-blue-700 transition">
                      Marquer payée
                    </button>
                  )}
                  <button onClick={()=> remove(inv.id)}
                    className="rounded-full border border-gray-300 bg-white text-gray-800 px-3 py-1 text-xs font-medium hover:bg-gray-50 transition">
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="px-6 py-4 border-t flex items-center justify-between text-sm">
          <div className="text-gray-700">
            Page {page} / {totalPages} — {filtered.length} résultat(s)
          </div>
          <div className="space-x-2">
            <button
              onClick={()=> setPage(p => Math.max(1, p-1))}
              disabled={page===1}
              className="rounded-full border border-gray-300 bg-white text-gray-800 px-4 py-1.5 hover:bg-gray-50 disabled:opacity-50"
            >
              Précédent
            </button>
            <button
              onClick={()=> setPage(p => Math.min(totalPages, p+1))}
              disabled={page===totalPages}
              className="rounded-full border border-gray-300 bg-white text-gray-800 px-4 py-1.5 hover:bg-gray-50 disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
