import "./globals.css";
import SessionProviderClient from "../app/components/auth/SessionProviderClient";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen">
        <SessionProviderClient>{children}</SessionProviderClient>
      </body>
    </html>
  );
}
