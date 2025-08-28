import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const runtime = "nodejs";

const CORE = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api").replace(/\/+$/, "");

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response(JSON.stringify({ error: "UNAUTHENTICATED" }), { status: 401 });

  const body = await req.json();
  const payload = { ...body, userId: (session as any).userId };

  const r = await fetch(`${CORE}/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return new Response(await r.text(), { status: r.status, headers: r.headers });
}