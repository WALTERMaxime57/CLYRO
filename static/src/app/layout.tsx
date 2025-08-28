// static/src/app/layout.tsx
import "./globals.css"; // ← assure-toi que le fichier existe bien dans app/
import SessionProviderClient from "./components/auth/SessionProviderClient";

export const metadata = {
  title: "Clyro",
  description: "Gérez vos factures et dépenses facilement.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen antialiased">
        <SessionProviderClient>
        {children}
        </SessionProviderClient>
      </body>
    </html>
  );
}
