"use client";

import useSWR from "swr";
import Link from "next/link";
import {
  ChartBlock,
  LineEncaissements,
  DoughnutCategories,
  BarTopClients,
} from "../dashboardcharts";
import { toast } from "@/components/ToastProvider";
import SmartNotifications from "@/components/SmartNotifications";

type Invoice = {
  id: string;
  number: string;
  client: string;
  amountHT: string | number;
  amountTTC: string | number;
  tvaRate: string | number;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | "CANCELED";
  issuedAt: string; // ISO
};

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: string | number;
  tvaRate?: string | number | null;
  date: string; // ISO
};

type Paged<T> = { items: T[]; total: number; page: number; limit: number };

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then((r) => {
    if (!r.ok) throw new Error(`${r.status}`);
    return r.json();
  });

function toNum(v: string | number | null | undefined, def = 0) {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : def;
  return Number.isFinite(n) ? n : def;
}
function ym(d: Date) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
function monthLabelsBack(n: number, ref = new Date()) {
  const labels: string[] = [];
  const d = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), 1));
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1));
    labels.push(`${String(x.getUTCMonth() + 1).padStart(2, "0")}/${String(x.getUTCFullYear()).slice(-2)}`);
  }
  return labels;
}
function rangeMonthsKeys(n: number, ref = new Date()) {
  const keys: string[] = [];
  const d = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), 1));
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1));
    keys.push(ym(x));
  }
  return keys;
}
function isSameMonth(d: Date, ref: Date) {
  return d.getUTCFullYear() === ref.getUTCFullYear() && d.getUTCMonth() === ref.getUTCMonth();
}
function formatEUR(n: number) {
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
  } catch {
    return `${n.toFixed(2)} €`;
  }
}
function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(+d)) return "-";
  try {
    return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export default function DashboardApp() {
  const inv = useSWR<Paged<Invoice>>("/api/core/invoices?limit=1000", fetcher, { revalidateOnFocus: true });
  const exp = useSWR<Paged<Expense>>("/api/core/expenses?limit=1000", fetcher, { revalidateOnFocus: true });

  const loading = inv.isLoading || exp.isLoading;
  const error = inv.error || exp.error;

  if (error) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900">Erreur</h2>
        <p className="mt-1 text-sm text-gray-600">
          Impossible de charger les données du Dashboard.{" "}
          <button
            className="ml-2 text-blue-700 hover:underline"
            onClick={() => {
              inv.mutate();
              exp.mutate();
              toast.info("Rechargement…");
            }}
          >
            Réessayer
          </button>
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <HeaderActions />
        <SkeletonBlocks />
      </div>
    );
  }

  const invoices = inv.data?.items ?? [];
  const expenses = exp.data?.items ?? [];
  const now = new Date();
  const empty = invoices.length === 0 && expenses.length === 0;

  // KPIs (mois courant)
  const paidThisMonth = invoices
    .filter((i) => i.status === "PAID" && isSameMonth(new Date(i.issuedAt), now))
    .reduce((s, i) => s + toNum(i.amountTTC), 0);

  const expensesThisMonth = expenses
    .filter((e) => isSameMonth(new Date(e.date), now))
    .reduce((s, e) => s + toNum(e.amount), 0);

  const cashflowThisMonth = paidThisMonth - expensesThisMonth;

  const outstanding = invoices
    .filter((i) => i.status === "PENDING" || i.status === "OVERDUE")
    .reduce((s, i) => s + toNum(i.amountTTC), 0);

  // Séries 6 derniers mois
  const last6Keys = rangeMonthsKeys(6, now);
  const last6Labels = monthLabelsBack(6, now);
  const incomeByYM: Record<string, number> = Object.fromEntries(last6Keys.map((k) => [k, 0]));
  const expByYM: Record<string, number> = Object.fromEntries(last6Keys.map((k) => [k, 0]));

  for (const i of invoices) {
    if (i.status !== "PAID") continue;
    const k = ym(new Date(i.issuedAt));
    if (k in incomeByYM) incomeByYM[k] += toNum(i.amountTTC);
  }
  for (const e of expenses) {
    const k = ym(new Date(e.date));
    if (k in expByYM) expByYM[k] += toNum(e.amount);
  }
  const seriesIncome = last6Keys.map((k) => incomeByYM[k] ?? 0);
  const seriesExp = last6Keys.map((k) => expByYM[k] ?? 0);

  // Dépenses par catégorie (mois courant)
  const catMap = new Map<string, number>();
  for (const e of expenses) {
    if (!isSameMonth(new Date(e.date), now)) continue;
    const key = (e.category || "Autre").trim();
    catMap.set(key, (catMap.get(key) ?? 0) + toNum(e.amount));
  }
  const catLabels = [...catMap.keys()];
  const catValues = [...catMap.values()];

  // Top clients (12 mois)
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
  const clientMap = new Map<string, number>();
  for (const i of invoices) {
    const d = new Date(i.issuedAt);
    if (d < since) continue;
    clientMap.set(i.client, (clientMap.get(i.client) ?? 0) + toNum(i.amountTTC));
  }
  const sortedClients = [...clientMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const clientLabels = sortedClients.map(([c]) => c);
  const clientValues = sortedClients.map(([, v]) => v);

  const topInvoices = [...invoices].sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)).slice(0, 5);
  const topExpenses = [...expenses].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 🔔 Notifications “vivantes” intelligentes */}
      <SmartNotifications invoices={invoices} expenses={expenses} onFix={(action) => {
        if (action === "go-invoices") {
          inv.mutate(); // au cas où
          window.location.href = "/invoices";
        }
        if (action === "go-expenses") {
          exp.mutate();
          window.location.href = "/expenses";
        }
      }} />

      <HeaderActions onRefresh={() => { inv.mutate(); exp.mutate(); }} />

      {empty ? (
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 text-xl">✨</div>
          <h2 className="text-lg font-semibold text-gray-900">Bienvenue sur Clyro</h2>
          <p className="mt-1 text-sm text-gray-600">Créez votre première facture ou dépense pour voir vos indicateurs ici.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Link href="/invoices" className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white shadow hover:bg-blue-700">
              Créer une facture
            </Link>
            <Link href="/expenses" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm hover:bg-gray-50">
              Ajouter une dépense
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* KPIs */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KPI label="CA encaissé (mois)" value={formatEUR(paidThisMonth)} />
            <KPI label="Dépenses (mois)" value={formatEUR(expensesThisMonth)} />
            <KPI label="Cashflow (mois)" value={formatEUR(cashflowThisMonth)} delta={cashflowThisMonth} />
            <KPI label="En attente / en retard" value={formatEUR(outstanding)} />
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartBlock title="Encaissements vs Dépenses (6 derniers mois)">
              <LineEncaissements
                labels={last6Labels}
                income={{ label: "Encaissements (TTC)", data: seriesIncome }}
                expenses={{ label: "Dépenses", data: seriesExp }}
              />
            </ChartBlock>

            <ChartBlock title="Dépenses par catégorie (mois)">
              {catLabels.length ? (
                <DoughnutCategories labels={catLabels} values={catValues} />
              ) : (
                <p className="text-sm text-gray-500 p-2">Aucune dépense ce mois-ci.</p>
              )}
            </ChartBlock>

            <ChartBlock title="Top clients par CA (12 mois)">
              {clientLabels.length ? (
                <BarTopClients labels={clientLabels} values={clientValues} />
              ) : (
                <p className="text-sm text-gray-500 p-2">Pas encore de clients sur la période.</p>
              )}
            </ChartBlock>
          </section>

          {/* Derniers éléments (avec Actions rapides) */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title="Dernières factures" action={<Link href="/invoices" className="text-sm text-blue-700 hover:underline">Voir tout</Link>}>
              <TableInvoices
                rows={topInvoices}
                onAction={async (type, id) => {
                  try {
                    if (type === "pay") {
                      const r = await fetch(`/api/core/invoices/${id}/status`, {
                        method: "PATCH",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ status: "PAID" }),
                      });
                      if (!r.ok) throw new Error(String(r.status));
                      toast.success("Facture marquée comme payée");
                    } else if (type === "dup") {
                      const r = await fetch(`/api/core/invoices/${id}/duplicate`, { method: "POST" });
                      if (!r.ok) throw new Error(String(r.status));
                      toast.success("Facture dupliquée");
                    } else if (type === "del") {
                      const r = await fetch(`/api/core/invoices/${id}`, { method: "DELETE" });
                      if (!r.ok) throw new Error(String(r.status));
                      toast.success("Facture supprimée");
                    }
                    inv.mutate(); // refresh data
                  } catch {
                    toast.error("Action impossible");
                  }
                }}
              />
            </Card>

            <Card title="Dernières dépenses" action={<Link href="/expenses" className="text-sm text-blue-700 hover:underline">Voir tout</Link>}>
              <TableExpenses rows={topExpenses} />
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

/* ——— UI petites briques ——— */

function HeaderActions({ onRefresh }: { onRefresh?: () => void } = {}) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="h1 md:text-2xl">Dashboard</h1>
        <p className="subtle text-sm">Vue d’ensemble de votre activité</p>
      </div>
      <div className="flex gap-2">
        <button
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm hover:bg-gray-50"
          onClick={() => {
            onRefresh?.();
            toast.success("Dashboard rafraîchi");
          }}
        >
          Rafraîchir
        </button>
        <Link href="/invoices" className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white shadow hover:bg-blue-700">
          + Nouvelle facture
        </Link>
        <Link href="/expenses" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm hover:bg-gray-50">
          + Nouvelle dépense
        </Link>
      </div>
    </div>
  );
}

