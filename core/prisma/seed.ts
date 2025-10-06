// core/prisma/seed.ts
import "dotenv/config"
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Utilisateur d'admin de démo (sans credentials semés)
  const adminEmail = "admin@clyro.dev";

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      // dans ton schéma, emailVerified est un boolean
      emailVerified: true,
      name: "Admin",
      profileCompleted: true,
      currency: "EUR",
      country: "FR",
    },
    create: {
      email: adminEmail,
      name: "Admin",
      emailVerified: true, // ⚠️ boolean, pas Date
      profileCompleted: true,
      currency: "EUR",
      country: "FR",
      // si tu as `plan`, `role`, etc. avec des defaults, on peut laisser Prisma remplir
    },
  });

  console.log("✅ Seed OK -> admin@clyro.dev (sans mot de passe)");
  console.log("ℹ️  Crée un compte via l’UI pour générer les credentials BetterAuth.");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });