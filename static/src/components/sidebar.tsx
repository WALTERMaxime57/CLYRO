"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/invoices",  label: "Factures",  icon: "🧾" },
  { href: "/expenses",  label: "Dépenses",  icon: "💳" },
  { href: "/reports",   label: "Rapports",  icon: "📄" },
  { href: "/settings",  label: "Paramètres",icon: "⚙️" },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="px-4 py-4 border-b">
        <div className="text-sm font-semibold">Menu</div>
      </div>

      <nav className="flex-1 p-2">
        {nav.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={[
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                active
                  ? "bg-blue-50 text-blue-700 border border-blue-100"
                  : "hover:bg-gray-50 text-gray-700",
              ].join(" ")}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t">
        <div className="rounded-xl bg-gradient-to-br from-blue-50 to-white p-3 border">
          <div className="text-xs text-gray-600">Plan</div>
          <div className="text-sm font-semibold">Free</div>
          <Link
            href="/pricing"
            onClick={onNavigate}
            className="mt-2 inline-block w-full text-center rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white shadow hover:bg-blue-700"
          >
            Passer en Pro
          </Link>
        </div>
      </div>
    </div>
  );
}