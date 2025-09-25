// static/src/app/(app)/expenses/UploadReceiptModal.tsx
"use client";

import { useState } from "react";

export default function UploadReceiptModal({
  open,
  onClose,
  expenseId,
  apiBase = "/api/core",
  onUploaded,
}: {
  open: boolean;
  onClose: () => void;
  expenseId: string;
  apiBase?: string;
  onUploaded?: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    if (!file) {
      setErr("Veuillez sélectionner un fichier.");
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append("receipt", file); // ✅ aligné avec Core (multer.single("receipt"))

      const res = await fetch(`${apiBase}/expenses/${expenseId}/receipt`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(t || `Upload failed (${res.status})`);
      }
      onUploaded?.();
      onClose();
    } catch (e: any) {
      setErr(e?.message || "Erreur lors de l’upload.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un justificatif">
      <div className="space-y-3">
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {err && <div className="text-sm text-red-600">{err}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button className="rounded-lg border px-3 py-2" onClick={onClose} disabled={saving}>
            Annuler
          </button>
          <button
            className="rounded-lg bg-blue-600 text-white px-4 py-2 disabled:opacity-60"
            onClick={submit}
            disabled={saving || !file}
          >
            {saving ? "Envoi..." : "Envoyer"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Modal simple utilitaire (voir remarque dans editexpenses.tsx) */
function Modal({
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
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40">
      <div className={`w-full max-w-lg rounded-xl bg-white p-4 ${className || ""}`}>
        <div className="flex items-center justify-between border-b pb-3">
          <div className="font-semibold">{title ?? "Modal"}</div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        <div className="pt-3">{children}</div>
      </div>
    </div>
  );
}
