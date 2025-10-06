const CORE = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api").replace(/\/+$/, "");

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const r = await fetch(`${CORE}/invoices/${params.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: await req.text(),
  });
  return new Response(await r.text(), { status: r.status, headers: r.headers });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const r = await fetch(`${CORE}/invoices/${params.id}`, { method: "DELETE" });
  return new Response(await r.text(), { status: r.status, headers: r.headers });
}
