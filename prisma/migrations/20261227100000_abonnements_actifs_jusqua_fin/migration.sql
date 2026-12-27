-- Abonnements passés à « Terminé » dès la facturation de leur dernière période,
-- alors que leur date de fin n'est pas encore arrivée : ils redeviennent actifs.
UPDATE "Subscription"
SET "status" = 'ACTIVE', "nextBillingDate" = NULL
WHERE "status" = 'ENDED' AND "endDate" IS NOT NULL AND "endDate" > CURRENT_DATE;
