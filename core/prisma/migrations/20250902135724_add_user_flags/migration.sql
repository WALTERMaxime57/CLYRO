/*
  Warnings:

  - The values [FREE,PRO] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `source` on the `Expense` table. All the data in the column will be lost.
  - You are about to drop the column `dueAt` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `email` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `bookkeepingMethod` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `companyName` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `companySize` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `companyType` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `fiscalYearStart` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `industry` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `onboardingCompleted` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `vatRegime` on the `User` table. All the data in the column will be lost.
  - Made the column `userId` on table `Expense` required. This step will fail if there are existing NULL values in that column.
  - Made the column `userId` on table `Invoice` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."Role_new" AS ENUM ('USER', 'ADMIN');
ALTER TABLE "public"."User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "public"."User" ALTER COLUMN "role" TYPE "public"."Role_new" USING ("role"::text::"public"."Role_new");
ALTER TYPE "public"."Role" RENAME TO "Role_old";
ALTER TYPE "public"."Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "public"."User" ALTER COLUMN "role" SET DEFAULT 'USER';
COMMIT;

-- DropForeignKey
ALTER TABLE "public"."Account" DROP CONSTRAINT "Account_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Expense" DROP CONSTRAINT "Expense_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Invoice" DROP CONSTRAINT "Invoice_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Session" DROP CONSTRAINT "Session_userId_fkey";

-- AlterTable
ALTER TABLE "public"."Expense" DROP COLUMN "source",
ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable
ALTER TABLE "public"."Invoice" DROP COLUMN "dueAt",
DROP COLUMN "email",
ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "bookkeepingMethod",
DROP COLUMN "companyName",
DROP COLUMN "companySize",
DROP COLUMN "companyType",
DROP COLUMN "fiscalYearStart",
DROP COLUMN "industry",
DROP COLUMN "onboardingCompleted",
DROP COLUMN "phone",
DROP COLUMN "vatRegime",
ADD COLUMN     "company" TEXT,
ADD COLUMN     "passwordSet" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "profileCompleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "siret" TEXT,
ALTER COLUMN "role" SET DEFAULT 'USER';

-- DropEnum
DROP TYPE "public"."CompanyType";

-- DropEnum
DROP TYPE "public"."ExpenseSource";

-- DropEnum
DROP TYPE "public"."VatRegime";

-- AddForeignKey
ALTER TABLE "public"."Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Invoice" ADD CONSTRAINT "Invoice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Expense" ADD CONSTRAINT "Expense_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
