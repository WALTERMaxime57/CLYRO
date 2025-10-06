"use client";

import { useRouter } from "next/navigation";
import { toast } from "@/components/ToastProvider";

export default function DashboardClient() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between rounded-2xl border bg-white p-3 shadow-sm">
      <div className="text-sm text-gray-700">
        Besoin d’un coup de boost ? Vous pouvez importer vos données ou créer rapidement une opération.
      </div>
      <div className="flex gap-2">
        <button
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm hover:bg-gray-50"
          onClick={() => {
            router.refresh();
            toast.success("Dashboard rafraîchi");
          }}
        >
          Rafraîchir
        </button>
        <button
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white shadow hover:bg-blue-700"
          onClick={() => {
            toast.info("Astuce : vous pouvez créer une facture depuis la page Factures.");
          }}
        >
          Astuce
        </button>
      </div>
    </div>
  );
}