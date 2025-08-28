import { NextRequest } from "next/server";
import { prisma } from "../../../../../lib/prisma";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email || typeof email !== "string") {
      return new Response(JSON.stringify({ error: "Email invalide" }), { status: 400 });
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 chiffres
    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    // on stocke (identifier=email, token=code, expires)
    await prisma.verificationToken.upsert({
      where: { identifier_token: { identifier: email, token: code } },
      update: { expires },
      create: { identifier: email, token: code, expires },
    });

    // TODO: brancher un vrai envoi e-mail. Pour dev:
    console.log(`[OTP] ${email} => ${code} (expire à ${expires.toISOString()})`);

    return new Response(JSON.stringify({ sent: true }), { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "Erreur OTP" }), { status: 500 });
  }
}
