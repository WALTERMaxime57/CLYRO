"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import ClyroModal from "../modal";

type Props = { open: boolean; onClose: () => void };

export default function LoginModal({ open, onClose }: Props) {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const res = await signIn("credentials", {
      redirect: false,
      email,
      password: pwd,
      callbackUrl: "/dashboard",
    });
    setLoading(false);
    if (!res || res.error) {
      setErr("Identifiants invalides");
      return;
    }
    // si NextAuth veut rediriger :
    window.location.href = res.url ?? "/dashboard";
  }

  const hello =
    email.trim()
      ? `Bonjour${email.includes("@") ? `, ${email.split("@")[0]}` : ""} 👋`
      : "Bonjour 👋";

  return (
    <ClyroModal open={open} onClose={onClose} title="Se connecter">
      <form onSubmit={onSubmit} className="space-y-3">
        <p className="text-sm text-gray-700">{hello}</p>

        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2"
            placeholder="vous@exemple.com"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Mot de passe</span>
          <input
            type="password"
            required
            minLength={8}
            value={pwd}
            onChange={(e)=>setPwd(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2"
            placeholder="********"
          />
        </label>

        {err && <p className="text-sm text-red-600">{err}</p>}

        <button
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </ClyroModal>
  );
}
