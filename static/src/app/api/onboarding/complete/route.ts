import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function POST(_req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  const userId = (session as any).userId as string;
  await prisma.user.update({
    where: { id: userId },
    data: { onboardingCompleted: true },
  });
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
}