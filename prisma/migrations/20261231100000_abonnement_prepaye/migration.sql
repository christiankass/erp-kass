-- Mode de facturation des abonnements : « POSTPAID » (facture d'abord, comportement historique)
-- ou « PREPAID » (payé d'avance : le réabonnement est payé, la facture sert de justificatif).
-- Les abonnements existants restent en POSTPAID.
ALTER TABLE "Subscription" ADD COLUMN "billingMode" TEXT NOT NULL DEFAULT 'POSTPAID';
