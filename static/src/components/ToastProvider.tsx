"use client";

import { Toaster, toast } from "sonner";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        style: { borderRadius: 12 },
      }}
    />
  );
}

// Re-export pratique pour utiliser: import ToastProvider, { toast } from ...
export { toast };