// static/src/app/(app)/layout.tsx
import AppChrome from "./appShell";

export const dynamic = "force-dynamic";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // Pas de <html>/<body> ici (uniquement dans /src/app/layout.tsx)
  return (
    <AppChrome>
      <div className="mx-auto w-full max-w-6xl px-3 sm:px-6 lg:px-8 py-4 md:py-6">
        {children}
      </div>
    </AppChrome>
  );
}