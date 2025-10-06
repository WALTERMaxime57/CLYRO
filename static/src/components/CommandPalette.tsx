"use client";
import { useEffect, useRef, useState } from "react";

const actions = [
  { k: "invoices:new", label: "Nouvelle facture", href: "/invoices/new" },
  { k: "expenses:new", label: "Nouvelle dépense", href: "/expenses/new" },
  { k: "go:dashboard", label: "Aller au Dashboard", href: "/dashboard" },
  { k: "go:reports", label: "Ouvrir Rapports", href: "/reports" },
];

export default function CommandPalette() {
  const [open,setOpen] = useState(false);
  const [q,setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    function onOpen() { setOpen(true); }
    window.addEventListener("openCommandPalette", onOpen);
    return () => window.removeEventListener("openCommandPalette", onOpen);
  }, []);
  
  useEffect(()=>{
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==="k") { e.preventDefault(); setOpen(true); }
      if (e.key==="Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return ()=>document.removeEventListener("keydown", onKey);
  },[]);
  useEffect(()=>{
    function onDoc(e:MouseEvent){ if(!ref.current?.contains(e.target as Node)) setOpen(false); }
    if(open) document.addEventListener("mousedown", onDoc);
    return ()=>document.removeEventListener("mousedown", onDoc);
  },[open]);

  const list = actions.filter(a=>a.label.toLowerCase().includes(q.toLowerCase()));

  if(!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm grid place-items-start p-4 pt-24">
      <div ref={ref} className="w-full max-w-xl rounded-2xl bg-white dark:bg-gray-800 shadow-xl ring-1 ring-black/5 overflow-hidden">
        <input autoFocus placeholder="Tapez une commande…"
          value={q} onChange={e=>setQ(e.target.value)}
          className="w-full px-4 py-3 border-b outline-none bg-transparent placeholder:text-gray-400" />
        <div className="max-h-80 overflow-auto">
          {list.length===0 ? (
            <div className="px-4 py-6 text-sm text-gray-500">Aucun résultat</div>
          ):(
            list.map(a=>(
              <a key={a.k} href={a.href} className="block px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
                 onClick={()=>setOpen(false)}>
                {a.label}
              </a>
            ))
          )}
        </div>
        <div className="px-4 py-2 text-xs text-gray-500 border-t">Raccourci : ⌘K / Ctrl+K</div>
      </div>
    </div>
  );
}
