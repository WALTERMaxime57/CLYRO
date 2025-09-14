"use client";

import { useRef, useState, useEffect } from "react";
import { api, useSession } from "@/lib/auth-client";
import LoginModal from "./LoginModal";

export default function AuthButton() {
  const { data: session, loading, refresh } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  // Non connecté
  if (!loading && !session) {
    return (
      <>
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-medium"
        >
          Se connecter
        </button>
        <LoginModal
          open={open}
          onClose={async () => {
            setOpen(false);
            await refresh(); // après fermeture, tente de recharger la session
          }}
        />
      </>
    );
  }

  // Loading (très simple)
  if (loading) {
    return (
      <div className="h-9 w-24 rounded-lg bg-gray-200 animate-pulse" />
    );
  }

  const name = session?.user?.name ?? "Utilisateur";
  const email = session?.user?.email ?? "";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setMenuOpen(v => !v)}
        className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-gray-100"
      >
        <div className="h-8 w-8 rounded-full bg-blue-600 text-white grid place-items-center text-sm font-semibold">
          {name.charAt(0).toUpperCase()}
        </div>
        <span className="text-sm text-gray-900">{name}</span>
      </button>

      {menuOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-white shadow-lg z-50">
          <div className="px-4 py-3">
            <div className="text-sm font-medium text-gray-900">{name}</div>
            <div className="text-xs text-gray-500">{email}</div>
          </div>
          <div className="h-px bg-gray-100" />
          <button
            onClick={async () => {
              await api.signOut();
              setMenuOpen(false);
              await refresh();
            }}
            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
          >
            Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}