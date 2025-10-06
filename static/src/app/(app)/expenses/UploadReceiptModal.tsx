"use client";
import { useState } from "react";
import Modal from "@/components/modal";

export default function UploadReceiptModal({
  open,
  onClose,
  expenseId,
  onUploaded,
  apiBase = "/api/core",
}: {
  open: boolean;
  onClose: () => void;
  expenseId: string;
  onUploaded?: () => void;
  apiBase?: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setErr(null);
    try {
      const form = new FormData();
      form.set("receipt", file);
      const r = await fetch(`${apiBase}/expenses/${expenseId}/receipt`, {
        method: "POST",
        body: form,
        credentials: "include",
      });
      if (!r.ok) throw new Error(await r.text());
      onUploaded?.();
      onClose();
    } catch (e: any) {
      setErr(e?.message ?? "Upload impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un justificatif">
      <form onSubmit={submit} className="space-y-3">
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {err && <div className="text-sm text-rose-600">{err}</div>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-3 py-2 text-sm">Annuler</button>
          <button type="submit" className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-60" disabled={loading || !file}>
            {loading ? "Upload…" : "Uploader"}
          </button>
        </div>
      </form>
    </Modal>
  );
}