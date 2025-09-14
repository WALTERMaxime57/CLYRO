export const runtime = "nodejs";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const CORE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  const body = await req.text();
  const r = await fetch(`${CORE}/user/password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": session.user.id,
    },
    body,
  });

  return new NextResponse(await r.text(), {
    status: r.status,
    headers: { "Content-Type": r.headers.get("Content-Type") ?? "application/json" },
  });
}