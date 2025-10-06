// static/src/components/auth/SessionProviderClient.tsx
"use client";

export default function SessionProviderClient({
  children,
}: { children: React.ReactNode }) {
  // Pas de provider requis avec BetterAuth (les hooks fonctionnent sans)
  return <>{children}</>;
}