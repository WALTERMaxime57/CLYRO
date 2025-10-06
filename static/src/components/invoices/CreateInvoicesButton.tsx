// static/src/components/invoices/CreateInvoicesButton.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Styles utilitaires
const cls = {
  btnPrimary:
    "inline-flex items-center justify-center rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60",
  btnSecondary:
    "inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60",
  input:
    "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
  label: "text-xs text-gray-600",
};

function genNumber() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `INV-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(
    d.getHours()
  )}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

const TVA_PRESETS = [0, 5.5, 10, 20];

export default function CreateInvoicesButton({
  label = "+ Nouvelle facture",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`${cls.btnPrimary} ${className}`}
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      <CreateInvoiceModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CreateInvoiceModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  // Hydrate depuis localStorage (dernier client / tva)
  const lastClient = typeof window !== "undefined" ? localStorage.getItem("clyro:lastClient") ?? "" : "";
  const lastTVA = typeof window !== "undefined" ? Number(localStorage.getItem("clyro:lastTVA") ?? "20") : 20;

  const [form, setForm] = useState({
    number: genNumber(),
    client: lastClient || "Nouveau client",
    amountHT: "0",
    tvaRate: String(Number.isFinite(lastTVA) ? lastTVA : 20),
    issuedAt: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
    dueAt: "", // optionnel, non requis par le Core
    status: "DRAFT" as "DRAFT" | "PENDING" | "PAID" | "OVERDUE",
    openAfter: true, // option
  });

  const [clientSuggestions, setClientSuggestions] = useState<string[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Focus + reset à l'ouverture/fermeture
  useEffect(() => {
    if (open) {
      setTimeout(() => firstInputRef.current?.focus(), 0);
      try {
        const raw = localStorage.getItem("clyro:clients");
        if (raw) setClientSuggestions(JSON.parse(raw));
      } catch {}
    } else {
      setForm({
        number: genNumber(),
        client: lastClient || "Nouveau client",
        amountHT: "0",
        tvaRate: String(Number.isFinite(lastTVA) ? lastTVA : 20),
        issuedAt: new Date().toISOString().slice(0, 10),
        dueAt: "",
        status: "DRAFT",
        openAfter: true,
      });
      setErr(null);
      setSubmitting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Calcul TTC (aperçu client-side)
  const amounts = useMemo(() => {
    const ht = Number(form.amountHT);
    const tva = Number(form.tvaRate);
    const validHT = Number.isFinite(ht) ? ht : 0;
    const validTVA = Number.isFinite(tva) ? tva : 0;
    const ttc = Math.round(validHT * (1 + validTVA / 100) * 100) / 100;
    return { ht: validHT, tva: validTVA, ttc };
  }, [form.amountHT, form.tvaRate]);

  const isValid =
    form.number.trim().length > 0 &&
    form.client.trim().length > 0 &&
    amounts.ht >= 0 &&
    amounts.tva >= 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || submitting) return;

    setSubmitting(true);
    setErr(null);

    try {
      // payload minimal conforme à ton Core
      const payload = {
        number: form.number.trim(),
        client: form.client.trim(),
        amountHT: amounts.ht,
        tvaRate: amounts.tva,
        issuedAt: form.issuedAt, // le Core fera new Date(issuedAt)
        status: form.status, // DRAFT par défaut
        // dueAt non géré dans le modèle actuel → ignoré côté Core
      };

      const r = await fetch("/api/core/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!r.ok) {
        let msg = `Création facture impossible (${r.status})`;
        try {
          const j = await r.json();
          msg = j?.error || j?.message || msg;
        } catch {
          const t = await r.text().catch(() => "");
          msg = t || msg;
        }
        throw new Error(msg);
      }

      // Mémoriser le client et le TVA pour les prochaines factures
      try {
        localStorage.setItem("clyro:lastClient", payload.client);
        localStorage.setItem("clyro:lastTVA", String(payload.tvaRate));
        // suggestions (liste unique max 8)
        const raw = localStorage.getItem("clyro:clients");
        const current = raw ? (JSON.parse(raw) as string[]) : [];
        const next = Array.from(new Set([payload.client, ...current])).slice(0, 8);
        localStorage.setItem("clyro:clients", JSON.stringify(next));
      } catch {}

      onClose();
      if (form.openAfter) {
        // Option : aller voir la liste de factures
        router.replace("/invoices");
      }
      router.refresh();
    } catch (e: any) {
      setErr(e?.message || "Erreur inconnue.");
    } finally {
      setSubmitting(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") onClose();
  }

  if (!open) return null;

  return (
    <Modal title="Créer une facture" onClose={onClose} onKeyDown={onKeyDown}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Numéro">
            <div className="flex gap-2">
              <input
                ref={firstInputRef}
                className={cls.input}
                value={form.number}
                onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))}
                placeholder="INV-20250101-120000"
                required
              />
              <button
                type="button"
                className={cls.btnSecondary}
                onClick={() => setForm((f) => ({ ...f, number: genNumber() }))}
                title="Regénérer"
              >
                ↻
              </button>
            </div>
          </Field>

          <Field label="Client">
            <div className="relative">
              <input
                list="clyro-clients"
                className={cls.input}
                value={form.client}
                onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))}
                placeholder="Nom du client"
                required
              />
              <datalist id="clyro-clients">
                {clientSuggestions.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </Field>

          <Field label="Montant HT (€)">
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              className={cls.input}
              value={form.amountHT}
              onChange={(e) => setForm((f) => ({ ...f, amountHT: e.target.value }))}
              required
            />
          </Field>

          <Field label="TVA (%)">
            <div className="flex gap-2">
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                className={cls.input}
                value={form.tvaRate}
                onChange={(e) => setForm((f) => ({ ...f, tvaRate: e.target.value }))}
                placeholder="ex : 20"
              />
              <div className="flex gap-1">
                {TVA_PRESETS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="rounded-lg border px-2 text-xs hover:bg-gray-50"
                    onClick={() => setForm((f) => ({ ...f, tvaRate: String(v) }))}
                    title={`TVA ${v}%`}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
          </Field>

          <Field label="Date d'émission">
            <input
              type="date"
              className={cls.input}
              value={form.issuedAt}
              onChange={(e) => setForm((f) => ({ ...f, issuedAt: e.target.value }))}
            />
          </Field>

          <Field label="Statut initial">
            <select
              className={cls.input}
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value as typeof f.status }))
              }
            >
              <option value="DRAFT">Brouillon</option>
              <option value="PENDING">En attente</option>
              <option value="PAID">Payée</option>
              <option value="OVERDUE">En retard</option>
            </select>
          </Field>
        </div>

        {/* Aperçu TTC + switch redirect */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="text-sm text-gray-600">
            Aperçu TTC :{" "}
            <span className="font-semibold">
              {Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
                amounts.ttc
              )}
            </span>{" "}
            (HT {amounts.ht.toFixed(2)} € + TVA {amounts.tva}%)
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.openAfter}
              onChange={(e) => setForm((f) => ({ ...f, openAfter: e.target.checked }))}
            />
            Ouvrir la liste des factures après création
          </label>
        </div>

        {err && (
          <div className="text-sm text-red-600" role="alert">
            {err}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={cls.btnSecondary} onClick={onClose} disabled={submitting}>
            Annuler
          </button>
          <button
            type="submit"
            className={cls.btnPrimary}
            disabled={!isValid || submitting}
            aria-busy={submitting}
          >
            {submitting ? "Création…" : "Créer"}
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

/** Modal minimaliste (remplaçable par ton <Modal/> global si tu en as un) */
function Modal({
  title,
  children,
  onClose,
  onKeyDown,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40" onKeyDown={onKeyDown}>
      <div className="w-full max-w-2xl rounded-xl bg-white p-4 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="font-semibold">{title}</div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
        <div className="pt-3">{children}</div>
      </div>
    </div>
  );
}