function SkeletonBlocks() {
  return (
    <>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl border bg-white shadow-sm" />
        ))}
      </section>
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-2xl border bg-white shadow-sm" />
        ))}
      </section>
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl border bg-white shadow-sm" />
        ))}
      </section>
    </>
  );
}

function KPI({ label, value, delta }: { label: string; value: string; delta?: number }) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="text-xs uppercase tracking-wide text-gray-500">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="text-xl font-semibold text-gray-900">{value}</div>
        {delta !== undefined && (
          <span className={`text-xs ${positive ? "text-emerald-600" : "text-rose-600"}`}>
            {positive ? "▲" : "▼"} {formatEUR(Math.abs(delta))}
          </span>
        )}
      </div>
    </div>
  );
}

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function TableInvoices({
  rows,
  onAction,
}: {
  rows: Invoice[];
  onAction: (type: "pay" | "dup" | "del", id: string) => void;
}) {
  if (!rows.length) return <p className="text-sm text-gray-500">Aucune facture récente.</p>;
  return (
    <div className="rounded-xl border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-3 py-2 text-left">N°</th>
            <th className="px-3 py-2 text-left">Client</th>
            <th className="px-3 py-2 text-right">Montant</th>
            <th className="px-3 py-2 text-left">Statut</th>
            <th className="px-3 py-2 text-left">Date</th>
            <th className="px-3 py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((i) => (
            <tr key={i.id} className="border-t">
              <td className="px-3 py-2">{i.number}</td>
              <td className="px-3 py-2">{i.client}</td>
              <td className="px-3 py-2 text-right">{formatEUR(toNum(i.amountTTC))}</td>
              <td className="px-3 py-2">
                <span className={statusBadge(i.status)}>{i.status}</span>
              </td>
              <td className="px-3 py-2">{formatDate(i.issuedAt)}</td>
              <td className="px-3 py-2">
                <div className="flex justify-end gap-2">
                  <button
                    className="rounded border px-2 py-1 text-xs hover:bg-emerald-50 border-emerald-200 text-emerald-700 disabled:opacity-50"
                    disabled={i.status === "PAID"}
                    onClick={() => onAction("pay", i.id)}
                    title="Marquer payée"
                  >
                    Payer
                  </button>
                  <button
                    className="rounded border px-2 py-1 text-xs hover:bg-blue-50 border-blue-200 text-blue-700"
                    onClick={() => onAction("dup", i.id)}
                    title="Dupliquer"
                  >
                    Dupliquer
                  </button>
                  <button
                    className="rounded border px-2 py-1 text-xs hover:bg-rose-50 border-rose-200 text-rose-700"
                    onClick={() => onAction("del", i.id)}
                    title="Supprimer"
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
  );
}

