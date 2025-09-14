"use client";

import { useState } from "react";
import LoginModal from "./LoginModal";

export default function SignEntry({ cta = "Se connecter" }: { cta?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-medium"
      >
        {cta}
      </button>
      <LoginModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}