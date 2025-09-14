-- DropIndex
DROP INDEX "public"."Credential_accountId_idx";

-- DropIndex
DROP INDEX "public"."Credential_userId_idx";

-- AlterTable
ALTER TABLE "public"."Credential" ALTER COLUMN "provider" DROP NOT NULL;
