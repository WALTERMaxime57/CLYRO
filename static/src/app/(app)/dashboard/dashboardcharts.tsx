"use client";

import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
  BarChart, Bar,
} from "recharts";

type Invoice = { id: string; amountTTC: number; issuedAt?: string };
type Expense = { id: string; amount: number; date?: string };

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function labelMonth(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });
}

export default function DashboardCharts({
  invoices, expenses,
}: { invoices: Invoice[]; expenses: Expense[] }) {
  const invoicesByMonth = new Map<string, number>();
  const expensesByMonth = new Map<string, number>();

  invoices.forEach((i) => {
    const d = i.issuedAt ? new Date(i.issuedAt) : new Date();
    const k = monthKey(d);
    invoicesByMonth.set(k, (invoicesByMonth.get(k) ?? 0) + Number(i.amountTTC || 0));
  });
  expenses.forEach((e) => {
    const d = e.date ? new Date(e.date) : new Date();
    const k = monthKey(d);
    expensesByMonth.set(k, (expensesByMonth.get(k) ?? 0) + Number(e.amount || 0));
  });

  const keys = Array.from(new Set([...invoicesByMonth.keys(), ...expensesByMonth.keys()])).sort();
  const last6 = keys.slice(-6);
  const chartData = last6.map((k) => ({
    month: labelMonth(k),
    ca: Math.round((invoicesByMonth.get(k) ?? 0) * 100) / 100,
    dep: Math.round((expensesByMonth.get(k) ?? 0) * 100) / 100,
  }));

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border rounded-2xl p-6 shadow-sm">
        <h3 className="text-sm font-medium text-gray-900">CA vs Dépenses</h3>
        <div className="h-64 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="ca" name="CA (TTC)" stroke="#2563eb" strokeWidth={2} />
              <Line type="monotone" dataKey="dep" name="Dépenses" stroke="#dc2626" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white border rounded-2xl p-6 shadow-sm">
        <h3 className="text-sm font-medium text-gray-900">Marge mensuelle</h3>
        <div className="h-64 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey={(d: any) => Number(d.ca) - Number(d.dep)} name="Marge" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
