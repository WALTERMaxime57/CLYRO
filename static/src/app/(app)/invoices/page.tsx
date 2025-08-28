import Link from "next/link";
import StatusBadge from "../invoices/statusbadge";
import InvoiceActions from "./invoicesaction";

type Invoice = {
  id: string;
  number: string;
  client: string;
  amountTTC: number;
  status: string;
  issuedAt?: string;
};

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}

async function getInvoices(): Promise<Invoice[]> {
  const res = await fetch(`${apiBase()}/invoices`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch invoices");
  return res.json();
}

export default async function InvoicesPage() {
  const invoices = await getInvoices();
  const base = apiBase();

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Factures</h1>
          <p className="mt-1 text-sm text-gray-600">
            Suivez vos factures, leurs statuts et exportez vos documents.
          </p>
        </div>
        <Link
          href="/invoices/new"
          className="inline-flex items-center rounded-full bg-blue-600 text-white px-5 py-2 text-sm font-medium shadow-sm hover:bg-blue-700 transition"
        >
          + Nouvelle facture
        </Link>
      </header>

      {/* Table */}
      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider sticky top-0">
            <tr>
              <th className="px-6 py-3">N°</th>
              <th className="px-6 py-3">Client</th>
              <th className="px-6 py-3 text-right">Montant TTC</th>
              <th className="px-6 py-3">Statut</th>
              <th className="px-6 py-3">Émise le</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">Aucune facture.</td>
              </tr>
            ) : (
              invoices.map(i => (
                <tr key={i.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900">{i.number}</td>
                  <td className="px-6 py-3">{i.client}</td>
                  <td className="px-6 py-3 text-right font-medium text-gray-900">
                    {new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(Number(i.amountTTC))}
                  </td>
                  <td className="px-6 py-3"><StatusBadge status={i.status} /></td>
                  <td className="px-6 py-3">{i.issuedAt ? new Date(i.issuedAt).toLocaleDateString("fr-FR") : "-"}</td>
                  <td className="px-6 py-3 text-right">
                   <InvoiceActions
                        invoice={{
                        id: i.id,
                        number: i.number,
                        client: i.client,
                        amountHT: Number((i as any).amountHT ?? 0),
                        tvaRate: Number((i as any).tvaRate ?? 20),
                        issuedAt: i.issuedAt,
                        status: i.status,
                        }}
                      apiBase={base}
                      pdfHref={`${base}/invoices/${i.id}/pdf`}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
