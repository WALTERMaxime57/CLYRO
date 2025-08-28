import Link from "next/link";

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}

export default async function ReportsPage() {
  const base = apiBase();

  const reports = [
    {
      id: "monthly",
      title: "Rapport mensuel",
      desc: "Résumé de vos factures et dépenses du mois",
      href: `${base}/reports/monthly/pdf`,
    },
    {
      id: "cashflow",
      title: "Trésorerie",
      desc: "Analyse de vos entrées/sorties de trésorerie",
      href: "#", // à implémenter
    },
    {
      id: "tax",
      title: "TVA & taxes",
      desc: "Préparation de vos déclarations fiscales",
      href: "#", // à implémenter
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Rapports</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map(r => (
          <div key={r.id} className="rounded-xl border bg-white shadow-sm p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold">{r.title}</h2>
              <p className="text-sm text-gray-600">{r.desc}</p>
            </div>
            {r.href === "#" ? (
              <button disabled className="mt-4 rounded-full bg-gray-200 px-4 py-2 text-sm text-gray-500">
                Bientôt
              </button>
            ) : (
              <Link
                href={r.href}
                target="_blank"
                className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 text-center"
              >
                Générer
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
