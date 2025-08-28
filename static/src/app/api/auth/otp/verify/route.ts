import { NextRequest } from "next/server";
import { prisma } from "../../../../../lib/prisma";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { email, code } = await req.json();
    if (!email || !code) return new Response(JSON.stringify({ ok: false }), { status: 400 });

    const vt = await prisma.verificationToken.findFirst({
      where: { identifier: email, token: code },
    });
    if (!vt || vt.expires < new Date()) {
      return new Response(JSON.stringify({ ok: false, reason: "INVALID_OR_EXPIRED" }), { status: 200 });
    }

    // Optionnel: on supprime après usage
    await prisma.verificationToken.delete({
      where: { identifier_token: { identifier: email, token: code } },
    });

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 500 });
  }
}
