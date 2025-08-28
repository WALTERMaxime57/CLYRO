// Pas d'import Prisma ici ! (Option A)
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,        // mets tes env .env.local
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" }, // pas d'adapter -> JWT
  pages: {
    signIn: "/", // optionnel: ta page d’accueil/connexion
  },
};
