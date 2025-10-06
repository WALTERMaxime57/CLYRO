"use client";

import { useState } from "react";
import ToastProvider from "@/components/ToastProvider";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";

/**
 * Layout en GRID:
 * - md+ : grid-cols-[18rem_1fr] → sidebar (col 1) + contenu (col 2)
 * - mobile : sidebar off-canvas (fixed) avec overlay ; contenu en 1 colonne
 * - header sticky en haut de la colonne de contenu (pas d'espace fantôme)
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <ToastProvider />

      {/* CONTAINER GLOBAL */}
      <div className="min-h-screen md:grid md:grid-cols-[18rem_1fr]">
        {/* Overlay mobile */}
        <div
          className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity md:hidden ${
            sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden={!sidebarOpen}
        />

        {/* SIDEBAR */}
        <aside
          className={[
            // mobile : off-canvas
            "fixed left-0 top-0 z-50 h-screen w-72 -translate-x-full bg-white shadow-xl transition-transform",
            // desktop : statique dans la grille
            "md:static md:z-auto md:h-auto md:w-auto md:translate-x-0 md:shadow-none md:border-r",
            sidebarOpen ? "translate-x-0" : "",
          ].join(" ")}
        >
          <div className="h-full md:h-[calc(100vh)] overflow-y-auto">
            <Sidebar onNavigate={() => setSidebarOpen(false)} />
          </div>
        </aside>

        {/* COLONNE CONTENU */}
        <div className="flex min-h-screen flex-col">
          {/* Header sticky immédiatement en haut */}
          <Header userName="Maxime" onMenuClick={() => setSidebarOpen(true)} />

          {/* Ici on injecte les pages */}
          <div className="flex-1">{children}</div>

          {/* Footer */}
          <footer className="mt-auto border-t bg-white/70 backdrop-blur">
            <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 py-4 text-xs text-gray-500">
              © {new Date().getFullYear()} Clyro — Tous droits réservés.
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}