
"use client";
import { useEffect, useMemo, useState } from "react";
import ProGate from "../../../../components/ProGate";
import type { Invoice } from "@/types/domain";

type Props = {
  initial: Invoice[];
  stats: { pending:number; paid:number; overdue:number; totalTTC:number };
};

export default function InvoicesClient({ initial, stats }: Props) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const [view, setView] = useState<"TABLE"|"KANBAN"|"TIMELINE">(
    (typeof localStorage !== "undefined" && (localStorage.getItem("inv:view") as any)) || "TABLE"
  );

  useEffect(()=>{ localStorage.setItem("inv:view", view); },[view]);

  const data = useMemo(()=>{
    let d = initial;
    if (q) d = d.filter(i => i.client.toLowerCase().includes(q.toLowerCase()) || i.number.includes(q));
    if (status!=="ALL") d = d.filter(i => i.status === status);
    return d;
  },[initial, q, status]);

  return (
    <div className="space-y-6">
      {/* Stats header */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="En attente" value={stats.pending} />
        <StatCard label="Payées" value={stats.paid} />
        <StatCard label="En retard" value={stats.overdue} />
        <StatCard label="Total TTC" value={Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(stats.totalTTC)} />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-2">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Rechercher client ou N°"
                 className="rounded-xl border px-3 py-2 w-64" />
          <select value={status} onChange={(e)=>setStatus(e.target.value)}
                  className="rounded-xl border px-3 py-2">
            <option value="ALL">Tous statuts</option>
            <option value="DRAFT">Brouillon</option>
            <option value="PENDING">En attente</option>
            <option value="PAID">Payée</option>
            <option value="OVERDUE">En retard</option>
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={()=>setView("TABLE")}   className={btn(view==="TABLE")}>Table</button>
          <button onClick={()=>setView("KANBAN")}  className={btn(view==="KANBAN")}>Kanban</button>
          <button onClick={()=>setView("TIMELINE")}className={btn(view==="TIMELINE")}>Timeline</button>
          <a href="/invoices/new" className="ml-2 rounded-xl bg-blue-600 text-white px-4 py-2">+ Nouvelle facture</a>
        </div>
      </div>

      {/* Views */}
      {view === "TABLE" && <TableView data={data} />}
      {view === "KANBAN" && (
        <ProGate>
          <KanbanView data={data} />
        </ProGate>
      )}
      {view === "TIMELINE" && (
        <ProGate>
          <TimelineView data={data} />
        </ProGate>
      )}
    </div>
  );
}

function StatCard({label,value}:{label:string;value:number|string}) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xl font-semibold mt-1">{value}</div>
    </div>
  );
}
const btn = (active:boolean)=> `rounded-xl border px-3 py-2 ${active?"bg-gray-900 text-white border-gray-900":"bg-white"}`;

function TableView({ data }: { data: Invoice[] }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr className="[&>th]:px-3 [&>th]:py-2 text-left">
            <th>N°</th><th>Client</th><th>Émise le</th><th>TTC</th><th>Statut</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map(i=>(
            <tr key={i.id} className="border-t [&>td]:px-3 [&>td]:py-2 hover:bg-gray-50">
              <td className="font-mono">{i.number}</td>
              <td>{i.client}</td>
              <td>{new Date(i.issuedAt).toLocaleDateString("fr-FR")}</td>
              <td>{Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(i.amountTTC)}</td>
              <td><StatusChip s={i.status} /></td>
              <td className="flex gap-2">
                <a className="text-blue-600 hover:underline" href={`/api/core/invoices/${i.id}/pdf`}>PDF</a>
                <a className="text-gray-700 hover:underline" href={`/invoices/${i.id}`}>Voir</a>
                <button className="text-green-600 hover:underline">Marquer payée</button>
                <button className="text-red-600 hover:underline">Supprimer</button>
              </td>
            </tr>
          ))}
          {data.length===0 && <tr><td colSpan={6} className="py-8 text-center text-gray-500">Aucune facture</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function StatusChip({s}:{s:Invoice["status"]}) {
  const map: Record<Invoice["status"],string> = {
    DRAFT:"bg-gray-100 text-gray-700", PENDING:"bg-amber-100 text-amber-800",
    PAID:"bg-green-100 text-green-800", OVERDUE:"bg-red-100 text-red-700"
  };
  return <span className={`text-xs px-2 py-1 rounded-full ${map[s]}`}>{s}</span>;
}

function KanbanView({ data }: { data: Invoice[] }) {
  const cols: Invoice["status"][] = ["DRAFT","PENDING","PAID","OVERDUE"];
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {cols.map(c=>(
        <div key={c} className="rounded-xl border bg-white p-3">
          <div className="text-xs font-semibold mb-2">{c}</div>
          <div className="space-y-2">
            {data.filter(i=>i.status===c).map(i=>(
              <div key={i.id} className="rounded-lg border p-3">
                <div className="font-mono text-xs">{i.number}</div>
                <div className="text-sm">{i.client}</div>
                <div className="text-xs text-gray-500">{new Date(i.issuedAt).toLocaleDateString("fr-FR")}</div>
                <div className="text-sm font-medium">
                  {Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(i.amountTTC)}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TimelineView({ data }: { data: Invoice[] }) {
  const byDate = [...data].sort((a,b)=>+new Date(a.issuedAt)-+new Date(b.issuedAt));
  return (
    <div className="rounded-xl border bg-white p-4">
      <ul className="space-y-4">
        {byDate.map(i=>(
          <li key={i.id} className="flex items-start gap-3">
            <div className="mt-1 h-2 w-2 rounded-full bg-blue-600" />
            <div>
              <div className="text-sm">{new Date(i.issuedAt).toLocaleDateString("fr-FR")} — <span className="font-medium">{i.client}</span></div>
              <div className="text-xs text-gray-500">{i.number} • {i.status}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
