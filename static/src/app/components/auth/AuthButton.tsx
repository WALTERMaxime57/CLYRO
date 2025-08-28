"use client";

import { useState } from "react";
import SignupWizard from "../auth/SignupWizard";
import LoginModal from "../auth/LoginModal";

export default function AuthButtons() {
  const [openSignup, setOpenSignup] = useState(false);
  const [openLogin, setOpenLogin] = useState(false);

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setOpenSignup(true)}
          className="rounded-full bg-blue-600 text-white px-5 py-3 font-medium hover:bg-blue-700"
        >
          Créer un compte
        </button>
        <button
          onClick={() => setOpenLogin(true)}
          className="rounded-full border border-gray-300 px-5 py-3 font-medium hover:bg-gray-50"
        >
          Se connecter
        </button>
      </div>

      <SignupWizard open={openSignup} onClose={() => setOpenSignup(false)} />
      <LoginModal open={openLogin} onClose={() => setOpenLogin(false)} />
    </>
  );
}
