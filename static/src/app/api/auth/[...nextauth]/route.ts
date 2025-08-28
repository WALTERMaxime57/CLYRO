import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Apple from "next-auth/providers/apple";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "../../../lib/prisma"; // client prisma côté static, même DB

const handler = NextAuth({
  session: { strategy: "jwt" },
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    Google({ clientId: process.env.GOOGLE_ID!, clientSecret: process.env.GOOGLE_SECRET! }),
    Apple({
      clientId: process.env.APPLE_CLIENT_ID!,
      clientSecret: process.env.APPLE_CLIENT_SECRET!, // générée via clé privée
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.userId = (user as any).id; token.plan = (user as any).plan ?? "FREE"; }
      return token;
    },
    async session({ session, token }) {
      (session as any).userId = token.userId;
      (session as any).plan = token.plan ?? "FREE";
      return session;
    },
  },
});
export { handler as GET, handler as POST };
