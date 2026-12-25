-- Chaque abonnement garde le nom, la périodicité et le service de sa formule :
-- une formule peut alors être modifiée ou supprimée sans toucher aux abonnements existants.
ALTER TABLE "Subscription" ADD COLUMN "planName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Subscription" ADD COLUMN "interval" TEXT NOT NULL DEFAULT 'MONTHLY';
ALTER TABLE "Subscription" ADD COLUMN "productId" TEXT;

UPDATE "Subscription" s
SET "planName" = p."name", "interval" = p."interval", "productId" = p."productId"
FROM "SubscriptionPlan" p
WHERE s."planId" = p."id";

ALTER TABLE "Subscription" ALTER COLUMN "planId" DROP NOT NULL;
ALTER TABLE "Subscription" DROP CONSTRAINT "Subscription_planId_fkey";
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
