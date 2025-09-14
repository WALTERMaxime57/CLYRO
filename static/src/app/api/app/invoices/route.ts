export const runtime = "nodejs";
import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const CORE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers }); // BetterAuth helper côté server
  if (!session?.user) return new Response("UNAUTHENTICATED", { status: 401 });

  const r = await fetch(`${CORE}/invoices`, {
    headers: { "x-user-id": session.user.id },
    cache: "no-store",
  });
  return new Response(await r.text(), { status: r.status, headers: { "Content-Type": r.headers.get("Content-Type") ?? "application/json" } });
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) return new Response("UNAUTHENTICATED", { status: 401 });

  const body = await req.text();
  const r = await fetch(`${CORE}/invoices`, {
    method: "POST",
    headers: { "x-user-id": session.user.id, "Content-Type": "application/json" },
    body,
  });
  return new Response(await r.text(), { status: r.status, headers: { "Content-Type": r.headers.get("Content-Type") ?? "application/json" } });
}