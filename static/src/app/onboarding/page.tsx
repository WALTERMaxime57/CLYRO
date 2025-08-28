import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "../../lib/prisma";

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  if ((session as any).onboardingCompleted) redirect("/dashboard");

  async function complete() {
    "use server";

    const userId = (await getServerSession(authOptions) as any)?.userId;
    if (!userId) return;
    await prisma.user.update({ where: { id: userId }, data: { onboardingCompleted: true } });
    redirect("/dashboard");
  }

  return (
    <form action={complete} className="min-h-screen grid place-items-center">
      <div className="rounded-2xl border bg-white p-6 w-full max-w-md">
        <h1 className="text-lg font-semibold mb-4">Bienvenue !</h1>
        <p className="text-sm text-gray-600 mb-4">Votre compte est prêt. Validez pour accéder au tableau de bord.</p>
        <button className="rounded-xl bg-blue-600 text-white px-4 py-2">Terminer</button>
      </div>
    </form>
  );
}
