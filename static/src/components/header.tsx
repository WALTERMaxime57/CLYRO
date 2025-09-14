'use client';

import Link from "next/link";
import AuthButton from "./auth/AuthButton";
import ActionMenu from "./actionsmenu";

export default function Header() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.svg" alt="Clyro" className="h-6 w-6" />
          <span className="font-semibold">Clyro</span>
        </Link>

        <nav className="flex items-center gap-4">
          <ActionMenu/>
          <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
            Dashboard
          </Link>
          <AuthButton />
        </nav>
      </div>
    </header>
  );
}