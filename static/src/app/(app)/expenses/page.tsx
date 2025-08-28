import ExpensesBoard from "../expenses/ExpensesBoard";

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: number;
  tvaRate?: number | null;
  date?: string;
  receiptUrl?: string | null;
};

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}

async function getExpenses(): Promise<Expense[]> {
  const res = await fetch(`${apiBase()}/expenses`, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text().catch(() => "Fetch /expenses failed"));
  return res.json();
}

export default async function ExpensesPage() {
  const expenses = await getExpenses();
  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dépenses</h1>
          <p className="mt-1 text-sm text-gray-600">Suivi journalier, filtres et exports.</p>
        </div>
        <a
          href="/expenses/new"
          className="inline-flex items-center rounded-full bg-blue-600 text-white px-5 py-2 text-sm font-medium shadow-sm hover:bg-blue-700 transition"
        >
          + Nouvelle dépense
        </a>
      </header>

      <ExpensesBoard initialExpenses={expenses} apiBase={apiBase()} />
    </div>
  );
}
