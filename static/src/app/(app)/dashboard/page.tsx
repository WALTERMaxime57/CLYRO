// static/src/app/(app)/dashboard/page.tsx
import DashboardApp from "./ui/DashboardApp";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  // Pas d’appel data ici → toute la data est gérée côté client (SWR)
  return <DashboardApp />;
}