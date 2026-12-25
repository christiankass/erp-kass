-- Activation ou désactivation de la TVA par entreprise (activée par défaut)
ALTER TABLE "Company" ADD COLUMN "taxEnabled" BOOLEAN NOT NULL DEFAULT true;
