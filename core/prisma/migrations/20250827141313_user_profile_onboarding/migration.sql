-- CreateEnum
CREATE TYPE "public"."CompanyType" AS ENUM ('SOLE_TRADER', 'EURL', 'SASU', 'SARL', 'SAS', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."VatRegime" AS ENUM ('NONE', 'FRANCHISE', 'SIMPLIFIE', 'NORMAL');

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "bookkeepingMethod" TEXT,
ADD COLUMN     "companyName" TEXT,
ADD COLUMN     "companySize" TEXT,
ADD COLUMN     "companyType" "public"."CompanyType",
ADD COLUMN     "country" TEXT DEFAULT 'FR',
ADD COLUMN     "currency" TEXT DEFAULT 'EUR',
ADD COLUMN     "fiscalYearStart" INTEGER,
ADD COLUMN     "industry" TEXT,
ADD COLUMN     "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "passwordHash" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "vatRegime" "public"."VatRegime";
