"use client";
import { useState } from "react";

export default function DevPostInvoice() {
  const [out, setOut] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  async function post() {
    setErr(null); setOut(null);
    const payload = {
      number: `F-DEV-${Math.floor(Math.random()*100000)}`,
      client: "DEV ACME",
      amountHT: 123.45,
      tvaRate: 20,
      issuedAt: new Date().toISOString().slice(0,10),
      status: "PENDING",
    };
    try {
      const r = await fetch("/api/core/invoices", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const text = await r.text();
      let json: any = null;
      try { json = JSON.parse(text); } catch {}
      setOut({ status: r.status, ok: r.ok, json, raw: text });
    } catch (e: any) {
      setErr(e?.message ?? "Erreur inconnue");
    }
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold">DEV · POST /invoices</h1>
      <button onClick={post} className="rounded bg-blue-600 px-4 py-2 text-white">Créer facture (test)</button>

      {err && <div className="text-rose-600">{err}</div>}
      <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto">{JSON.stringify(out, null, 2)}</pre>
      <p className="text-sm text-gray-600">Vérifie aussi <code>/api/core/debug/whoami</code> dans un autre onglet.</p>
    </div>
  );
}