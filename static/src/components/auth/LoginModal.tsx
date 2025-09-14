"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";

type Mode = "signin" | "signup";
export type LoginModalProps = {
  open: boolean;
  defaultMode?: Mode;
  onClose?: () => void;
};

export default function LoginModal({ open, defaultMode = "signin", onClose }: LoginModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => setMode(defaultMode), [defaultMode]);

  if (!open) return null;

  const close = () => {
    onClose?.();
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      if (mode === "signin") {
        const { error } = await api.signIn(email, pwd);
        if (error) return setErr(error.message);
        // rediriger vers dashboard
        router.replace("/dashboard");
        close();
        return;
      }
      const { error } = await api.signUp(email, pwd, name || email.split("@")[0]);
      if (error) return setErr(error.message);
      router.replace("/onboarding");
      close();
    } catch (e: any) {
      setErr(e?.message ?? "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">
            {mode === "signin" ? "Se connecter" : "Créer un compte"}
          </h2>
          <button
            type="button"
            onClick={close}
            className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <button
            type="button"
            className={`btn-secondary ${mode === "signin" ? "ring-1 ring-blue-600" : ""}`}
            onClick={() => setMode("signin")}
            disabled={loading}
          >
            Connexion
          </button>
          <button
            type="button"
            className={`btn-secondary ${mode === "signup" ? "ring-1 ring-blue-600" : ""}`}
            onClick={() => setMode("signup")}
            disabled={loading}
          >
            Inscription
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <input
              type="text"
              className="input w-full"
              placeholder="Nom / Prénom"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              required
            />
          )}
          <input
            type="email"
            className="input w-full"
            placeholder="Email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          <input
            type="password"
            className="input w-full"
            placeholder="Mot de passe"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            disabled={loading}
          />

          {err && <p className="text-sm text-red-600 bg-red-50 px-2 py-1 rounded">{err}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={close} disabled={loading}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "…" : mode === "signin" ? "Se connecter" : "Créer mon compte"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}