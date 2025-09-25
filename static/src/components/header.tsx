// static/src/components/header.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthButton from "./auth/AuthButton";
import NotificationsMenu from "./notification";

export default function Header() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(href + "/");

  const linkCls = (href: string) =>
    `rounded-lg px-3 py-2 text-sm ${isActive(href) ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`;

  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold">
            Clyro
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            <Link className={linkCls("/dashboard")} href="/dashboard">Dashboard</Link>
            <Link className={linkCls("/invoices")} href="/invoices">Factures</Link>
            <Link className={linkCls("/expenses")} href="/expenses">Dépenses</Link>
            <Link className={linkCls("/pricing")} href="/pricing">Tarifs</Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <NotificationsMenu/>
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
