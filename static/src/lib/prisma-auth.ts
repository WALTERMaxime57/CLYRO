// static/src/lib/prisma-auth.ts
import { PrismaClient } from "@prisma/client";
const g = globalThis as any;

export const prismaAuth: PrismaClient =
  g.prismaAuth ?? new PrismaClient({ log: ["warn", "error"] });

if (process.env.NODE_ENV !== "production") g.prismaAuth = prismaAuth;