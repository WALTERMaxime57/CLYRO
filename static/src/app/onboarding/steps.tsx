"use client";
import { useState } from "react";

type Step = "profile" | "password";

type OnboardingUser = {
  id: string;
  email: string;
  name: string;
};

type ModalProps = {
  open: boolean;
  title: string;
  children: React.ReactNode;
};

function Modal({ open, title, children }: { open: boolean; title: string; children: React.ReactNode; }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
        <h2 className="text-lg font-semibold mb-4">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export default function OnboardingClient({
  initialStep,
  user,
}: {
  initialStep: Step;
  user: OnboardingUser;
}) {
  const [step, setStep] = useState<Step>(initialStep);
  const [data, setData] = useState({
    name: user.name ?? "",
    company: "",
    siret: "",
    currency: "EUR",
    country: "FR",
  });
  const [pwd, setPwd] = useState("");

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/core/user/profile", { // ⬅️ proxy vers Core
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!r.ok) {
      const msg = await r.text().catch(() => "Erreur profil");
      return alert(msg);
    }
    setStep("password");
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/core/user/password", { // ⬅️ proxy vers Core
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pwd }),
    });
    if (!r.ok) {
      const msg = await r.text().catch(() => "Erreur mot de passe");
      return alert(msg);
    }
    window.location.href = "/dashboard";
  }

  return (
    <>
      <Modal open={step === "profile"} title={`Bienvenue ${user.name || user.email} 👋`}>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              className="input"
              placeholder="Nom / Prénom"
              value={data.name}
              onChange={(e) => setData({ ...data, name: e.target.value })}
            />
            <input
              className="input"
              placeholder="Société (optionnel)"
              value={data.company}
              onChange={(e) => setData({ ...data, company: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              className="input"
              placeholder="SIREN (optionnel)"
              value={data.siret}
              onChange={(e) => setData({ ...data, siret: e.target.value })}
            />
            <select
              className="input"
              value={data.currency}
              onChange={(e) => setData({ ...data, currency: e.target.value })}
            >
              <option>EUR</option>
              <option>USD</option>
              <option>GBP</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              className="input"
              value={data.country}
              onChange={(e) => setData({ ...data, country: e.target.value })}
            >
              <option value="FR">France</option>
              <option value="BE">Belgique</option>
              <option value="CH">Suisse</option>
            </select>
            <button type="submit" className="btn-primary">
              Continuer
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={step === "password"} title="Créer un mot de passe (optionnel)">
        <form onSubmit={savePassword} className="space-y-4">
          <input
            className="input w-full"
            placeholder="Mot de passe"
            type="password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
          />
          <p className="text-sm text-gray-500">
            Recommandé pour un login classique (email + mot de passe).
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => (window.location.href = "/dashboard")}
            >
              Plus tard
            </button>
            <button type="submit" className="btn-primary">
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}