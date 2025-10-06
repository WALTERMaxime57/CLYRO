//import { getServerSession } from "next-auth";
//import { redirect } from "next/navigation";
//import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Header from "../../components/header";
import Sidebar from "../../components/sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  //const session = await getServerSession(authOptions);
  //if (!session) redirect("/signin");

  //const s = session as any;

  // ✅ Laisse passer les admins même si l’onboarding n’est pas terminé
  //if (!s.onboardingCompleted && s.role !== "ADMIN") {
    //redirect("/onboarding");
  //}

  //const userName = session.user?.name ?? "Utilisateur";
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="hidden md:block"><Sidebar /></div>
      <div className="flex-1 flex flex-col">
        <Header userName="Maxime" />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}