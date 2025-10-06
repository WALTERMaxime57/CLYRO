"use client";

export default function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    DRAFT:   "bg-gray-100 text-gray-700 ring-1 ring-gray-200",
    PENDING: "bg-amber-100 text-amber-800 ring-1 ring-amber-200",
    PAID:    "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200",
    OVERDUE: "bg-rose-100 text-rose-800 ring-1 ring-rose-200",
    CANCELED:"bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  };
  const cls = map[status] ?? "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{status}</span>;
}