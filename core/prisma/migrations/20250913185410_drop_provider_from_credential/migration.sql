/*
  Warnings:

  - You are about to drop the column `provider` on the `Credential` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[providerId,accountId]` on the table `Credential` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."Credential_provider_providerId_accountId_key";

-- AlterTable
ALTER TABLE "public"."Credential" DROP COLUMN "provider";

-- CreateIndex
CREATE UNIQUE INDEX "Credential_providerId_accountId_key" ON "public"."Credential"("providerId", "accountId");
