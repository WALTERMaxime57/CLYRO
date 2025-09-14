"use client";

import Image from "next/image";
import { useState } from "react";
import PricingSection from "./Pricing/PricingSection";
import SignupEntry from "../../components/auth/SignupEntry";
import AuthButtons from "../../components/auth/AuthButton";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="font-sans min-h-screen flex flex-col bg-gray-50 text-gray-900">
      {/* HEADER */}
      <header className="w-full flex items-center justify-between px-8 py-4 bg-white shadow-md sticky top-0 z-50">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Image src="/logo.svg" alt="Clyro Logo" width={36} height={36} />
          <span className="font-bold text-xl text-blue-600">C/yro</span>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex gap-8 font-medium">
          <a href="#presentation" className="hover:text-blue-600">Présentation</a>
          <a href="#features" className="hover:text-blue-600">Fonctionnalités</a>
          <a href="#pricing" className="hover:text-blue-600">Tarifs</a>
          <a href="#contact" className="hover:text-blue-600">Contact</a>
        </nav>

        {/* Bouton connexion */}
        <div className="">
        <AuthButtons />
      </div>

        {/* Menu burger mobile */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="text-2xl">☰</span>
        </button>
      </header>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="md:hidden flex flex-col bg-white shadow-lg px-6 py-4">
          <a href="#presentation" className="py-2 border-b">Présentation</a>
          <a href="#features" className="py-2 border-b">Fonctionnalités</a>
          <a href="#pricing" className="py-2 border-b">Tarifs</a>
          <a href="#contact" className="py-2">Contact</a>
        </div>
      )}

      {/* MAIN */}
      <main className="flex-1">
        {/* HERO */}
        <section
          id="presentation"
          className="flex flex-col items-center text-center py-20 px-6 bg-gradient-to-b from-blue-50 to-white"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Gérez vos finances intelligemment avec{" "}
            <span className="text-blue-600">C/yro</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mb-8">
            Analysez, planifiez et optimisez vos dépenses grâce à notre
            application moderne et intuitive. Prenez le contrôle de votre avenir
            financier dès aujourd’hui.
          </p>
          <div className="flex gap-4">
            <a
              href="#pricing"
              className="bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition"
            >
              Voir les tarifs
            </a>
            <a
              href="#features"
              className="bg-white border border-gray-300 px-6 py-3 rounded-full font-medium hover:bg-gray-100 transition"
            >
              Découvrir les fonctionnalités
            </a>
          </div>
          <Image
            src="/dashboard-demo.svg"
            alt="Demo Dashboard"
            width={900}
            height={500}
            className="mt-12 rounded-xl shadow-lg"
          />
        </section>

        {/* FEATURES */}
        <section id="features" className="py-20 px-6 bg-gray-100">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Nos fonctionnalités clés
          </h2>
          <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">
            <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
              <h3 className="font-semibold text-xl mb-3">Tableau de bord clair</h3>
              <p className="text-gray-600">
                Visualisez vos revenus, dépenses et budgets en un seul coup
                d’œil.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
              <h3 className="font-semibold text-xl mb-3">Prévisions intelligentes</h3>
              <p className="text-gray-600">
                Anticipez vos finances grâce à l’IA et à des projections précises.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
              <h3 className="font-semibold text-xl mb-3">Multi-comptes & sécurité</h3>
              <p className="text-gray-600">
                Gérez plusieurs comptes bancaires en toute sécurité avec un seul
                outil.
              </p>
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing" className="py-20 px-6 bg-white">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Nos offres
          </h2>
          <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">
            <div className="border p-6 rounded-xl shadow hover:shadow-lg transition">
              <h3 className="font-semibold text-xl mb-3">Gratuit</h3>
              <p className="text-gray-600 mb-4">Parfait pour débuter</p>
              <p className="text-3xl font-bold mb-6">0€</p>
              <ul className="text-gray-600 mb-6">
                <li>✓ Suivi des dépenses</li>
                <li>✓ 1 compte connecté</li>
                <li>✓ Statistiques de base</li>
              </ul>
              <a
                href="#"
                className="block text-center bg-blue-600 text-white py-2 rounded-full hover:bg-blue-700 transition"
              >
                Commencer
              </a>
            </div>

            <div className="border-2 border-blue-600 p-6 rounded-xl shadow-xl">
              <h3 className="font-semibold text-xl mb-3 text-blue-600">
                Premium
              </h3>
              <p className="text-gray-600 mb-4">Le plus populaire</p>
              <p className="text-3xl font-bold mb-6">9,99€/mois</p>
              <ul className="text-gray-600 mb-6">
                <li>✓ Comptes illimités</li>
                <li>✓ Prévisions IA</li>
                <li>✓ Support prioritaire</li>
              </ul>
              <a
                href="#"
                className="block text-center bg-blue-600 text-white py-2 rounded-full hover:bg-blue-700 transition"
              >
                Choisir Premium
              </a>
            </div>

            <div className="border p-6 rounded-xl shadow hover:shadow-lg transition">
              <h3 className="font-semibold text-xl mb-3">Entreprise</h3>
              <p className="text-gray-600 mb-4">Pour équipes et pros</p>
              <p className="text-3xl font-bold mb-6">29,99€/mois</p>
              <ul className="text-gray-600 mb-6">
                <li>✓ Accès multi-utilisateurs</li>
                <li>✓ Rapports personnalisés</li>
                <li>✓ API & intégrations</li>
              </ul>
              <a
                href="#"
                className="block text-center bg-blue-600 text-white py-2 rounded-full hover:bg-blue-700 transition"
              >
                Contacter l’équipe
              </a>
            </div>
          </div>
          <PricingSection />
        </section>

        {/* CONTACT */}
        <section
          id="contact"
          className="py-20 px-6 bg-gradient-to-b from-white to-blue-50 text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Une question ? Parlons-en.
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Notre équipe est disponible pour vous accompagner dans vos projets
            financiers.
          </p>
          <a
            href="mailto:contact@clyro.com"
            className="bg-blue-600 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700 transition"
          >
            Contactez-nous
          </a>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-300 py-6 text-center text-sm">
        © 2025 Clyro. Tous droits réservés.
      </footer>
    </div>
  );
}
