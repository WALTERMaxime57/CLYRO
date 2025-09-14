// Page publique "signin" qui rend le décor de la landing + ouvre la modale
import LoginModal from "@/components/auth/LoginModal";

export const metadata = { title: "Connexion — Clyro" };

export default function SignInPage() {
  return (
    <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-white">
      {/* Header marketing minimal (optionnel) */}
      <header className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <div className="text-lg font-semibold">Clyro</div>
        <nav className="hidden sm:flex gap-6 text-sm text-gray-600">
          <a href="/#features" className="hover:text-gray-900">Fonctionnalités</a>
          <a href="/#pricing" className="hover:text-gray-900">Tarifs</a>
          <a href="/#contact" className="hover:text-gray-900">Contact</a>
        </nav>
      </header>

      {/* Hero landing en arrière-plan */}
      <main className="mx-auto max-w-6xl px-4 py-20">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">
          Gérez vos finances comme les pros.
        </h1>
        <p className="mt-3 max-w-xl text-gray-600">
          Factures, dépenses, rapports — tout en un.
        </p>
      </main>

      {/* ✅ Modale par-dessus, sans masquer l’arrière-plan */}
      <LoginModal open defaultMode="signin"/>
    </div>
  );
}