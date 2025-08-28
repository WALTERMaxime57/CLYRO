"use client";

import { useState } from "react";
import Modal from "../modal";
import { signIn } from "next-auth/react";

type Props = { open: boolean; onClose: () => void };

export default function SignupWizard({ open, onClose }: Props) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // État du formulaire
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyType, setCompanyType] = useState("SOLE_TRADER");
  const [industry, setIndustry] = useState("");
  const [vatRegime, setVatRegime] = useState("FRANCHISE");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function resetErr() { setErr(null); }

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    resetErr();
    try {
      setLoading(true);
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Impossible d'envoyer le code");
      setStep(2);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    resetErr();
    try {
      setLoading(true);
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error("Code invalide ou expiré");
      setStep(3);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function finalize(e: React.FormEvent) {
    e.preventDefault();
    resetErr();
    try {
      setLoading(true);
      // Inscription “riche” côté API
      const name = `${firstName} ${lastName}`.trim();
      const resp = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email, password, name, companyName, companyType, industry,
          country: "FR", currency: "EUR", vatRegime, fiscalYearStart: 1, bookkeepingMethod: "CAISSE",
        }),
      });
      const dat = await resp.json();
      if (!resp.ok) throw new Error(dat?.error || "Inscription impossible");

      // Login automatique (credentials)
      await signIn("credentials", { email, password, callbackUrl: "/onboarding" });
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  // Étapes UI
  return (
    <Modal open={open} onClose={onClose} title="Créer un compte Clyro">
      <div className="mb-4">
        <Progress step={step} />
      </div>

      {step === 1 && (
        <form onSubmit={requestOtp} className="space-y-3">
          <label className="block">
            <span className="text-sm font-medium">Adresse e-mail</span>
            <input
              type="email" required value={email} onChange={(e)=>setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2"
              placeholder="votre@email.com"
            />
          </label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Envoi du code…" : "Recevoir un code"}
          </button>
          <p className="text-xs text-gray-500">
            Nous envoyons un code à usage unique pour vérifier votre e-mail.
          </p>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verifyOtp} className="space-y-3">
          <p className="text-sm">Un code a été envoyé à <strong>{email}</strong>.</p>
          <label className="block">
            <span className="text-sm font-medium">Code à 6 chiffres</span>
            <input
              inputMode="numeric" pattern="[0-9]*" maxLength={6}
              value={code} onChange={(e)=>setCode(e.target.value.replace(/\D/g,""))}
              className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 tracking-widest"
              placeholder="______"
              required
            />
          </label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep(1)} className="rounded-xl border border-gray-300 px-4 py-2">
              Retour
            </button>
            <button disabled={loading} className="flex-1 rounded-xl bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700 disabled:opacity-60">
              {loading ? "Vérification…" : "Vérifier"}
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={(e)=>{e.preventDefault(); setStep(4);}} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-medium">Prénom</span>
              <input value={firstName} onChange={(e)=>setFirstName(e.target.value)} required
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Nom</span>
              <input value={lastName} onChange={(e)=>setLastName(e.target.value)} required
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2" />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium">Nom de l’entreprise</span>
            <input value={companyName} onChange={(e)=>setCompanyName(e.target.value)} required
              className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2" />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-medium">Forme</span>
              <select value={companyType} onChange={(e)=>setCompanyType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2">
                <option value="SOLE_TRADER">Auto-entrepreneur</option>
                <option value="EURL">EURL</option>
                <option value="SASU">SASU</option>
                <option value="SARL">SARL</option>
                <option value="SAS">SAS</option>
                <option value="OTHER">Autre</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Régime TVA</span>
              <select value={vatRegime} onChange={(e)=>setVatRegime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2">
                <option value="FRANCHISE">Franchise en base</option>
                <option value="SIMPLIFIE">Réel simplifié</option>
                <option value="NORMAL">Réel normal</option>
                <option value="NONE">Non assujetti</option>
              </select>
            </label>
          </div>

          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep(2)} className="rounded-xl border border-gray-300 px-4 py-2">
              Retour
            </button>
            <button className="flex-1 rounded-xl bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700">
              Continuer
            </button>
          </div>
        </form>
      )}

      {step === 4 && (
        <form onSubmit={finalize} className="space-y-3">
          <label className="block">
            <span className="text-sm font-medium">Mot de passe</span>
            <input type="password" required minLength={8}
              value={password} onChange={(e)=>setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2" />
          </label>
          <ul className="text-xs text-gray-500 list-disc pl-5">
            <li>8 caractères minimum</li>
            <li>Évitez de réutiliser un ancien mot de passe</li>
          </ul>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep(3)} className="rounded-xl border border-gray-300 px-4 py-2">
              Retour
            </button>
            <button disabled={loading} className="flex-1 rounded-xl bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700 disabled:opacity-60">
              {loading ? "Création du compte…" : "Créer mon compte"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function Progress({ step }: { step: 1 | 2 | 3 | 4 }) {
  const items = ["Email", "Code", "Profil", "Mot de passe"];
  return (
    <div className="flex items-center gap-2">
      {items.map((label, idx) => {
        const current = (idx + 1) as 1 | 2 | 3 | 4;
        const active = current <= step;
        return (
          <div key={label} className="flex items-center gap-2">
            <div className={`h-6 w-6 rounded-full grid place-items-center text-xs ${active ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
              {idx + 1}
            </div>
            <span className={`text-sm ${active ? "text-gray-900 font-medium" : "text-gray-500"}`}>{label}</span>
            {idx < items.length - 1 && <div className="w-6 h-px bg-gray-300" />}
          </div>
        );
      })}
    </div>
  );
}
