
"use client";
import ActionMenu from "./actionsmenu";
import { useTheme } from "../components/theme/ThemeProvider";
import CommandPalette from "./CommandPalette";
import { useEffect, useMemo, useRef, useState } from "react";

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}

type Notif = { id: string; message: string; href?: string; createdAt: number };

export default function Header({ userName = "Utilisateur" }: { userName?: string }) {
  const base = apiBase();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const popref = useRef<HTMLDivElement>(null);
  const btnref = useRef<HTMLButtonElement>(null);
  const {theme, toggle} = useTheme();

  const today = useMemo(
    () =>
      new Date().toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    []
  );

  // Charge notifications (léger)
  useEffect(() => {
    (async () => {
      try {
        const inv = await fetch(`${base}/invoices`).then(r => r.json());
        const exp = await fetch(`${base}/expenses`).then(r => r.json());

        const overdue = inv.filter((i: any) => i.status === "OVERDUE").length;

        const now = new Date();
        const y = now.getFullYear(), m = now.getMonth();
        const start = new Date(y, m, 1).getTime();
        const end   = new Date(y, m+1, 0, 23,59,59).getTime();
        const monthSpend = exp
          .filter((e: any)=> e.date ? (new Date(e.date).getTime() >= start && new Date(e.date).getTime() <= end) : false)
          .reduce((s: number, e: any)=> s + Number(e.amount || 0), 0);

        const arr: Notif[] = [];
        if (overdue > 0) {
          arr.push({
            id: "overdue",
            message: `${overdue} facture(s) en retard`,
            href: "/invoices?filter=overdue",
            createdAt: Date.now(),
          });
        }
        if (monthSpend > 2000) {
          arr.push({
            id: "spend",
            message: `Dépenses élevées ce mois : ${new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(monthSpend)}`,
            href: "/expenses",
            createdAt: Date.now(),
          });
        }

        setNotifs(arr);

        // Unread logic (persisté localStorage par horodatage)
        const seenAt = Number(localStorage.getItem("clyro_notifs_seen_at") || 0);
        setUnread(arr.filter(n => n.createdAt > seenAt).length);
      } catch {
        setNotifs([]);
        setUnread(0);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);

  // Ouvrir = marquer comme lu
  function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next) {
      localStorage.setItem("clyro_notifs_seen_at", String(Date.now()));
      setUnread(0);
    }
  }

  // Fermer au clic extérieur / ESC
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (!popref.current || !btnref.current) return;
      if (popref.current.contains(t) || btnref.current.contains(t)) return;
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
    <header className="h-16 border-b bg-white flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40">
      <div className="flex items-baseline gap-2">
        <h2 className="text-lg sm:text-xl font-bold">Hello, {userName} 👋</h2>
        <span className="hidden sm:inline text-sm text-gray-500">{today}</span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
      <button onClick={toggle} className="rounded-full w-10 h-10 bg-gray-100 dark:bg-gray-800">
        {theme==="dark" ? "🌙" : "☀️"}
      </button>
        {/* Bouton notifications */}
        <div className="relative">
          <button
            ref={btnref}
            onClick={toggleOpen}
            aria-haspopup="true"
            aria-expanded={open}
            className="relative rounded-full w-10 h-10 bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition"
          >
            🔔
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-5 min-w-[1.25rem] px-1 rounded-full bg-red-500 text-[10px] leading-5 text-white text-center">
                {unread}
              </span>
            )}
          </button>

          {/* Popover notifications */}
          <div
            ref={popref}
            className={`absolute right-0 mt-2 w-80 origin-top-right rounded-2xl border bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)]
                        transition-all duration-150 ${
                          open
                            ? "opacity-100 scale-100 translate-y-0"
                            : "pointer-events-none opacity-0 scale-95 -translate-y-1"
                        }`}
            role="menu"
            aria-label="Notifications"
          >
            <div className="px-4 py-3 border-b">
              <div className="text-sm font-semibold text-gray-900">Notifications</div>
              <div className="text-xs text-gray-500">Ajour d’info en temps réel</div>
            </div>

            {notifs.length === 0 ? (
              <div className="p-4 text-sm text-gray-500">Aucune alerte pour l’instant.</div>
            ) : (
              <ul className="py-1">
                {notifs.map((n) => (
                  <li key={n.id}>
                    <a
                      href={n.href || "#"}
                      className="block px-4 py-3 text-sm text-gray-800 hover:bg-gray-50"
                      onClick={() => setOpen(false)}
                    >
                      {n.message}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <div className="px-4 py-2 border-t flex items-center justify-between">
              <button
                onClick={() => {
                  setNotifs([]);
                  setUnread(0);
                  localStorage.setItem("clyro_notifs_seen_at", String(Date.now()));
                  setOpen(false);
                }}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Effacer
              </button>
              <a
                href="/reports"
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                onClick={() => setOpen(false)}
              >
                Voir les rapports →
              </a>
            </div>
          </div>
        </div>
              <div className="hidden sm:block">
        <ActionMenu />
      </div>
      <CommandPalette />
        {/* Avatar */}
        <div className="flex items-center gap-2 cursor-pointer">
          <img src="/avatar.png" alt="avatar" className="w-8 h-8 rounded-full border" />
          <span className="hidden sm:block text-sm font-medium">Profil</span>
        </div>
      </div>
    </header>
  );
}
