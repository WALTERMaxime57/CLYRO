"use client";

import { useEffect, useRef, useState } from "react";

export default function ActionMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Fermer clic extérieur / ESC
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (!ref.current || !btnRef.current) return;
      if (ref.current.contains(t) || btnRef.current.contains(t)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", onDoc);
      document.addEventListener("keydown", onKey);
    }
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={btnRef}
        onClick={() => setOpen(v => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="bg-blue-600 text-white rounded-full px-4 py-2 text-sm font-medium hover:bg-blue-700 transition"
      >
        + Nouvelle action
      </button>

      <div
        ref={ref}
        className={`absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)]
                    transition-all duration-150 ${
                      open
                        ? "opacity-100 scale-100 translate-y-0"
                        : "pointer-events-none opacity-0 scale-95 -translate-y-1"
                    }`}
        role="menu"
      >
        <div className="py-1 text-sm">
          <a href="/invoices/new" className="block px-4 py-2 hover:bg-gray-50" role="menuitem">
            ➕ Nouvelle facture
          </a>
          <a href="/expenses/new" className="block px-4 py-2 hover:bg-gray-50" role="menuitem">
            ➕ Nouvelle dépense
          </a>
          <div className="my-1 h-px bg-gray-100" />
          <a href="/reports" className="block px-4 py-2 hover:bg-gray-50" role="menuitem">
            📑 Ouvrir les rapports
          </a>
          <button
            onClick={() => {
              setOpen(false);
              // TODO: ouvrir palette ⌘K plus tard
              alert("Palette de commandes (⌘K) – bientôt !");
            }}
            className="w-full text-left block px-4 py-2 hover:bg-gray-50"
            role="menuitem"
          >
            ⌘K Palette de commandes
          </button>
        </div>
      </div>
    </div>
  );
}
