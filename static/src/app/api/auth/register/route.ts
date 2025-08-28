import { NextRequest } from "next/server";
import { prisma } from "../../../../lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const runtime = "nodejs";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(80),
  companyName: z.string().min(2).max(120),
  companyType: z.enum(["SOLE_TRADER","EURL","SASU","SARL","SAS","OTHER"]),
  industry: z.string().min(2).max(80),
  country: z.string().min(2).max(56).default("FR"),
  currency: z.string().min(3).max(3).default("EUR"),
  vatRegime: z.enum(["NONE","FRANCHISE","SIMPLIFIE","NORMAL"]).default("FRANCHISE"),
  fiscalYearStart: z.number().int().min(1).max(12).default(1),
  bookkeepingMethod: z.string().default("CAISSE"),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) {
      return new Response(JSON.stringify({ error: "Email déjà utilisé" }), { status: 409 });
    }

    const hash = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash: hash,
        plan: "FREE",
        companyName: data.companyName,
        companyType: data.companyType,
        industry: data.industry,
        country: data.country,
        currency: data.currency,
        vatRegime: data.vatRegime,
        fiscalYearStart: data.fiscalYearStart,
        bookkeepingMethod: data.bookkeepingMethod,
        phone: data.phone ?? null,
        onboardingCompleted: false,
      },
      select: { id: true, email: true, name: true },
    });

    return new Response(JSON.stringify({ ok: true, user }), { status: 201 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message ?? "Invalid payload" }), { status: 400 });
  }
}
