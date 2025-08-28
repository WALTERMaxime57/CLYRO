// static/src/app/(app)/layout.tsx
import type { ReactNode } from "react";
import Sidebar from "../components/sidebar";
import Header from "../components/header";
import ThemeProvider from "../components/theme/ThemeProvider";

export default function AppLayout({ children }: { children: ReactNode }) {
  // TODO: remplace par la valeur session plus tard
  const userName = "Maxime";

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      {/* Sidebar (desktop) */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Contenu */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <Header userName={userName} />
        {/* Page content */}
        <main className="flex-1 p-6">{children}</main>
        <ThemeProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 dark:text-gray-100 flex">…</div>
        </ThemeProvider>
      </div>
    </div>
    
  );
}
