-- Fix default for Credential.provider (credentials flow)
ALTER TABLE "public"."Credential"
  ALTER COLUMN "provider" SET DEFAULT 'credential';

-- (optionnel mais sain) s’assurer que NOT NULL est respecté
ALTER TABLE "public"."Credential"
  ALTER COLUMN "provider" SET NOT NULL;