"use client";

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";
import { useMemo, useState, useEffect } from "react";

/* types alignés avec la page server */
type Invoice = {
  id: string; number: string; client: string;
  amountHT: number; tvaRate: number; amountTTC: number;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE"; issuedAt: string;
};
type Expense = { id: string; label: string; category: string; amount: number; tvaRate?: number | null; date: string; };

function fmtDate(d: Date) { return d.toISOString().slice(0,10); }
function startOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function endOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth()+1, 1); }
function toLabel(d: Date) { return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }); }
function eur(n: number) { return Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n); }

export default function DashboardCharts({ invoices, expenses }: { invoices: Invoice[]; expenses: Expense[]; }) {
  // Filtres de date (mois courant par défaut)
  const [from, setFrom] = useState<Date>(() => startOfMonth(new Date()));
  const [to, setTo]     = useState<Date>(() => endOfMonth(new Date()));

  function prevMonth() {
    const f = new Date(from); f.setMonth(f.getMonth() - 1);
    setFrom(startOfMonth(f)); setTo(endOfMonth(f));
  }
  function nextMonth() {
    const f = new Date(from); f.setMonth(f.getMonth() + 1);
    setFrom(startOfMonth(f)); setTo(endOfMonth(f));
  }

  // Filtrage local (pas d’API supplémentaire pour le moment)
  const { seriesDaily, byCategory, byStatus } = useMemo(() => {
    const fts = from.getTime();
    const tts = to.getTime();

    // index des jours dans la plage
    const days: string[] = [];
    const cursor = new Date(from);
    while (cursor < to) { days.push(fmtDate(cursor)); cursor.setDate(cursor.getDate() + 1); }

    const mapRecettes: Record<string, number> = Object.fromEntries(days.map(d => [d, 0]));
    const mapDepenses: Record<string, number> = Object.fromEntries(days.map(d => [d, 0]));

    // Recettes = factures "PAID"
    invoices.forEach(i => {
      const ts = new Date(i.issuedAt).getTime();
      if (ts >= fts && ts < tts && i.status === "PAID") {
        const key = fmtDate(new Date(i.issuedAt));
        mapRecettes[key] = (mapRecettes[key] || 0) + Number(i.amountTTC || 0);
      }
    });

    // Dépenses
    expenses.forEach(e => {
      const ts = new Date(e.date).getTime();
      if (ts >= fts && ts < tts) {
        const key = fmtDate(new Date(e.date));
        mapDepenses[key] = (mapDepenses[key] || 0) + Number(e.amount || 0);
      }
    });

    const seriesDaily = days.map(d => ({
      date: d,
      label: toLabel(new Date(d)),
      recettes: mapRecettes[d] || 0,
      depenses: mapDepenses[d] || 0,
    }));

    // Catégories (dépenses)
    const cat: Record<string, number> = {};
    expenses.forEach(e => {
      const ts = new Date(e.date).getTime();
      if (ts >= fts && ts < tts) {
        cat[e.category || "Général"] = (cat[e.category || "Général"] || 0) + Number(e.amount || 0);
      }
    });
    const byCategory = Object.entries(cat).map(([name, value]) => ({ name, value }));

    // Statuts factures
    const st: Record<string, number> = { DRAFT:0, PENDING:0, PAID:0, OVERDUE:0 };
    invoices.forEach(i => {
      const ts = new Date(i.issuedAt).getTime();
      if (ts >= fts && ts < tts) st[i.status] = (st[i.status] || 0) + 1;
    });
    const byStatus = Object.entries(st).map(([name, value]) => ({ name, value }));

    return { seriesDaily, byCategory, byStatus };
  }, [invoices, expenses, from, to]);

  // Couleurs (simples, cohérentes)
  const COLORS = ["#2563eb", "#0ea5e9", "#16a34a", "#eab308", "#ef4444", "#475569"];

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="flex items-center gap-2">
        <button className="btn-secondary" onClick={prevMonth}>◀ Mois préc.</button>
        <div className="text-sm font-medium">
          {from.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
        </div>
        <button className="btn-secondary" onClick={nextMonth}>Mois suiv. ▶</button>
        <div className="ml-auto flex items-center gap-2">
          <label className="text-sm text-gray-600">De</label>
          <input type="date" className="input h-10"
                 value={fmtDate(from)}
                 onChange={(e)=> setFrom(new Date(e.target.value))}
          />
          <label className="text-sm text-gray-600">à</label>
          <input type="date" className="input h-10"
                 value={fmtDate(to)}
                 onChange={(e)=> setTo(new Date(e.target.value))}
          />
        </div>
      </div>

      {/* Courbe Recettes vs Dépenses */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="text-sm text-gray-700 mb-2 font-medium">Recettes vs Dépenses</div>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <LineChart data={seriesDaily}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis tickFormatter={(v)=>eur(Number(v))} />
              <Tooltip formatter={(v:any)=>eur(Number(v))} />
              <Legend />
              <Line type="monotone" dataKey="recettes" name="Recettes" stroke={COLORS[0]} dot={false} />
              <Line type="monotone" dataKey="depenses" name="Dépenses" stroke={COLORS[4]} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Barres Dépenses par catégorie */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="text-sm text-gray-700 mb-2 font-medium">Dépenses par catégorie</div>
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={byCategory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(v)=>eur(Number(v))} />
              <Tooltip formatter={(v:any)=>eur(Number(v))} />
              <Bar dataKey="value" name="Montant" fill={COLORS[1]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Camembert Statuts factures */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="text-sm text-gray-700 mb-2 font-medium">Statuts de factures</div>
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={byStatus}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
              >
                {byStatus.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}