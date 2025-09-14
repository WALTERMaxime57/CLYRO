// core/src/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const auth = betterAuth({
  baseURL: process.env.FRONT_URL ?? "http://localhost:3000", // FRONT !
  basePath: "/auth",                                        // très important
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  trustedOrigins: [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ],
  secret: process.env.BETTER_AUTH_SECRET ?? "dev-secret-change-me",
});

console.log("[auth] BetterAuth configuré", {
  baseURL: process.env.FRONT_URL ?? "http://localhost:3000",
  trustedOrigins: process.env.FRONT_URL ?? "http://localhost:3000",
});