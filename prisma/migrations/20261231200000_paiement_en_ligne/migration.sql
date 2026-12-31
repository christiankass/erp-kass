-- Paiement en ligne (mobile money via pawaPay) : compte pawaPay par entreprise, liens de paiement et tentatives.
-- Tables nouvelles uniquement, aucune donnée existante modifiée.
-- CreateTable
CREATE TABLE "PaymentGatewayConfig" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'PAWAPAY',
    "environment" TEXT NOT NULL DEFAULT 'SANDBOX',
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "tokenEncrypted" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentGatewayConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayLink" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "invoiceId" TEXT,
    "subscriptionId" TEXT,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OnlinePayment" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "linkId" TEXT NOT NULL,
    "invoiceId" TEXT,
    "subscriptionId" TEXT,
    "periods" INTEGER,
    "expectedCycles" INTEGER,
    "provider" TEXT NOT NULL DEFAULT 'PAWAPAY',
    "environment" TEXT NOT NULL DEFAULT 'PRODUCTION',
    "operator" TEXT,
    "phone" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "amountDue" DOUBLE PRECISION,
    "currency" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reference" TEXT,
    "orderNumber" TEXT,
    "providerReference" TEXT,
    "channel" TEXT,
    "message" TEXT,
    "invoicePaymentId" TEXT,
    "confirmedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OnlinePayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PaymentGatewayConfig_companyId_key" ON "PaymentGatewayConfig"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "PayLink_invoiceId_key" ON "PayLink"("invoiceId");

-- CreateIndex
CREATE UNIQUE INDEX "PayLink_subscriptionId_key" ON "PayLink"("subscriptionId");

-- CreateIndex
CREATE UNIQUE INDEX "PayLink_token_key" ON "PayLink"("token");

-- CreateIndex
CREATE UNIQUE INDEX "OnlinePayment_orderNumber_key" ON "OnlinePayment"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "OnlinePayment_invoicePaymentId_key" ON "OnlinePayment"("invoicePaymentId");

-- CreateIndex
CREATE INDEX "OnlinePayment_companyId_createdAt_idx" ON "OnlinePayment"("companyId", "createdAt");

-- CreateIndex
CREATE INDEX "OnlinePayment_linkId_createdAt_idx" ON "OnlinePayment"("linkId", "createdAt");

-- AddForeignKey
ALTER TABLE "OnlinePayment" ADD CONSTRAINT "OnlinePayment_linkId_fkey" FOREIGN KEY ("linkId") REFERENCES "PayLink"("id") ON DELETE CASCADE ON UPDATE CASCADE;
