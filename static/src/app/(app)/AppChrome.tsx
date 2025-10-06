"use client";
import { useState } from "react";
import ToastProvider from "@/components/ToastProvider";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";

export default function AppChrome({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <ToastProvider />

      {/* Overlay mobile */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity md:hidden ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden={!sidebarOpen}
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-white shadow-xl transition-transform md:static md:z-auto md:translate-x-0 md:shadow-none ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!sidebarOpen && typeof window !== "undefined" && window.innerWidth < 768}
      >
        <div className="h-full overflow-y-auto border-r">
          <Sidebar />
        </div>
      </aside>

      {/* Contenu */}
      <div className="md:pl-72 min-h-screen flex flex-col">
        <Header userName="Maxime" onMenuClick={() => setSidebarOpen(true)} />
        {children}
        <footer className="mt-auto border-t bg-white/70 backdrop-blur">
          <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 py-4 text-xs text-gray-500">
            © {new Date().getFullYear()} Clyro — Tous droits réservés.
          </div>
        </footer>
      </div>
    </>
  );
}