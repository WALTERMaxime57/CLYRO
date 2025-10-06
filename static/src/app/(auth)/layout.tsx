// static/src/app/(auth)/layout.tsx
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-[100svh] overflow-hidden">
      {/* ===== BACKGROUND MARKETING ===== */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* Big soft gradients */}
        <div className="absolute left-1/2 top-[-180px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-300/30 blur-[120px]" />
        <div className="absolute left-[10%] bottom-[-160px] h-[480px] w-[480px] rounded-full bg-indigo-300/25 blur-[110px]" />
        <div className="absolute right-[-120px] top-[10%] h-[420px] w-[420px] rounded-full bg-sky-300/25 blur-[110px]" />
        {/* Subtle vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.7),rgba(255,255,255,0.9))]" />
        {/* (Option) remove the grid entirely to avoid “fond de carreau” */}
        {/* If you want to keep it ultra subtle, uncomment below and keep opacity low */}
        {/* <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(0,0,0,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.6) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        /> */}
      </div>

      {/* ===== CONTENT WRAPPER (RESPONSIVE) ===== */}
      <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-6xl grid-cols-1 gap-6 px-4 py-8 md:grid-cols-2 md:items-center md:py-14">
        {/* Left marketing panel (hidden on small) */}
        <aside className="hidden md:block">
          <div className="sticky top-10 space-y-6">
            <Logo />
            <HeroCopy />
            <KeyVisual />
            <Benefits />
            <SmallPrint />
          </div>
        </aside>

        {/* Auth card — fully responsive, no overflow */}
        <main className="mx-auto w-full max-w-md">
          <div
            className="
              overflow-hidden rounded-2xl border border-white/60 bg-white/85 shadow-xl
              backdrop-blur-md ring-1 ring-black/5
            "
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ===== Marketing bits ===== */

function Logo() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1 text-sm font-medium shadow-sm ring-1 ring-black/5 backdrop-blur">
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
        C
      </span>
      Clyro
    </div>
  );
}

function HeroCopy() {
  return (
    <div>
      <h1 className="text-2xl font-semibold leading-tight text-gray-900">
        Gérez vos <span className="underline decoration-blue-400/40">factures</span> &{" "}
        vos <span className="underline decoration-indigo-400/40">dépenses</span>, simplement.
      </h1>
      <p className="mt-2 max-w-md text-sm text-gray-600">
        Dashboard moderne, paiements rapides, et une pincée d’IA pour automatiser le reste.
      </p>
    </div>
  );
}

function KeyVisual() {
  // petite “fausse capture” stylisée (SVG) — légère, responsive, et zero débordement
  return (
    <div className="rounded-xl border bg-white/80 p-3 shadow-sm ring-1 ring-black/5 backdrop-blur">
      <div className="mb-2 flex gap-1">
        <span className="h-2 w-2 rounded-full bg-red-300" />
        <span className="h-2 w-2 rounded-full bg-amber-300" />
        <span className="h-2 w-2 rounded-full bg-emerald-300" />
      </div>
      <div className="h-28 w-full rounded-md bg-gradient-to-br from-blue-50 to-indigo-50" />
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="h-9 rounded-md bg-gray-100" />
        <div className="h-9 rounded-md bg-gray-100" />
        <div className="h-9 rounded-md bg-gray-100" />
      </div>
    </div>
  );
}

function Benefits() {
  const items = [
    { title: "Facturation vivante", desc: "Lien de paiement, ouverture, relances smart." },
    { title: "Dépenses auto-classées", desc: "IA + reçus attachés en 1 clic." },
    { title: "Coach de cashflow", desc: "Prévision à 90 jours + suggestions." },
  ];
  return (
    <ul className="grid gap-3">
      {items.map((it) => (
        <li key={it.title} className="rounded-xl bg-white/75 p-3 shadow-sm ring-1 ring-black/5 backdrop-blur">
          <div className="text-sm font-medium text-gray-900">{it.title}</div>
          <div className="text-xs text-gray-600">{it.desc}</div>
        </li>
      ))}
    </ul>
  );
}

function SmallPrint() {
  return (
    <p className="text-xs text-gray-500">
      Données en UE · Sessions sécurisées · Export à tout moment
    </p>
  );
}
