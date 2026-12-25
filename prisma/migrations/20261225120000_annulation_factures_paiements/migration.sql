-- Annulation des factures et des encaissements : date et motif gardés pour la trace
ALTER TABLE "Invoice" ADD COLUMN "cancelledAt" TIMESTAMP(3);
ALTER TABLE "Invoice" ADD COLUMN "cancelReason" TEXT;
ALTER TABLE "InvoicePayment" ADD COLUMN "cancelledAt" TIMESTAMP(3);
ALTER TABLE "InvoicePayment" ADD COLUMN "cancelReason" TEXT;
