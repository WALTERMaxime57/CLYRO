"use client";

import useSWR from "swr";
import { useMemo, useState } from "react";
import CreateInvoicesButton from "@/components/invoices/CreateInvoicesButton";
import StatusBadge from "../statusbadge";

const fetcher = (url: string) =>
  fetch(url, { credentials: "include", cache: "no-store" }).then(async (r) => {
    const t = await r.text();
    try {
      return JSON.parse(t || "null");
    } catch {
      return { parseError: t };
    }
  });

const cls = {
  input: "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
  select: "rounded-lg border px-3 py-2 text-sm",
  btn: "rounded-lg border px-3 py-2 text-sm",
  btnPrimary: "rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700",
  toolbar: "flex flex-col gap-3 md:flex-row md:items-center md:justify-between",
};

type Invoice = {
  id: string;
  number: string;
  client: string;
  amountHT: string | number;
  amountTTC: string | number;
  tvaRate: string | number;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | "CANCELED";
  issuedAt: string;
};

export default function InvoicesClient() {
  // —— Filtres & pagination
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const qs = useMemo(() => {
    const s = new URLSearchParams();
    if (q) s.set("q", q);
    if (statusFilter) s.set("status", statusFilter);
    if (from) s.set("from", from);
    if (to) s.set("to", to);
    s.set("page", String(page));
    s.set("limit", String(limit));
    return s.toString();
  }, [q, statusFilter, from, to, page]);

  const url = `/api/core/invoices?${qs}`;
  const { data, error, isLoading, mutate } = useSWR(url, fetcher, { revalidateOnFocus: true });
  const items: Invoice[] = data?.items ?? [];
  const total: number = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / limit));

  // —— Actions
  async function del(id: string) {
    if (!confirm("Supprimer cette facture ?")) return;
    const r = await fetch(`/api/core/invoices/${id}`, { method: "DELETE", credentials: "include" });
    if (r.ok) mutate();
    else alert("Suppression impossible");
  }

  async function duplicate(id: string) {
    const r = await fetch(`/api/core/invoices/${id}/duplicate`, { method: "POST", credentials: "include" });
    if (r.ok) mutate();
    else alert("Duplication impossible");
  }

  async function updateStatus(id: string, newStatus: Invoice["status"]) {
    const r = await fetch(`/api/core/invoices/${id}/status`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: newStatus }),
    });
    if (r.ok) mutate();
    else alert("Changement de statut impossible");
  }

  function pdf(id: string) {
    window.open(`/api/core/invoices/${id}/pdf`, "_blank");
  }

  function exportCsv() {
    window.open(`/api/core/invoices/export.csv`, "_blank");
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header / toolbar */}
      <div className={cls.toolbar}>
        <div>
          <h1 className="text-xl font-semibold">Factures</h1>
          <p className="text-sm text-gray-500">Gérez vos factures, exportez en CSV et générez des PDF.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCsv} className={cls.btn}>Export CSV</button>
          <CreateInvoicesButton />
        </div>
      </div>

      {/* Filtres */}
      <div className="rounded-xl border p-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <div className="md:col-span-2">
            <input
              className={cls.input}
              placeholder="Rechercher (#, client…)"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
            />
          </div>
          <div>
            <select
              className={cls.select}
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">Tous statuts</option>
              <option value="DRAFT">Brouillon</option>
              <option value="PENDING">En attente</option>
              <option value="PAID">Payée</option>
              <option value="OVERDUE">En retard</option>
              <option value="CANCELED">Annulée</option>
            </select>
          </div>
          <div>
            <input type="date" className={cls.input} value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          </div>
          <div>
            <input type="date" className={cls.input} value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Client</th>
              <th className="px-3 py-2 text-right">HT</th>
              <th className="px-3 py-2 text-right">TTC</th>
              <th className="px-3 py-2">Statut</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-500">Chargement…</td></tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-500">Aucune facture</td></tr>
            )}
            {items.map((i) => (
              <tr key={i.id} className="border-t">
                <td className="px-3 py-2">{i.number}</td>
                <td className="px-3 py-2">{i.client}</td>
                <td className="px-3 py-2 text-right">{Number(i.amountHT).toFixed(2)} €</td>
                <td className="px-3 py-2 text-right">{Number(i.amountTTC).toFixed(2)} €</td>
                <td className="px-3 py-2"><StatusBadge status={i.status} /></td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap justify-end gap-2">
                    <button className={cls.btn} onClick={() => pdf(i.id)}>PDF</button>
                    <select
                      className="rounded border px-2 py-1 text-xs"
                      value={i.status}
                      onChange={(e) => updateStatus(i.id, e.target.value as Invoice["status"])}
                    >
                      <option value="DRAFT">Brouillon</option>
                      <option value="PENDING">En attente</option>
                      <option value="PAID">Payée</option>
                      <option value="OVERDUE">En retard</option>
                      <option value="CANCELED">Annulée</option>
                    </select>
                    <button className={cls.btn} onClick={() => duplicate(i.id)}>Dupliquer</button>
                    <button
                      className="rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"
                      onClick={() => del(i.id)}
                    >
                      Suppr.
                    </button>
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
          <button className={cls.btn} onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>Préc.</button>
          <span className="text-sm">Page {page} / {pages}</span>
          <button className={cls.btn} onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page >= pages}>Suiv.</button>
        </div>
      </div>
    </div>
  );
}