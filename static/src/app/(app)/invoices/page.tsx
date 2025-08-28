import { apiGetSafe } from "@/lib/api";
import type { Invoice } from "@/types/domain";
import CreateInvoiceButton from "../../components/invoices/CreateInvoicesButton";

type Stats = { pending: number; paid: number; overdue: number; totalTTC: number };

async function getData() {
  const [invoices, stats] = await Promise.all([
    apiGetSafe<Invoice[]>("/invoices", []),
    apiGetSafe<Stats>("/invoices/stats", { pending: 0, paid: 0, overdue: 0, totalTTC: 0 }),
  ]);
  return { invoices, stats };
}

export default async function InvoicesPage() {
  const { invoices, stats } = await getData();

  return (
    <div className="space-y-6">
      <CreateInvoiceButton />
      <header className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card label="En attente" value={stats.pending} />
        <Card label="Payées" value={stats.paid} />
        <Card label="En retard" value={stats.overdue} />
        <Card
          label="Total TTC"
          value={Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: "EUR",
          }).format(stats.totalTTC)}
        />
      </header>

      <div className="overflow-hidden rounded-xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="[&>th]:px-3 [&>th]:py-2 text-left">
              <th>N°</th><th>Client</th><th>Émise le</th><th>TTC</th><th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id} className="border-t [&>td]:px-3 [&>td]:py-2">
                <td className="font-mono">{i.number}</td>
                <td>{i.client}</td>
                <td>{new Date(i.issuedAt).toLocaleDateString("fr-FR")}</td>
                <td>
                  {Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
                    i.amountTTC
                  )}
                </td>
                <td><Badge s={i.status} /></td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-500">
                  Aucune facture
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="text-sm leading-5 text-gray-600">{label}</div>
      <div className="mt-1 text-xl font-semibold text-gray-900">{value}</div>
    </div>
  );
}

function Badge({ s }: { s: string }) {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    PAID: "bg-green-100 text-green-700",
    OVERDUE: "bg-red-100 text-red-700",
    DRAFT: "bg-gray-100 text-gray-700",
  };
  return (
    <span className={`px-2 py-1 text-xs rounded-full ${colors[s] || "bg-gray-100 text-gray-700"}`}>
      {s}
    </span>
  );
}