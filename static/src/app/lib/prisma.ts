// static/src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

declare global {
  // Trick pour éviter plusieurs instances en dev (Next hot reload)
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    log: ["query", "info", "warn", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
