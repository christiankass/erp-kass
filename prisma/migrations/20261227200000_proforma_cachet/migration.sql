-- Coordonnées imprimées sur les documents et présentation de la facture proforma
ALTER TABLE "Company" ADD COLUMN "phone" TEXT;
ALTER TABLE "Company" ADD COLUMN "email" TEXT;
ALTER TABLE "Company" ADD COLUMN "website" TEXT;
ALTER TABLE "Company" ADD COLUMN "bankAccountName" TEXT;
ALTER TABLE "Company" ADD COLUMN "proformaTemplate" TEXT NOT NULL DEFAULT 'CLASSIC';

-- Cachet de chaque entreprise (apposé sur ses factures proforma)
CREATE TABLE "CompanyStamp" (
    "companyId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "mimeType" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyStamp_pkey" PRIMARY KEY ("companyId")
);

ALTER TABLE "CompanyStamp" ADD CONSTRAINT "CompanyStamp_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
