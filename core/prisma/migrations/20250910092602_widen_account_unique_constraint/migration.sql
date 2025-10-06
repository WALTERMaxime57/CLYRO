/*
  Warnings:

  - A unique constraint covering the columns `[provider,providerId,userId]` on the table `Account` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."Account_provider_providerId_key";

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerId_userId_key" ON "public"."Account"("provider", "providerId", "userId");
