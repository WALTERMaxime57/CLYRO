import { betterAuth } from "better-auth";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const auth = betterAuth({
  baseURL: APP_URL,
  emailAndPassword: { enabled: true, minPasswordLength: 8 },

  // ✅ Autorise les origines utilisées en dev/prod
  trustedOrigins: [
    APP_URL,                 // lit ton env (ex: http://localhost:3000)
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://app.clyro.fr",  // garde ta prod si tu l’utilises déjà
  ],
});