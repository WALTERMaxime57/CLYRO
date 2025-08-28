"use client";
import { useEffect } from "react";

export default function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  useEffect(() => {
    function onEsc(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    if (open) document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-x-0 top-10 mx-auto w-[min(600px,92vw)]">
        <div className={`rounded-2xl border bg-white shadow-xl ${className ?? ""}`}>
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h3 className="modal-title">{title}</h3>
            <button onClick={onClose} className="text-gray-500 hover:text--700">✕</button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}