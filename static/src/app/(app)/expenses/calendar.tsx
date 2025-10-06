"use client";
import { useEffect, useMemo, useState } from "react";
import Modal from "../../../components/modal";

export default function ExpensesCalendar() {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [dayOpen, setDayOpen] = useState<string | null>(null);
  const [dayItems, setDayItems] = useState<any[]>([]);

  const range = useMemo(() => {
    const from = new Date(month);
    const to = new Date(month);
    to.setMonth(month.getMonth() + 1);
    return {
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
    };
  }, [month]);

  useEffect(() => {
    (async () => {
      const r = await fetch(`/api/core/expenses?from=${range.from}&to=${range.to}`);
      const j = r.ok ? await r.json() : { items: [] };
      const items = j.items ?? [];
      const map: Record<string, number> = {};
      for (const e of items) {
        const iso = new Date(e.date).toISOString().slice(0,10);
        map[iso] = (map[iso] ?? 0) + Number(e.amount || 0);
      }
      setTotals(map);
      // on mémorise toute la période pour ouvrir un jour sans second appel
      setDayItems(items);
    })();
  }, [range]);
  
  async function openDay(d: Date) {
    const iso = d.toISOString().slice(0,10);
    const list = dayItems.filter((e:any)=> e.date && e.date.slice(0,10) === iso);
    setDayItems(list);
    setDayOpen(iso);
  }
  
  function prevMonth() {
    const m = new Date(month);
    m.setMonth(month.getMonth() - 1);
    setMonth(m);
  }
  function nextMonth() {
    const m = new Date(month);
    m.setMonth(month.getMonth() + 1);
    setMonth(m);
  }

  const days = useMemo(() => {
    const first = new Date(month);
    const startWeekday = (first.getDay() + 6) % 7; // Lundi=0
    const res: Date[] = [];
    for (let i=0; i<startWeekday; i++) res.push(new Date(NaN)); // placeholders
    const cursor = new Date(month);
    while (cursor.getMonth() === month.getMonth()) {
      res.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    while (res.length % 7 !== 0) res.push(new Date(NaN));
    return res;
  }, [month]);


  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="flex items-center justify-between mb-3">
        <button className="btn-secondary" onClick={prevMonth}>◀</button>
        <div className="text-sm font-medium">{month.toLocaleString("fr-FR", { month: "long", year: "numeric" })}</div>
        <button className="btn-secondary" onClick={nextMonth}>▶</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs text-gray-600 mb-2">
        {["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map(d=><div key={d} className="text-center">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, idx) => {
          if (isNaN(d.getTime())) return <div key={idx} className="h-16 rounded border border-gray-200 bg-gray-50" />;
          const iso = d.toISOString().slice(0,10);
          const total = totals[iso] ?? 0;
          return (
            <button
              key={iso}
              onClick={()=>openDay(d)}
              className="h-16 rounded border border-gray-200 bg-white text-left p-2 hover:bg-gray-50"
            >
              <div className="text-[10px] text-gray-500">{d.getDate()}</div>
              {total > 0 && (
                <div className="mt-1 text-[11px] font-semibold text-gray-900">
                  {Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(total)}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <Modal open={!!dayOpen} onClose={()=>setDayOpen(null)} title={`Dépenses ${dayOpen ?? ""}`}>
        <div className="text-sm space-y-2">
          {dayItems.length === 0 && <div className="text-gray-500">Aucune dépense.</div>}
          {dayItems.map((e:any)=>(
            <div key={e.id} className="flex items-center justify-between border-b py-2">
              <div>
                <div className="font-medium text-gray-900">{e.label}</div>
                <div className="text-gray-600 text-xs">{e.category ?? "Général"}</div>
              </div>
              <div className="font-semibold text-gray-900">
                {Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(e.amount)}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}