'use client'
import { useEffect, useRef, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

function ActionMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEsc);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="bg-blue-600 text-white font-medium rounded-full px-4 py-2 text-sm font-medium hover:bg-blue-700 transition"
      >
        + Nouvelle action
      </button>
      <div
        className={`absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border bg-white shadow-lg z-50 transition-all duration-150 ${
          open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <div className="py-1 text-sm">
          <Link href="/invoices/new" className="block px-4 py-2 hover:bg-gray-50 text-gray-900">
            ➕ Nouvelle facture
          </Link>
          <Link href="/expenses/new" className="block px-4 py-2 hover:bg-gray-50 text-gray-900">
            ➕ Nouvelle dépense
          </Link>
          <div className="my-1 h-px bg-gray-100" />
          <Link href="/reports" className="block px-4 py-2 hover:bg-gray-50 text-gray-900">
            📑 Rapports
          </Link>
          <button
            onClick={() => {
              setOpen(false);
              alert("Palette de commandes (⌘K) — bientôt !");
            }}
            className="w-full text-left block px-4 py-2 hover:bg-gray-50 text-gray-900"
          >
            ⌘K Palette de commandes
          </button>
        </div>
      </div>
    </div>
  );
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-full hover:bg-gray-100"
      >
        🔔
        <span className="absolute top-0 right-0 block h-2 w-2 bg-red-500 rounded-full"></span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-xl border z-50">
          <div className="p-3 text-sm text-gray-700">Pas encore de nouvelles notifications 🎉</div>
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const plan = (session as any)?.plan ?? "FREE";
  const name = session?.user?.name ?? "Utilisateur";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-gray-100"
      >
        <span className="text-sm font-medium">{name}</span>
        <span
          className={`px-2 py-0.5 text-xs rounded-full border ${
            plan === "PRO" ? "bg-blue-100 text-blue-700 border-blue-300" : "bg-gray-100 text-gray-700"
          }`}
        >
          {plan}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-xl border z-50">
          <div className="px-4 py-2 text-sm text-gray-700">{session?.user?.email}</div>
          <button
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
          >
            Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header({ userName }: { userName: string }) {
  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-4 shadow-sm">
      <h1 className="text-lg font-semibold">Bonjour, {userName} 👋</h1>
      <div className="flex items-center gap-4">
        <ActionMenu />
        <Notifications />
        <UserMenu />
      </div>
    </header>
  );
}
