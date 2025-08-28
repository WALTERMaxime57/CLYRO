"use client";
export default function ProGate({ children }: { children: React.ReactNode }) {
  const isPro = process.env.NEXT_PUBLIC_CLT_PLAN === "PRO"; // ou via session.plan
  if (!isPro) {
    return (
      <div className="rounded-xl border bg-white p-6">
        <h3 className="font-semibold">Fonctionnalité PRO</h3>
        <p className="text-sm text-gray-600 mt-1">Passez en PRO pour activer les vues avancées, les filtres sauvegardés et les exports intelligents.</p>
      </div>
    );
  }
  return children;
}
export type Invoice = {
    id: string; number: string; client: string;
    amountHT: number; tvaRate: number; amountTTC: number;
    status: "DRAFT"|"PENDING"|"PAID"|"OVERDUE";
    issuedAt: string; // ISO
  };
  export type Expense = {
    id: string; label: string; category: string;
    amount: number; tvaRate?: number|null; date: string; receiptUrl?: string|null;
  };