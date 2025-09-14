// static/src/app/onboarding/page.tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import OnboardingClient from "./steps"; // ton composant client (modales étapes)

export default async function OnboardingPage() {
  // Récupère la session via BetterAuth (côté serveur)
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;

  if (!user) {
    // pas connecté → redirige vers la page de connexion
    redirect("/signin");
  }

  // Si le profil est déjà complété ET le mot de passe défini → va direct au dashboard
  // (adapte ces flags à ton schéma, ex: profileCompleted/passwordSet)
  const profileCompleted = (user as any).profileCompleted ?? false;
  const passwordSet = (user as any).passwordSet ?? false;

  if (profileCompleted && passwordSet) {
    redirect("/dashboard");
  }

  // Sinon, affiche l’onboarding (ton composant client en étapes)
  return (
    <OnboardingClient
      initialStep={profileCompleted ? "password" : "profile"}
      user={{
        id: user.id,
        email: user.email ?? "",
        name: user.name ?? "",
      }}
    />
  );
}