"use client";
import { useState } from "react";
import Modal from "../../../components/modal";

export default function UploadReceiptModal({
  expenseId, apiBase, onDone,
}: { expenseId: string; apiBase: string; onDone: ()=>void }) {
  const [file, setFile] = useState<File| null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string|null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true); setErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${apiBase}/expenses/${expenseId}/receipt`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(await res.text());
      onDone();
    } catch (e:any) {
      setErr(e?.message || "Erreur upload");
    } finally { setLoading(false); }
  }

  return (
    <Modal>
      <h2 className="text-lg font-semibold mb-3">Ajouter un justificatif</h2>
      {err && <p className="text-sm text-rose-600 mb-2">{err}</p>}
      <form onSubmit={submit} className="space-y-3">
        <input type="file" accept="image/*,.pdf" onChange={e=>setFile(e.target.files?.[0] ?? null)}
               className="block w-full text-sm" required />
        <button disabled={loading || !file} className="btn-primary w-full justify-center disabled:opacity-50">
          {loading ? "Envoi..." : "Uploader"}
        </button>
      </form>
    </Modal>
  );
}
