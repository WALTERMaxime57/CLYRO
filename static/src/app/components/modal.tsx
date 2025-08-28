"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function Modal({
  children,
  title,
  className = "",
}: {
  children: React.ReactNode;
  title?: string;
  className?: string;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);

  // ESC pour fermer
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") router.back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  // Click sur backdrop pour fermer
  function onBackdrop(e: React.MouseEvent) {
    if (e.target === e.currentTarget) router.back();
  }

  // Focus initial sur le 1er input
  useEffect(() => {
    const el = dialogRef.current?.querySelector("input,select,textarea,button") as
      | HTMLElement
      | null;
    el?.focus();
  }, []);

  return (
    <div
      onMouseDown={onBackdrop}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
      aria-modal="true"
      role="dialog"
    >
      <div
        ref={dialogRef}
        className={`w-full max-w-xl rounded-2xl bg-white shadow-xl ring-1 ring-black/5 ${className}`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-base font-semibold text-gray-900">
            {title ?? "Formulaire"}
          </h2>
          <button
            onClick={() => router.back()}
            aria-label="Fermer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
