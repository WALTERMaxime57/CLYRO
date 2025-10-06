"use client";

import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

type Series = { label: string; data: number[] };
type ChartBlockProps = {
  title: string;
  children: React.ReactNode;
};

export function ChartBlock({ title, children }: ChartBlockProps) {
  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

export function LineEncaissements({
  labels,
  income,
  expenses,
}: {
  labels: string[];
  income: Series;
  expenses: Series;
}) {
  const data = {
    labels,
    datasets: [
      {
        label: income.label,
        data: income.data,
        borderWidth: 2,
        fill: true,
      },
      {
        label: expenses.label,
        data: expenses.data,
        borderWidth: 2,
        fill: true,
      },
    ],
  };
  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: true } },
    scales: {
      y: { ticks: { callback: (v: number) => `${v.toLocaleString("fr-FR")} €` } },
    },
  };
  return (
    <div className="h-72">
      <Line data={data} options={options} />
    </div>
  );
}

export function DoughnutCategories({
  labels,
  values,
}: {
  labels: string[];
  values: number[];
}) {
  const data = {
    labels,
    datasets: [
      {
        label: "Dépenses",
        data: values,
      },
    ],
  };
  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "right" } },
  };
  return (
    <div className="h-64">
      <Doughnut data={data} options={options} />
    </div>
  );
}

export function BarTopClients({
  labels,
  values,
}: {
  labels: string[];
  values: number[];
}) {
  const data = {
    labels,
    datasets: [
      {
        label: "CA par client",
        data: values,
      },
    ],
  };
  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { ticks: { callback: (v: number) => `${v.toLocaleString("fr-FR")} €` } },
    },
  };
  return (
    <div className="h-64">
      <Bar data={data} options={options} />
    </div>
  );
}