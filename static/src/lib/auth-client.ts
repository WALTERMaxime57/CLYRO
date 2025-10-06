// src/lib/auth-client.ts
"use client";
const APP_CORE = "/api/core";

type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  emailVerified?: boolean;
};
type SessionPayload = { user: SessionUser } | null;

const CORE = process.env.NEXT_PUBLIC_CORE_URL ?? "http://localhost:4000";

export const api = {
  async signUp(email: string, password: string, name?: string) {
    const r = await fetch(`${APP_CORE}/auth/sign-up/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, name }),
    });
    if (!r.ok) {
      let msg = "Inscription impossible";
      try { const j = await r.json(); msg = j?.message || msg; } catch {}
      return { error: new Error(msg) as Error };
    }
    return { data: await r.json() };
  },

  async signIn(email: string, password: string) {
    const r = await fetch(`${APP_CORE}/auth/sign-in/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    if (!r.ok) {
      let msg = "Connexion impossible";
      try { const j = await r.json(); msg = j?.message || msg; } catch {}
      return { error: new Error(msg) as Error };
    }
    return { data: await r.json() };
  },

  async getSession(): Promise<{ data: SessionPayload }> {
    const r = await fetch(`${APP_CORE}/auth/get-session`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!r.ok) return { data: null };
    try {
      const data = (await r.json()) as SessionPayload;
      return { data };
    } catch {
      return { data: null };
    }
  },

  async signOut() {
    // BetterAuth expose /auth/sign-out (POST)
    const r = await fetch(`${APP_CORE}/auth/sign-out`, {
      method: "POST",
      credentials: "include",
    });
    return r.ok;
  },
};

// --- mini hook de session (sans SWR) ---
import { useEffect, useRef, useState } from "react";

export function useSession() {
  const [data, setData] = useState<SessionPayload>(null);
  const [loading, setLoading] = useState(true);
  const refMounted = useRef(true);

  async function refresh() {
    const { data } = await api.getSession();
    if (!refMounted.current) return;
    setData(data ?? null);
    setLoading(false);
  }

  useEffect(() => {
    refMounted.current = true;
    refresh();

    // rafraîchit quand l’onglet redevient actif
    const onVis = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      refMounted.current = false;
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return { data, loading, refresh };
}