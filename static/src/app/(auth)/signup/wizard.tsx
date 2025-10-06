"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";
import InputFloat from "@/components/ui/inputfloat";

type Step = "email" | "profile" | "questions" | "password" | "done";

const cls = {
  card: "rounded-2xl border border-white/60 bg-white/80 shadow-xl backdrop-blur-md ring-1 ring-black/5",
  h1: "text-lg md:text-xl font-semibold",
  sub: "text-sm text-gray-600",
  grid2: "grid grid-cols-1 md:grid-cols-2 gap-4",
  select: "w-full rounded-xl border px-3 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400",
  btnPrimary: "rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60",
  btnSecondary: "rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60",
};

const COMPANY_TYPES = [
  "Auto-entrepreneur / Micro",
  "EURL / SARL",
  "SASU / SAS",
  "EI",
  "Autre",
];

export default function SignupWizard() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");

  // Wizard state
  const [email, setEmail] = useState("");
  const [emailExists, setEmailExists] = useState<boolean | null>(null);

  const [firstName, setFirst] = useState("");
  const [lastName, setLast] = useState("");
  const [company, setCompany] = useState("");
  const [companyType, setCompanyType] = useState(COMPANY_TYPES[0]);
  const [country, setCountry] = useState("FR");

  const [goal, setGoal] = useState<"facturation" | "suivi" | "paiement" | "autre">("facturation");
  const [monthlyInvoices, setMonthlyInvoices] = useState<"0-5" | "6-20" | "21+">("0-5");
  const [industry, setIndustry] = useState("Tech / Web");

  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const fullName = `${firstName} ${lastName}`.trim();

  function Stepper() {
    const steps: { key: Step; label: string }[] = [
      { key: "email", label: "Email" },
      { key: "profile", label: "Profil" },
      { key: "questions", label: "Besoins" },
      { key: "password", label: "Sécurité" },
    ];
    const currentIdx = steps.findIndex((s) => s.key === step);
    return (
      <ol className="flex items-center gap-2 text-xs text-gray-600">
        {steps.map((s, i) => (
          <li key={s.key} className="flex items-center gap-2">
            <span
              className={`grid h-6 w-6 place-items-center rounded-full border text-[11px] font-medium ${i <= currentIdx ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-300 bg-white text-gray-500"}`}
            >
              {i + 1}
            </span>
            <span className={`${i === currentIdx ? "text-gray-900" : ""}`}>{s.label}</span>
            {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-gray-300" />}
          </li>
        ))}
      </ol>
    );
  }

  // Step 1: Email check
  async function checkEmail() {
    setErr(null);
    const e = email.trim().toLowerCase();
    if (!e || !e.includes("@")) { setErr("Merci d’entrer un email valide."); return; }
    try {
      const r = await fetch(`/api/core/auth/check-email?email=${encodeURIComponent(e)}`, { cache: "no-store" });
      if (!r.ok) throw new Error("Vérification impossible.");
      const j = await r.json();
      setEmailExists(Boolean(j?.exists));
      if (j?.exists) {
        setErr("Cet email est déjà enregistré. Essayez de vous connecter.");
      } else {
        setStep("profile");
      }
    } catch (e: any) {
      setErr(e?.message || "Erreur réseau.");
    }
  }

  // Step 2: Profile
  function goQuestions() {
    setErr(null);
    if (!firstName.trim() || !lastName.trim()) {
      setErr("Nom et prénom requis.");
      return;
    }
    setStep("questions");
  }

  // Step 3: Questions
  function goPassword() {
    setErr(null);
    setStep("password");
  }

  // Password strength
  const strength = useMemo(() => {
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[a-z]/.test(pwd)) s++;
    if (/\d/.test(pwd)) s++;
    if (/[^\w\s]/.test(pwd)) s++;
    return Math.min(s, 4);
  }, [pwd]);

  const canCreate = pwd.length >= 8 && pwd === pwd2;

  // Final submit
  async function create() {
    if (!canCreate || submitting) return;
    setSubmitting(true);
    setErr(null);

    try {
      // 1) Auth create
      const r1 = await api.signUp(email.trim(), pwd, fullName || email.split("@")[0]);
      if ((r1 as any)?.error) throw (r1 as any).error;

      // 2) User profile
      const r2 = await fetch("/api/core/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName || undefined,
          company: company || undefined,
          country,
        }),
      });
      if (!r2.ok) throw new Error("Impossible d’enregistrer votre profil.");

      setStep("done");
      router.replace("/onboarding");
      router.refresh();
    } catch (e: any) {
      setErr(e?.message || "Création impossible.");
      setSubmitting(false);
    }
  }

  return (
    <div className="p-5 sm:p-6">
    <div className="space-y-1">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-lg md:text-xl font-semibold">Créer un compte</h1>
        <Stepper />
      </div>
      <p className="text-sm text-gray-600">Gagnez du temps sur votre facturation et votre suivi financier.</p>
    </div>


      <div className="mt-5 space-y-5">
        {step === "email" && (
          <div className="space-y-4">
            <InputFloat
              label="Adresse email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              placeholder="vous@exemple.fr"
              autoFocus
            />
            {err && <div className="text-sm text-rose-600">{err}</div>}
            <div className="flex justify-end gap-2">
              <a className={cls.btnSecondary} href="/signin">J’ai déjà un compte</a>
              <button className={cls.btnPrimary} onClick={checkEmail}>Continuer</button>
            </div>
          </div>
        )}

        {step === "profile" && (
          <div className="space-y-4">
            <div className={cls.grid2}>
              <InputFloat label="Prénom" value={firstName} onChange={(e) => setFirst(e.currentTarget.value)} autoFocus />
              <InputFloat label="Nom" value={lastName} onChange={(e) => setLast(e.currentTarget.value)} />
              <InputFloat label="Nom de l’entreprise (optionnel)" value={company} onChange={(e) => setCompany(e.currentTarget.value)} />
              <label className="grid gap-1 text-sm">
                <span className="text-xs text-gray-600">Type d’entreprise</span>
                <select className={cls.select} value={companyType} onChange={(e) => setCompanyType(e.target.value)}>
                  {COMPANY_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-xs text-gray-600">Pays</span>
                <select className={cls.select} value={country} onChange={(e) => setCountry(e.target.value)}>
                  <option value="FR">France</option>
                  <option value="BE">Belgique</option>
                  <option value="CH">Suisse</option>
                  <option value="CA">Canada</option>
                  <option value="LU">Luxembourg</option>
                  <option value="Autre">Autre</option>
                </select>
              </label>
            </div>
            {err && <div className="text-sm text-rose-600">{err}</div>}
            <div className="flex justify-between">
              <button className={cls.btnSecondary} onClick={() => setStep("email")}>Retour</button>
              <button className={cls.btnPrimary} onClick={goQuestions}>Continuer</button>
            </div>
          </div>
        )}

        {step === "questions" && (
          <div className="space-y-4">
            <div className={cls.grid2}>
              <label className="grid gap-1 text-sm">
                <span className="text-xs text-gray-600">Objectif principal</span>
                <select className={cls.select} value={goal} onChange={(e) => setGoal(e.target.value as any)}>
                  <option value="facturation">Créer/Envoyer des factures</option>
                  <option value="suivi">Suivi revenus & dépenses</option>
                  <option value="paiement">Être payé plus vite (CB/Stripe)</option>
                  <option value="autre">Autre</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-xs text-gray-600">Volume de factures par mois</span>
                <select className={cls.select} value={monthlyInvoices} onChange={(e) => setMonthlyInvoices(e.target.value as any)}>
                  <option value="0-5">0–5</option>
                  <option value="6-20">6–20</option>
                  <option value="21+">21+</option>
                </select>
              </label>
              <InputFloat label="Secteur" value={industry} onChange={(e) => setIndustry(e.currentTarget.value)} />
            </div>
            <div className="flex justify-between">
              <button className={cls.btnSecondary} onClick={() => setStep("profile")}>Retour</button>
              <button className={cls.btnPrimary} onClick={goPassword}>Continuer</button>
            </div>
          </div>
        )}

        {step === "password" && (
          <PasswordStep
            pwd={pwd}
            setPwd={setPwd}
            pwd2={pwd2}
            setPwd2={setPwd2}
            err={err}
            setErr={setErr}
            submitting={submitting}
            onBack={() => setStep("questions")}
            onCreate={create}
          />
        )}
      </div>
    </div>
  );
}

