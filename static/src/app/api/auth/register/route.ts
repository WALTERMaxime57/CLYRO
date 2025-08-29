import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();
    if (!email || !password) {
      return new Response(JSON.stringify({ error: "MISSING_FIELDS" }), { status: 400 });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return new Response(JSON.stringify({ error: "EMAIL_TAKEN" }), { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, name: name ?? null, passwordHash },
      select: { id: true, email: true, name: true, plan: true, role: true },
    });

    return new Response(JSON.stringify({ ok: true, user }), { status: 201 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: "INTERNAL_ERROR", message: e?.message }), { status: 500 });
  }
}
