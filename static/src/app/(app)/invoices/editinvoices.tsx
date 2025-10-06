// static/src/app/(app)/invoices/editinvoices.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Invoice = {
  id: string;
  number: string;
  client: string;
  amountHT: number;
  tvaRate: number;
  amountTTC: number;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | "CANCELED";
  issuedAt: string; // ISO
};

const cls = {
  input:
    "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
  btnPrimary:
    "inline-flex items-center justify-center rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60",
  btnSecondary:
    "inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60",
  label: "text-xs text-gray-600",
};

export default function EditInvoiceModal({
  open,
  onClose,
  invoice,
  apiBase = "/api/core",
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  invoice: Invoice;
  apiBase?: string;
  onSaved?: (updated: Invoice) => void;
}) {
  const router = useRouter();
  const firstRef = useRef<HTMLInputElement | null>(null);

  const [f, setF] = useState({
    number: invoice.number,
    client: invoice.client,
    amountHT: String(invoice.amountHT ?? 0),
    tvaRate: String(invoice.tvaRate ?? 0),
    issuedAt: (invoice.issuedAt ?? new Date().toISOString()).slice(0, 10),
    status: invoice.status as Invoice["status"],
  });
  const [checking, setChecking] = useState(false);
  const [dup, setDup] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // focus / reset
  useEffect(() => {
    if (open) {
      setTimeout(() => firstRef.current?.focus(), 0);
      setDup(null);
      setErr(null);
    }
  }, [open]);

  // Aperçu TTC
  const amounts = useMemo(() => {
    const ht = Number(f.amountHT);
    const tva = Number(f.tvaRate);
    const validHT = Number.isFinite(ht) ? ht : 0;
    const validTVA = Number.isFinite(tva) ? tva : 0;
    const ttc = Math.round(validHT * (1 + validTVA / 100) * 100) / 100;
    return { ht: validHT, tva: validTVA, ttc };
  }, [f.amountHT, f.tvaRate]);

  const isValid =
    f.number.trim().length > 0 &&
    f.client.trim().length > 0 &&
    amounts.ht >= 0 &&
    amounts.tva >= 0;

  // Détection duplication n° (best-effort en front via /invoices?q=...)
  async function checkDuplicateNumber(next: string) {
    setChecking(true);
    setDup(null);
    try {
      const r = await fetch(`${apiBase}/invoices?q=${encodeURIComponent(next)}&limit=5`);
      if (r.ok) {
        const j = await r.json();
        const items = Array.isArray(j) ? j : j.items ?? [];
        const collision = items.find((it: any) => it.number === next && it.id !== invoice.id);
        if (collision) setDup(`Le numéro ${next} est déjà utilisé.`);
      }
    } finally {
      setChecking(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || saving) return;
    setSaving(true);
    setErr(null);

    try {
      const res = await fetch(`${apiBase}/invoices/${invoice.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: f.number.trim(),
          client: f.client.trim(),
          amountHT: amounts.ht,
          tvaRate: amounts.tva,
          issuedAt: f.issuedAt,
          status: f.status,
        }),
      });
      if (!res.ok) {
        let msg = `Échec mise à jour (${res.status})`;
        try {
          const j = await res.json();
          msg = j?.error || j?.message || msg;
        } catch {
          const t = await res.text().catch(() => "");
          msg = t || msg;
        }
        throw new Error(msg);
      }
      const updated = (await res.json()) as Invoice;
      onSaved?.(updated);
      onClose();
      router.refresh();
    } catch (e: any) {
      setErr(e?.message || "Erreur inconnue.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <Modal title="Modifier la facture" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Numéro">
            <input
              ref={firstRef}
              className={cls.input}
              value={f.number}
              onChange={(e) => {
                const v = e.target.value;
                setF((s) => ({ ...s, number: v }));
              }}
              onBlur={() => checkDuplicateNumber(f.number)}
              required
              aria-invalid={Boolean(dup)}
            />
            {checking && <div className="text-xs text-gray-500 mt-1">Vérification…</div>}
            {dup && <div className="text-xs text-red-600 mt-1">{dup}</div>}
          </Field>

          <Field label="Client">
            <input
              className={cls.input}
              value={f.client}
              onChange={(e) => setF((s) => ({ ...s, client: e.target.value }))}
              required
            />
          </Field>

          <Field label="Montant HT (€)">
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              className={cls.input}
              value={f.amountHT}
              onChange={(e) => setF((s) => ({ ...s, amountHT: e.target.value }))}
              required
            />
          </Field>

          <Field label="TVA (%)">
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              className={cls.input}
              value={f.tvaRate}
              onChange={(e) => setF((s) => ({ ...s, tvaRate: e.target.value }))}
              required
            />
          </Field>

          <Field label="Date d’émission">
            <input
              type="date"
              className={cls.input}
              value={f.issuedAt}
              onChange={(e) => setF((s) => ({ ...s, issuedAt: e.target.value }))}
            />
          </Field>

          <Field label="Statut">
            <select
              className={cls.input}
              value={f.status}
              onChange={(e) => setF((s) => ({ ...s, status: e.target.value as Invoice["status"] }))}
            >
              <option value="DRAFT">Brouillon</option>
              <option value="PENDING">En attente</option>
              <option value="PAID">Payée</option>
              <option value="OVERDUE">En retard</option>
              <option value="CANCELED">Annulée</option>
            </select>
          </Field>
        </div>

        {/* Aperçu TTC */}
        <div className="text-sm text-gray-600">
          Aperçu TTC :{" "}
          <span className="font-semibold">
            {Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amounts.ttc)}
          </span>{" "}
          (HT {amounts.ht.toFixed(2)} € + TVA {amounts.tva}%)
        </div>

        {err && (
          <div className="text-sm text-red-600" role="alert">
            {err}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={cls.btnSecondary} onClick={onClose} disabled={saving}>
            Annuler
          </button>
          <button type="submit" className={cls.btnPrimary} disabled={!isValid || Boolean(dup) || saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className={cls.label}>{label}</span>
      {children}
    </label>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40">
      <div className="w-full max-w-2xl rounded-xl bg-white p-4 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="font-semibold">{title}</div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Fermer">
            ✕
          </button>
        </div>
        <div className="pt-3">{children}</div>
      </div>
    </div>
  );
}
