import { prisma } from "./prisma"; // ⬅️ réutiliser
import { prismaAdapter } from "better-auth/adapters/prisma";
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  baseURL: process.env.FRONT_URL ?? "http://localhost:3000",
  basePath: "/auth",
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  trustedOrigins: ["http://localhost:3000", "http://127.0.0.1:3000"],
  secret: process.env.BETTER_AUTH_SECRET ?? "dev-secret-change-me",
});
