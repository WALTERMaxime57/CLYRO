// src/app/(app)/invoices/page.tsx
import { apiGetSafe } from "@/lib/api";
import CreateInvoiceButton from "@/components/invoices/CreateInvoicesButton";

type Invoice = {
  id: string;
  number: string;
  client: string;
  amountHT: number;
  tvaRate: number;
  amountTTC: number;
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE";
  issuedAt: string;
};

function countByStatus(list: Invoice[]) {
  return {
    pending: list.filter(i => i.status === "PENDING").length,
    paid:    list.filter(i => i.status === "PAID").length,
    overdue: list.filter(i => i.status === "OVERDUE").length,
  };
}

export default async function InvoicesPage() {
  const invoices = await apiGetSafe<Invoice[]>("/invoices", []); // ✅ fallback []
  const stats = countByStatus(invoices ?? []);

  return (
    <div className="space-y-4">
      <CreateInvoiceButton/>
      <header className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPI label="En attente" value={stats.pending} />
        <KPI label="Payées" value={stats.paid} />
        <KPI label="En retard" value={stats.overdue} />
        <KPI label="Total" value={invoices.length} />
      </header>

      <div className="rounded-xl border bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="p-3">#</th>
              <th className="p-3">Client</th>
              <th className="p-3">Émise le</th>
              <th className="p-3 text-right">TTC</th>
              <th className="p-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(inv => (
              <tr key={inv.id} className="border-t">
                <td className="p-3">{inv.number}</td>
                <td className="p-3">{inv.client}</td>
                <td className="p-3">{new Date(inv.issuedAt).toLocaleDateString("fr-FR")}</td>
                <td className="p-3 text-right">
                  {Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(inv.amountTTC)}
                </td>
                <td className="p-3">
                  <span className="rounded px-2 py-0.5 text-xs bg-gray-100">
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  Aucune facture pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KPI({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}