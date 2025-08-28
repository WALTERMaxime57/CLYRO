"use client";

import { useState } from "react";
import EditInvoiceModal from "./editinvoices";

type InvoiceLite = {
  id: string;
  number: string;
  client: string;
  amountHT: number;
  tvaRate: number;
  issuedAt?: string;
  status: string;
};

export default function InvoiceActions({
  invoice,
  apiBase,
  pdfHref,
}: {
  invoice: InvoiceLite;
  apiBase: string;
  pdfHref: string;
}) {
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  async function del() {
    if (!confirm("Supprimer cette facture ?")) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/invoices/${invoice.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      window.location.reload();
    } catch {
      alert("Suppression impossible");
    } finally {
      setLoading(false);
    }
  }

  async function markPaid() {
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/invoices/${invoice.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" }),
      });
      if (!res.ok) throw new Error(await res.text());
      window.location.reload();
    } catch {
      alert("Action impossible");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 justify-end">
        <a
          href={pdfHref}
          target="_blank"
          className="rounded-full border border-gray-300 bg-white text-gray-800 px-3 py-1 text-xs hover:bg-gray-50"
        >
          PDF
        </a>
        <button
          onClick={() => setEditing(true)}
          className="rounded-full border border-gray-300 bg-white text-gray-800 px-3 py-1 text-xs hover:bg-gray-50"
        >
          Éditer
        </button>
        <button
          onClick={markPaid}
          disabled={loading}
          className="rounded-full bg-blue-600 text-white px-3 py-1 text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          Marquer payée
        </button>
        <button
          onClick={del}
          disabled={loading}
          className="text-red-600 hover:text-red-700"
          title="Supprimer"
        >
          🗑️
        </button>
      </div>

      {editing && (
        <EditInvoiceModal
          invoice={invoice}
          apiBase={apiBase}
          onClose={() => setEditing(false)}
          onSaved={() => { setEditing(false); window.location.reload(); }}
        />
      )}
    </>
  );
}