function TableExpenses({ rows }: { rows: Expense[] }) {
  if (!rows.length) return <p className="text-sm text-gray-500">Aucune dépense récente.</p>;
  return (
    <div className="rounded-xl border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-3 py-2 text-left">Libellé</th>
            <th className="px-3 py-2 text-left">Catégorie</th>
            <th className="px-3 py-2 text-right">Montant</th>
            <th className="px-3 py-2 text-left">Date</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="border-t">
              <td className="px-3 py-2">{e.label}</td>
              <td className="px-3 py-2">{e.category}</td>
              <td className="px-3 py-2 text-right">{formatEUR(toNum(e.amount))}</td>
              <td className="px-3 py-2">{formatDate(e.date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function statusBadge(status: Invoice["status"]) {
  const base = "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium";
  switch (status) {
    case "PAID":
      return `${base} bg-emerald-50 text-emerald-700 border border-emerald-100`;
    case "OVERDUE":
      return `${base} bg-rose-50 text-rose-700 border border-rose-100`;
    case "PENDING":
      return `${base} bg-amber-50 text-amber-700 border border-amber-100`;
    case "DRAFT":
      return `${base} bg-gray-50 text-gray-700 border border-gray-200`;
    default:
      return `${base} bg-gray-50 text-gray-700 border border-gray-200`;
  }
}