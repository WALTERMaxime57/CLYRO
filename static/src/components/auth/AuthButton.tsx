// static/src/components/auth/AuthButton.tsx
"use client";

import { useRouter } from "next/navigation";
import { api, useSession } from "@/lib/auth-client";
import { useState } from "react";

export default function AuthButton() {
  const router = useRouter();
  const { data, loading, refresh } = useSession();
  const [signingOut, setSigningOut] = useState(false);

  if (loading) {
    return (
      <div className="h-9 w-24 rounded-lg bg-gray-200 animate-pulse" aria-label="Chargement…" />
    );
  }

  const user = data?.user;
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => router.push("/signin")}
          className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
        >
          Se connecter
        </button>
        <button
          onClick={() => router.push("/signup")}
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
        >
          Créer un compte
        </button>
      </div>
    );
  }

  const initials =
    (user.name?.match(/\b\w/g)?.join("") || user.email?.[0] || "?").slice(0, 2).toUpperCase();

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await api.signOut();
      await refresh();
      router.replace("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="relative group">
      <button className="flex items-center gap-2 rounded-lg border px-2 py-1 hover:bg-gray-50">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-medium text-white">
          {initials}
        </span>
        <span className="hidden sm:inline text-sm">{user.name || user.email}</span>
        <svg className="h-4 w-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"/>
        </svg>
      </button>
      <div className="invisible absolute right-0 z-50 mt-2 w-56 rounded-xl border bg-white p-2 shadow-md group-hover:visible">
        <MenuItem onClick={() => router.push("/dashboard")}>Dashboard</MenuItem>
        <MenuItem onClick={() => router.push("/invoices")}>Factures</MenuItem>
        <MenuItem onClick={() => router.push("/expenses")}>Dépenses</MenuItem>
        <hr className="my-2" />
        <MenuItem onClick={signOut} disabled={signingOut}>
          {signingOut ? "Déconnexion…" : "Se déconnecter"}
        </MenuItem>
      </div>
    </div>
  );
}

function MenuItem({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50 disabled:opacity-60"
    >
      {children}
    </button>
  );
}
