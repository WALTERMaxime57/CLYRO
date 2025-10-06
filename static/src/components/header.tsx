"use client";
import * as React from "react";
import NotifyBell from "./NotifyBell";
type HeaderProps = {
  userName?: string;
  onMenuClick?: () => void;
};

export default function Header({ userName, onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 h-14 flex items-center gap-3">
        {/* Burger mobile */}
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-white text-gray-700 shadow-sm hover:bg-gray-50"
          aria-label="Ouvrir le menu"
        >
          ☰
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white text-sm font-bold">
            C
          </span>
          <span className="hidden sm:inline text-sm font-semibold text-gray-800">Clyro</span>
        </div>

        {/* Search placeholder */}
        <div className="hidden md:flex flex-1">
          <div className="relative w-full max-w-sm">
            <input
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:ring-4 focus:ring-blue-200 focus:border-blue-500 pl-8"
              placeholder="Rechercher…"
            />
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400">⌘K</span>
          </div>
        </div>

        {/* User */}
        <div className="ml-auto flex items-center gap-2">
          <NotifyBell/>
          <div className="hidden sm:flex items-center gap-2 rounded-lg border bg-white px-2 py-1 text-sm text-gray-700 shadow-sm">
            <span className="inline-block h-6 w-6 rounded-full bg-gray-200" />
            <span className="max-w-[140px] truncate">{userName ?? "Utilisateur"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}