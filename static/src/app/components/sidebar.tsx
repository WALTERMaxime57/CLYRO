"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/invoices",  label: "Factures",  icon: "📄" },
  { href: "/expenses",  label: "Dépenses",  icon: "💳" },
  { href: "/reports",   label: "Rapports",  icon: "📑" },
];

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}

export default function Sidebar() {
  const pathname = usePathname();
  const [overdue, setOverdue] = useState<number>(0);
  const [monthSpend, setMonthSpend] = useState<number>(0);
  const base = apiBase();

  // mini-fetchs légers pour l’aperçu
  useEffect(() => {
    (async () => {
      try {
        const inv = await fetch(`${base}/invoices`).then(r => r.json()).catch(()=>[]);
        const exp = await fetch(`${base}/expenses`).then(r => r.json()).catch(()=>[]);
        setOverdue(inv.filter((i: any) => i.status === "OVERDUE").length);

        const now = new Date();
        const y = now.getFullYear(), m = now.getMonth();
        const start = new Date(y, m, 1).getTime();
        const end   = new Date(y, m+1, 0, 23,59,59).getTime();
        const sum = exp
          .filter((e: any)=> e.date ? (new Date(e.date).getTime() >= start && new Date(e.date).getTime() <= end) : false)
          .reduce((s: number, e: any)=> s + Number(e.amount || 0), 0);
        setMonthSpend(sum);
      } catch {}
    })();
  }, [base]);

  const eur = useMemo(
    () => (n: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n || 0),
    []
  );

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white flex flex-col sticky top-0">
      {/* Logo / brand */}
      <div className="h-16 flex items-center px-6 font-bold text-lg tracking-tight border-b border-gray-800">
        Clyro
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition
                ${active ? "bg-gray-800 text-blue-400" : "text-gray-200 hover:bg-gray-800 hover:text-white"}`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* ── Aperçu (mini-stats) */}
        <div className="mt-4 pt-4 border-t border-gray-800 space-y-2">
          <div className="text-xs uppercase text-gray-400 px-1">Aperçu</div>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/invoices?filter=overdue" className="rounded-lg bg-gray-800 hover:bg-gray-700 p-3">
              <div className="text-xs text-gray-300">En retard</div>
              <div className="text-lg font-semibold text-red-400">{overdue}</div>
            </Link>
            <Link href="/expenses" className="rounded-lg bg-gray-800 hover:bg-gray-700 p-3">
              <div className="text-xs text-gray-300">Dépenses (mois)</div>
              <div className="text-sm font-semibold text-gray-100">{eur(monthSpend)}</div>
            </Link>
          </div>
        </div>

        {/* ── Rapports favoris */}
        <div className="mt-4 space-y-2">
          <div className="text-xs uppercase text-gray-400 px-1">Favoris</div>
          <Link href="/reports/monthly" className="block rounded-lg px-3 py-2 text-sm hover:bg-gray-800">
            📆 Rapport mensuel
          </Link>
          <Link href="/reports/cashflow" className="block rounded-lg px-3 py-2 text-sm hover:bg-gray-800">
            💧 Trésorerie
          </Link>
          <Link href="/reports/tax" className="block rounded-lg px-3 py-2 text-sm hover:bg-gray-800">
            🧾 TVA & taxes
          </Link>
        </div>

        {/* ── Filtres rapides (exemples de catégories) */}
        <div className="mt-4 space-y-2">
          <div className="text-xs uppercase text-gray-400 px-1">Filtres rapides</div>
          <div className="flex flex-wrap gap-2 px-1">
            {["Transport","Restaurant","Abonnements","Logiciels","Marketing"].map(c => (
              <Link
                key={c}
                href={`/expenses?category=${encodeURIComponent(c)}`}
                className="px-2 py-1 rounded-full border border-gray-700 text-xs text-gray-200 hover:bg-gray-800"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Bas de sidebar */}
      <div className="p-4 border-t border-gray-800 text-sm space-y-1">
        <Link href="/settings" className="block hover:text-blue-400">⚙️ Paramètres</Link>
        <Link href="/changelog" className="block hover:text-blue-400">🗒️ Changelog</Link>
        <Link href="/help" className="block hover:text-blue-400">❓ Aide & feedback</Link>
      </div>
    </aside>
  );
}
