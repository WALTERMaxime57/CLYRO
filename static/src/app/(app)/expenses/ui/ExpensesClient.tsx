"use client";
import { useMemo, useState, useEffect } from "react";
import ProGate from "../../../../components/ProGate";
import type { Expense } from "@/types/domain";


type Props = {
  initial: Expense[];
  stats: { monthTotal:number; withReceipt:number; withoutReceipt:number };
};

export default function ExpensesClient({ initial, stats }: Props) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("ALL");
  const [view, setView] = useState<"TABLE"|"CARDS"|"TIMELINE">(
    (typeof localStorage!=="undefined" && (localStorage.getItem("exp:view") as any)) || "TABLE"
  );
  useEffect(()=>{ localStorage.setItem("exp:view", view); },[view]);

  const categories = useMemo(()=>["ALL", ...Array.from(new Set(initial.map(e=>e.category)))], [initial]);

  const data = useMemo(()=>{
    let d = initial;
    if (q) d = d.filter(e => e.label.toLowerCase().includes(q.toLowerCase()));
    if (cat!=="ALL") d = d.filter(e => e.category===cat);
    return d;
  }, [initial, q, cat]);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat label="Total du mois" value={stats.monthTotal} />
        <Stat label="Avec justificatif" value={stats.withReceipt} />
        <Stat label="Sans justificatif" value={stats.withoutReceipt} />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-2">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Rechercher dépense"
                 className="rounded-xl border px-3 py-2 w-64" />
          <select value={cat} onChange={(e)=>setCat(e.target.value)} className="rounded-xl border px-3 py-2">
            {categories.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={()=>setView("TABLE")} className={btn(view==="TABLE")}>Table</button>
          <button onClick={()=>setView("CARDS")} className={btn(view==="CARDS")}>Cartes</button>
          <button onClick={()=>setView("TIMELINE")} className={btn(view==="TIMELINE")}>Timeline</button>
          <a href="/expenses/new" className="ml-2 rounded-xl bg-blue-600 text-white px-4 py-2">+ Nouvelle dépense</a>
        </div>
      </div>

      {/* Views */}
      {view==="TABLE" && <TableView data={data} />}
      {view==="CARDS" && (
        <ProGate>
          <CardsView data={data} />
        </ProGate>
      )}
      {view==="TIMELINE" && (
        <ProGate>
          <TimelineView data={data} />
        </ProGate>
      )}
    </div>
  );
}

function Stat({label, value}:{label:string; value:number}) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xl font-semibold mt-1">
        {Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(value)}
      </div>
    </div>
  );
}
const btn = (active:boolean)=> `rounded-xl border px-3 py-2 ${active?"bg-gray-900 text-white border-gray-900":"bg-white"}`;

function TableView({ data }: { data: Expense[] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr className="[&>th]:px-3 [&>th]:py-2 text-left">
            <th>Libellé</th><th>Catégorie</th><th>Date</th><th>Montant</th><th>TVA</th><th>Justif.</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map(e=>(
            <tr key={e.id} className="border-t [&>td]:px-3 [&>td]:py-2 hover:bg-gray-50">
              <td>{e.label}</td>
              <td>{e.category}</td>
              <td>{new Date(e.date).toLocaleDateString("fr-FR")}</td>
              <td>{Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(e.amount)}</td>
              <td>{e.tvaRate ? `${e.tvaRate}%` : "—"}</td>
              <td>{e.receiptUrl ? "✅" : "—"}</td>
              <td className="flex gap-2">
                <a className="text-gray-700 hover:underline" href={`/expenses/${e.id}`}>Éditer</a>
                <button className="text-red-600 hover:underline">Supprimer</button>
              </td>
            </tr>
          ))}
          {data.length===0 && <tr><td colSpan={7} className="py-8 text-center text-gray-500">Aucune dépense</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function CardsView({ data }: { data: Expense[] }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.map(e=>(
        <div key={e.id} className="rounded-xl border bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="font-medium">{e.label}</div>
            <div className="text-sm">{Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(e.amount)}</div>
          </div>
          <div className="text-xs text-gray-500">{e.category} • {new Date(e.date).toLocaleDateString("fr-FR")}</div>
          <div className="mt-3 flex items-center gap-3 text-sm">
            {e.receiptUrl ? <a className="text-blue-600 hover:underline" href={e.receiptUrl} target="_blank">Justificatif</a> : <span className="text-gray-400">Pas de justificatif</span>}
            <a className="text-gray-700 hover:underline" href={`/expenses/${e.id}`}>Éditer</a>
          </div>
        </div>
      ))}
    </div>
  );
}

function TimelineView({ data }: { data: Expense[] }) {
  const byDate = [...data].sort((a,b)=>+new Date(a.date)-+new Date(b.date));
  return (
    <div className="rounded-xl border bg-white p-4">
      <ul className="space-y-4">
        {byDate.map(e=>(
          <li key={e.id} className="flex items-start gap-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-amber-600" />
            <div>
              <div className="text-sm">{new Date(e.date).toLocaleDateString("fr-FR")} — <span className="font-medium">{e.label}</span></div>
              <div className="text-xs text-gray-500">{e.category} • {e.tvaRate ? `${e.tvaRate}%`:"TVA n/a"}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}