import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient({
  log: ["warn", "error"],
});

// ⚠️ Pas de $use ici. On monkey-patch UNIQUEMENT credential.create
const origCreate = (prisma as any).credential?.create?.bind((prisma as any).credential);

if (origCreate) {
  (prisma as any).credential.create = (args: any) => {
    const data = args?.data ?? {};
    if (data.provider === undefined || data.provider === null || typeof data.provider !== "string") {
      data.provider = "credential"; // valeur sûre
      args = { ...args, data };
    }
    return origCreate(args);
  };
}