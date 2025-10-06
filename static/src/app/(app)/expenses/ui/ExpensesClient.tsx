"use client";

import useSWR from "swr";
import { useMemo, useState } from "react";
import CreateExpenseButton from "@/components/expenses/CreateExpenseButton";
import UploadReceiptModal from "../UploadReceiptModal";

const fetcher = (url: string) =>
  fetch(url, { credentials: "include", cache: "no-store" }).then(async (r) => {
    const t = await r.text();
    try { return JSON.parse(t || "null"); } catch { return { parseError: t }; }
  });

const cls = {
  input: "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
  select: "rounded-lg border px-3 py-2 text-sm",
  btn: "rounded-lg border px-3 py-2 text-sm",
};

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: string | number;
  tvaRate?: string | number | null;
  date: string;
  receiptUrl?: string | null;
};

export default function ExpensesClient() {
  // —— Filtres & pagination
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>("");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const qs = useMemo(() => {
    const s = new URLSearchParams();
    if (q) s.set("q", q);
    if (category) s.set("category", category);
    if (from) s.set("from", from);
    if (to) s.set("to", to);
    s.set("page", String(page));
    s.set("limit", String(limit));
    return s.toString();
  }, [q, category, from, to, page]);

  const url = `/api/core/expenses?${qs}`;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher, { revalidateOnFocus: true });

  const items: Expense[] = data?.items ?? [];
  const total: number = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / limit));

  // —— State upload modal
  const [uploadFor, setUploadFor] = useState<string | null>(null);

  // —— Actions
  async function del(id: string) {
    if (!confirm("Supprimer cette dépense ?")) return;
    const r = await fetch(`/api/core/expenses/${id}`, { method: "DELETE", credentials: "include" });
    if (r.ok) mutate(); else alert("Suppression impossible");
  }
  function exportCsv() {
    window.open(`/api/core/expenses/export.csv`, "_blank");
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header / toolbar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Dépenses</h1>
          <p className="text-sm text-gray-500">Suivez vos dépenses, joignez des justificatifs, exportez en CSV.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCsv} className={cls.btn}>Export CSV</button>
          <CreateExpenseButton />
        </div>
      </div>

      {/* Filtres */}
      <div className="rounded-xl border p-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <div className="md:col-span-2">
            <input className={cls.input} placeholder="Rechercher (libellé, catégorie…)"
              value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
          <div>
            <select className={cls.select} value={category} onChange={(e)=>{ setCategory(e.target.value); setPage(1); }}>
              <option value="">Toutes catégories</option>
              <option value="Général">Général</option>
              <option value="Fournitures">Fournitures</option>
              <option value="Transport">Transport</option>
              <option value="Logiciels">Logiciels</option>
              <option value="Marketing">Marketing</option>
            </select>
          </div>
          <div><input type="date" className={cls.input} value={from} onChange={(e)=>{ setFrom(e.target.value); setPage(1); }} /></div>
          <div><input type="date" className={cls.input} value={to} onChange={(e)=>{ setTo(e.target.value); setPage(1); }} /></div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left">
              <th className="px-3 py-2">Libellé</th>
              <th className="px-3 py-2 text-center">Catégorie</th>
              <th className="px-3 py-2 text-right">Montant</th>
              <th className="px-3 py-2 text-center">Date</th>
              <th className="px-3 py-2 text-right">Justif.</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-500">Chargement…</td></tr>}
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-500">Aucune dépense</td></tr>
            )}
            {items.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="px-3 py-2">{e.label}</td>
                <td className="px-3 py-2 text-center">{e.category}</td>
                <td className="px-3 py-2 text-right">{Number(e.amount).toFixed(2)} €{e.tvaRate!=null ? <span className="text-gray-500"> (TVA {e.tvaRate}%)</span> : null}</td>
                <td className="px-3 py-2 text-center">{new Date(e.date).toLocaleDateString("fr-FR")}</td>
                <td className="px-3 py-2 text-right">
                  {e.receiptUrl ? (
                    <a href={e.receiptUrl} target="_blank" className="text-blue-600 hover:underline">Ouvrir</a>
                  ) : (
                    <button className={cls.btn} onClick={()=>setUploadFor(e.id)}>Uploader</button>
                  )}
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end">
                    <button className="rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"
                      onClick={()=>del(e.id)}>Suppr.</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">Total : {total}</div>
        <div className="flex items-center gap-2">
          <button className={cls.btn} onClick={()=>setPage(p => Math.max(1, p-1))} disabled={page<=1}>Préc.</button>
          <span className="text-sm">Page {page} / {pages}</span>
          <button className={cls.btn} onClick={()=>setPage(p => Math.min(pages, p+1))} disabled={page>=pages}>Suiv.</button>
        </div>
      </div>

      {/* Modal upload justificatif */}
      {uploadFor && (
        <UploadReceiptModal
          open={true}
          onClose={() => setUploadFor(null)}
          expenseId={uploadFor}
          onUploaded={() => { setUploadFor(null); mutate(); }}
        />
      )}
    </div>
  );
}