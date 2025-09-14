-- This is an empty migration.
ALTER TABLE "public"."Credential"
  ALTER COLUMN "provider" DROP NOT NULL,
  ALTER COLUMN "provider" SET DEFAULT 'credential';