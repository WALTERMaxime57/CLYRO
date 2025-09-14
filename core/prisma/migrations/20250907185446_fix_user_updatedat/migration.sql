-- === InvoiceStatus: ajoute 'CANCELED' de façon idempotente ===
DO $$
BEGIN
  ALTER TYPE "public"."InvoiceStatus" ADD VALUE 'CANCELED';
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- === Account.updatedAt : assurer la bonne colonne et sa valeur ===
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'Account' AND column_name = 'updatedAt'
  ) THEN
    ALTER TABLE "public"."Account" ADD COLUMN "updatedAt" TIMESTAMP(3);
  END IF;
END $$;

UPDATE "public"."Account" SET "updatedAt" = NOW() WHERE "updatedAt" IS NULL;
ALTER TABLE "public"."Account" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "public"."Account" ALTER COLUMN "updatedAt" SET NOT NULL;

-- Supprime la mauvaise colonne si elle existe (typo)
ALTER TABLE "public"."Account" DROP COLUMN IF EXISTS "updateAt";

-- === Expense.createdAt / updatedAt ===
ALTER TABLE "public"."Expense"
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

UPDATE "public"."Expense" SET "createdAt" = NOW() WHERE "createdAt" IS NULL;
UPDATE "public"."Expense" SET "updatedAt" = NOW() WHERE "updatedAt" IS NULL;

ALTER TABLE "public"."Expense"
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updatedAt" SET NOT NULL;

-- Nettoyage de l'ancienne typo si présente
ALTER TABLE "public"."Expense" DROP COLUMN IF EXISTS "updateAt";

-- === Invoice.createdAt / updatedAt / dueAt / pdfUrl ===
ALTER TABLE "public"."Invoice"
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "dueAt"     TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "pdfUrl"    TEXT;

UPDATE "public"."Invoice" SET "createdAt" = NOW() WHERE "createdAt" IS NULL;
UPDATE "public"."Invoice" SET "updatedAt" = NOW() WHERE "updatedAt" IS NULL;

ALTER TABLE "public"."Invoice"
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updatedAt" SET NOT NULL;

-- Nettoyage de l'ancienne typo si présente
ALTER TABLE "public"."Invoice" DROP COLUMN IF EXISTS "updateAt";

-- === User: retirer anciens champs, ajouter emailVerified & updatedAt, forcer country/currency ===
-- (les DROP sont idempotents si la colonne n'existe plus)
ALTER TABLE "public"."User" DROP COLUMN IF EXISTS "passwordHash";
ALTER TABLE "public"."User" DROP COLUMN IF EXISTS "passwordSet";

ALTER TABLE "public"."User"
  ADD COLUMN IF NOT EXISTS "emailVerified" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt"     TIMESTAMP(3);

UPDATE "public"."User" SET "updatedAt" = NOW() WHERE "updatedAt" IS NULL;

ALTER TABLE "public"."User"
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updatedAt" SET NOT NULL;

-- Si tu rends country/currency NOT NULL, backfill d'abord
UPDATE "public"."User" SET "country" = 'FR'  WHERE "country" IS NULL;
UPDATE "public"."User" SET "currency" = 'EUR' WHERE "currency" IS NULL;

ALTER TABLE "public"."User"
  ALTER COLUMN "country" SET DEFAULT 'FR',
  ALTER COLUMN "currency" SET DEFAULT 'EUR',
  ALTER COLUMN "role" SET DEFAULT 'USER',
  ALTER COLUMN "plan" SET DEFAULT 'FREE',
  ALTER COLUMN "profileCompleted" SET DEFAULT false;

-- === Index idempotents ===
CREATE INDEX IF NOT EXISTS "Expense_userId_date_idx" ON "public"."Expense"("userId","date");
CREATE INDEX IF NOT EXISTS "Invoice_userId_idx"      ON "public"."Invoice"("userId");