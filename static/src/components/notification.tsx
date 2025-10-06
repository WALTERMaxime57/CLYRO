// src/components/NotificationsMenu.tsx
"use client";

import { useEffect, useRef, useState } from "react";

type Notif = { id: string; title: string; date: string; unread?: boolean };

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Notif[]>([
    { id: "1", title: "Bienvenue sur Clyro 🎉", date: new Date().toISOString(), unread: true },
  ]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const unread = items.some(i => i.unread);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className="relative rounded-full p-2 hover:bg-gray-100"
        aria-label="Notifications"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" className="text-gray-700">
          <path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22m6-6v-5a6 6 0 1 0-12 0v5l-2 2v1h16v-1z"/>
        </svg>
        {unread && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-white shadow-lg z-50">
          <div className="px-4 py-2 text-sm font-medium">Notifications</div>
          <div className="max-h-72 overflow-auto divide-y">
            {items.length === 0 ? (
              <div className="p-4 text-sm text-gray-500">Rien pour le moment</div>
            ) : (
              items.map(n => (
                <div key={n.id} className="p-3 text-sm">
                  <div className="font-medium text-gray-900">{n.title}</div>
                  <div className="text-xs text-gray-500">{new Date(n.date).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
          <div className="p-2">
            <button
              className="w-full rounded-md bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm py-2"
              onClick={() => setItems(s => s.map(i => ({ ...i, unread: false })))}
            >
              Marquer comme lues
            </button>
          </div>
        </div>
      )}
    </div>
  );
}