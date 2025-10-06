// static/src/app/onboarding/page.tsx
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import OnboardingClient from "./steps";

export default async function OnboardingPage() {
  const hdrs = await headers();
  const cookieStore = await cookies();

  const r = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/core/auth/get-session`, {
    headers: {
      cookie: cookieStore.toString(),
      "x-forwarded-host": hdrs.get("host") ?? "localhost:3000",
      accept: "application/json",
    },
    cache: "no-store",
  });

  const session = r.ok ? await r.json() : null;
  const user = session?.user;
  if (!user) redirect("/signin");

  // profileCompleted est fiable (User dans Core). passwordSet n’est pas renvoyé par /auth/get-session → on l’ignore ici.
  const profileCompleted = Boolean((user as any).profileCompleted);

  if (profileCompleted) redirect("/dashboard");

  return (
    <OnboardingClient
      initialStep="profile"
      user={{ id: user.id, email: user.email ?? "", name: user.name ?? "" }}
    />
  );
}
