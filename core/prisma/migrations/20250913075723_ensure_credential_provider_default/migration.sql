/*
  Warnings:

  - Made the column `provider` on table `Credential` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."Credential" ALTER COLUMN "provider" SET NOT NULL;
