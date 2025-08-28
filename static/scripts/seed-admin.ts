import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@clyro.dev";
  const password = process.env.ADMIN_PASSWORD || "Admin1234!";
  const hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      role: "ADMIN",
      plan: "PRO",
      onboardingCompleted: true,
      passwordHash: hash,
      name: "Admin Clyro",
      companyName: "Clyro",
    },
    create: {
      email,
      name: "Admin Clyro",
      passwordHash: hash,
      role: "ADMIN",
      plan: "PRO",
      onboardingCompleted: true,
      companyName: "Clyro",
      companyType: "SAS",
      country: "FR",
      currency: "EUR",
      vatRegime: "FRANCHISE",
      fiscalYearStart: 1,
      bookkeepingMethod: "CAISSE",
    },
  });

  console.log("Admin prêt :", user.email);
}

main().finally(() => prisma.$disconnect());
