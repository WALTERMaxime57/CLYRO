"use client";

import { useState } from "react";
import SignupWizard from "./SignupWizard";

export default function SignupEntry() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-full bg-blue-600 text-white px-5 py-2 font-medium hover:bg-blue-700"
      >
        Créer un compte
      </button>
      <SignupWizard open={open} onClose={() => setOpen(false)} />
    </>
  );
}
