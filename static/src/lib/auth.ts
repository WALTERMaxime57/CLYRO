import type { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

const providers: NextAuthOptions["providers"] = [];

// Credentials (email + mot de passe)
providers.push(
  Credentials({
    name: "Email & mot de passe",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Mot de passe", type: "password" },
    },
    async authorize(creds) {
      const email = typeof creds?.email === "string" ? creds.email.trim() : "";
      const password = typeof creds?.password === "string" ? creds.password : "";
      if (!email || !password) return null;

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user?.passwordHash) return null;

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return null;

      return { id: user.id, email: user.email, name: user.name ?? null };
    },
  })
);

// Google (ajouté uniquement si env OK)
if (process.env.GOOGLE_ID && process.env.GOOGLE_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      // id lors du 1er login
      if (user) token.userId = (user as any).id ?? token.sub;

      // sync role/plan à chaque requête
      if (token.userId) {
        const u = await prisma.user.findUnique({
          where: { id: String(token.userId) },
          select: { role: true, plan: true, name: true, email: true },
        });
        if (u) {
          token.role = u.role;
          token.plan = u.plan;
          token.name = u.name ?? token.name;
          token.email = u.email ?? token.email;
        }
      }
      return token as any;
    },
    async session({ session, token }) {
      (session as any).userId = token.userId;
      (session as any).role = token.role ?? "USER";
      (session as any).plan = token.plan ?? "FREE";
      return session;
    },
  },
  pages: {
    // tu peux définir signIn: "/signin" si tu as une page dédiée
  },
  secret: process.env.NEXTAUTH_SECRET,
};