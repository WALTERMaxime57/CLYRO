// src/components/dashboard/ChartsPro.tsx
"use client";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, BarChart, Bar, Legend, PieChart, Pie, Cell,
} from "recharts";
import ChartCard from "./ChartCard";

const currency = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

export function RevenueVsExpense({ data }: { data: { date: string; invoices: number; expenses: number; }[] }) {
  return (
    <ChartCard title="Revenus vs Dépenses" subtitle="Derniers 90 jours">
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: any) => currency(Number(v))} />
            <Legend />
            <Line type="monotone" dataKey="invoices" stroke="#2563eb" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export function DailyCashflow({ data }: { data: { date: string; cashflow: number; }[] }) {
  return (
    <ChartCard title="Cashflow quotidien" subtitle="Somme journalière">
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: any) => currency(Number(v))} />
            <Bar dataKey="cashflow" fill="#10b981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

const COLORS = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"];

export function ExpenseByCategory({ data }: { data: { name: string; value: number; }[] }) {
  return (
    <ChartCard title="Dépenses par catégorie" subtitle="Répartition">
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v: any) => currency(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}