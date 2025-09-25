"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";
import InputFloat from "@/components/ui/inputfloat";

export default function SigninPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setErr(null);

    try {
      if (!email || !pwd) throw new Error("Email et mot de passe requis.");
      const r = await api.signIn(email.trim(), pwd);
      if ((r as any)?.error) throw (r as any).error;

      router.replace("/dashboard");
      router.refresh();
    } catch (e: any) {
      setErr(e?.message || "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-5 sm:p-6">
    <div className="space-y-1">
      <h1 className="text-lg font-semibold">Se connecter</h1>
      <p className="text-sm text-gray-600">Bon retour chez Clyro ✌️</p>
    </div>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <InputFloat
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          placeholder="vous@exemple.fr"
          autoFocus
        />
        <InputFloat
          label="Mot de passe"
          type="password"
          value={pwd}
          onChange={(e) => setPwd(e.currentTarget.value)}
          placeholder="••••••••"
        />

        {err && <div className="text-sm text-rose-600">{err}</div>}

        <div className="mt-2 flex items-center justify-between">
          <a href="/signup" className="text-sm text-blue-600 hover:underline">
            Créer un compte
          </a>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </div>
      </form>
    </div>
  );
}
