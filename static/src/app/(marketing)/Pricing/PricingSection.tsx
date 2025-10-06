"use client";

import { useState } from "react";

function CheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`w-5 h-5 ${props.className || ""}`}>
      <path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
    </svg>
  );
}
function DashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`w-5 h-5 ${props.className || ""}`}>
      <path fill="currentColor" d="M5 11h14v2H5z" />
    </svg>
  );
}

export default function PricingSection() {
  const [annual, setAnnual] = useState(true);

  const priceFree = 0;
  const priceProMonthly = 12.9; // € / mois
  const priceProAnnual = 9.9;   // € / mois (facturé annuellement)
  const pro = annual ? priceProAnnual : priceProMonthly;

  const features = [
    { label: "Dashboard de base (revenus/dépenses)", free: true,  pro: true },
    { label: "Factures (limite mensuelle)",         free: "3 / mois", pro: "Illimitées + relances auto" },
    { label: "Suivi des dépenses (manuel)",         free: true,  pro: true },
    { label: "Export CSV / PDF",                    free: true,  pro: true },
    { label: "Prévisions IA (cashflow)",            free: false, pro: true },
    { label: "Alertes intelligentes (TVA, retards)",free: false, pro: true },
    { label: "Scan de reçus (OCR)",                 free: false, pro: true },
    { label: "Connexions bancaires",                free: false, pro: "Multi-banques" },
    { label: "Rapports avancés (par client/catég.)",free: false, pro: true },
    { label: "Stockage documents",                  free: "Basique", pro: "Illimité" },
    { label: "Support",                             free: "Standard", pro: "Prioritaire 24h" },
  ];

  return (
    <section id="pricing" className="bg-white">
      <div className="max-w-7xl mx-auto px-6 py-20">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">Tarifs simples et transparents</h2>
          <p className="mt-3 text-gray-600">
            Commencez gratuitement. Passez à <span className="font-semibold">Premium</span> pour l’IA, les connexions bancaires et l’automatisation.
          </p>

          {/* Toggle */}
          <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-gray-200 p-1 bg-gray-50">
            <button
              onClick={() => setAnnual(false)}
              className={`px-4 py-1.5 text-sm rounded-full transition ${
                !annual ? "bg-white shadow font-medium text-gray-900" : "text-gray-600"
              }`}
              aria-pressed={!annual}
            >
              Mensuel
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-4 py-1.5 text-sm rounded-full transition ${
                annual ? "bg-white shadow font-medium text-gray-900" : "text-gray-600"
              }`}
              aria-pressed={annual}
            >
              Annuel <span className="ml-1 text-blue-600">-20%</span>
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-14">
          {/* Free */}
          <div className="border border-gray-200 rounded-2xl p-6 bg-white">
            <h3 className="text-xl font-semibold">Free</h3>
            <p className="mt-1 text-gray-600">Parfait pour démarrer et tester Clyro.</p>
            <div className="mt-6">
              <span className="text-4xl font-bold">€{priceFree}</span>
              <span className="text-gray-600"> / mois</span>
            </div>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Dashboard & suivi de base
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Factures (3 / mois)
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Export CSV / PDF
              </li>
            </ul>
            <a
              href="#signup"
              className="mt-8 inline-flex w-full justify-center rounded-full bg-gray-900 text-white py-2.5 font-medium hover:bg-black transition"
            >
              Commencer gratuitement
            </a>
          </div>

          {/* Pro */}
          <div className="relative border-2 border-blue-600 rounded-2xl p-6 bg-white shadow-lg">
            <div className="absolute -top-3 right-6">
              <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">
                Le plus populaire
              </span>
            </div>
            <h3 className="text-xl font-semibold text-blue-700">Premium</h3>
            <p className="mt-1 text-gray-600">IA, connexions bancaires et automatisations.</p>
            <div className="mt-6">
              <span className="text-4xl font-bold">€{pro.toFixed(1)}</span>
              <span className="text-gray-600"> / mois</span>
              {annual && (
                <div className="text-xs text-gray-500 mt-1">
                  Facturation annuelle – {priceProMonthly.toFixed(1)}€ en mensuel
                </div>
              )}
            </div>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Prévisions IA & alertes intelligentes
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Factures illimitées + relances auto
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Connexions bancaires multi-comptes
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Scan de reçus (OCR)
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Rapports avancés & stockage illimité
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="text-blue-600" /> Support prioritaire 24h
              </li>
            </ul>
            <a
              href="#signup"
              className="mt-8 inline-flex w-full justify-center rounded-full bg-blue-600 text-white py-2.5 font-medium hover:bg-blue-700 transition"
            >
              Choisir Premium
            </a>
          </div>
        </div>

        {/* Feature comparison */}
        <div className="overflow-hidden rounded-2xl border border-gray-200">
          <div className="bg-gray-50 px-4 py-3">
            <h4 className="font-semibold">Comparaison détaillée des fonctionnalités</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left bg-white">
                  <th className="px-6 py-4 font-medium text-gray-700">Fonctionnalité</th>
                  <th className="px-6 py-4 font-medium text-gray-700">Free</th>
                  <th className="px-6 py-4 font-medium text-gray-700">Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {features.map((f) => (
                  <tr key={f.label} className="bg-white">
                    <td className="px-6 py-4 text-gray-900">{f.label}</td>
                    <td className="px-6 py-4">
                      {typeof f.free === "boolean" ? (
                        f.free ? <CheckIcon className="text-blue-600" /> : <DashIcon className="text-gray-400" />
                      ) : (
                        <span className="text-gray-700">{f.free}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {typeof f.pro === "boolean" ? (
                        f.pro ? <CheckIcon className="text-blue-600" /> : <DashIcon className="text-gray-400" />
                      ) : (
                        <span className="text-gray-700">{f.pro}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-gray-50 px-6 py-4 text-sm text-gray-600">
            Besoin d’une offre Entreprise (SSO, audit, SLA) ? <a href="#contact" className="text-blue-600 hover:underline">Contactez-nous</a>.
          </div>
        </div>
      </div>
    </section>
  );
}