function StrengthBar({ strength }: { strength: number }) {
  const segments = 4;
  return (
    <div className="flex gap-1" aria-label="Forces du mot de passe">
      {Array.from({ length: segments }).map((_, i) => (
        <div key={i} className={`h-1 w-full rounded ${i < strength ? "bg-green-500" : "bg-gray-200"}`} />
      ))}
    </div>
  );
}

function PasswordStep({
  pwd, setPwd, pwd2, setPwd2, err, setErr, submitting, onBack, onCreate
}: {
  pwd: string; setPwd: (v: string) => void;
  pwd2: string; setPwd2: (v: string) => void;
  err: string | null; setErr: (v: string | null) => void;
  submitting: boolean; onBack: () => void; onCreate: () => void;
}) {
  const strength = useMemo(() => {
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[a-z]/.test(pwd)) s++;
    if (/\d/.test(pwd)) s++;
    if (/[^\w\s]/.test(pwd)) s++;
    return Math.min(s, 4);
  }, [pwd]);

  const canCreate = pwd.length >= 8 && pwd === pwd2;

  useEffect(() => { setErr(null); }, [pwd, pwd2, setErr]);

  return (
    <div className="space-y-4">
      <InputFloat
        label="Mot de passe"
        type="password"
        value={pwd}
        onChange={(e) => setPwd(e.currentTarget.value)}
        placeholder="Au moins 8 caractères"
        autoFocus
      />
      <StrengthBar strength={strength} />
      <InputFloat
        label="Confirmer le mot de passe"
        type="password"
        value={pwd2}
        onChange={(e) => setPwd2(e.currentTarget.value)}
      />

      {err && <div className="text-sm text-rose-600">{err}</div>}
      <div className="flex justify-between">
        <button className={cls.btnSecondary} onClick={onBack} disabled={submitting}>Retour</button>
        <button
          className={cls.btnPrimary}
          onClick={onCreate}
          disabled={!canCreate || submitting}
          aria-busy={submitting}
        >
          {submitting ? "Création…" : "Créer mon compte"}
        </button>
      </div>
    </div>
  );
}
