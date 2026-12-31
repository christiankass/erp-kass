import type { Metadata } from "next"
import { Lock } from "lucide-react"
import { Alert } from "@/components/ui"
import { MobileMoneyPayForm } from "@/components/payments/MobileMoneyPayForm"
import { getPublicPayView, refreshLinkPayments } from "@/lib/payments/online"
import { formatMoney } from "@/lib/invoicing"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Paiement en ligne",
  // Lien personnel : jamais dans les moteurs de recherche
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  await refreshLinkPayments(token)
  const view = await getPublicPayView(token)

  return (
    <main className="flex min-h-dvh items-start justify-center bg-canvas px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:items-center">
      <div className="w-full max-w-md">
        <div className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-8">
          {view.state === "INVALID" ? (
            <>
              <h1 className="text-xl font-semibold text-ink">Lien de paiement introuvable</h1>
              <p className="mt-2 text-sm text-muted">Ce lien n&apos;existe pas ou n&apos;est plus valable. Demandez un nouveau lien à l&apos;entreprise qui vous l&apos;a envoyé.</p>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-muted">Paiement à</p>
              <h1 className="text-2xl font-semibold tracking-tight wrap-break-word text-ink">{view.companyName}</h1>
              <dl className="mt-5 divide-y divide-line rounded-control border border-line bg-subtle/60 text-sm">
                {view.customerName && (
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                    <dt className="text-muted">Client</dt>
                    <dd className="min-w-0 font-medium wrap-break-word text-ink">{view.customerName}</dd>
                  </div>
                )}
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                  <dt className="text-muted">Objet</dt>
                  <dd className="min-w-0 text-right font-medium wrap-break-word text-ink">{view.description}</dd>
                </div>
                {view.kind === "SUBSCRIPTION" ? (
                  <>
                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                      <dt className="text-muted">Payé jusqu&apos;au</dt>
                      <dd className="font-medium text-ink">{view.paidThrough || "Aucune période payée"}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                      <dt className="text-muted">Prochain réabonnement</dt>
                      <dd className="font-semibold text-ink">{view.nextRenewal || "—"}</dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                      <dt className="text-muted">Prix par {view.intervalLabel}</dt>
                      <dd className="text-xl font-semibold text-ink tabular-nums">{formatMoney(view.amount, view.currency)}</dd>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                    <dt className="text-muted">{view.state === "PAID" ? "Montant réglé" : "Montant à payer"}</dt>
                    <dd className="text-xl font-semibold text-ink tabular-nums">{formatMoney(view.amount, view.currency)}</dd>
                  </div>
                )}
              </dl>

              {view.sandbox && !view.simulation && (
                <Alert tone="warning" className="mt-5">
                  <strong>Mode test.</strong>{" "}L&apos;entreprise fait des essais : aucun argent réel n&apos;est débité et le paiement ne règle pas la facture.
                </Alert>
              )}
              {view.simulation && (
                <Alert tone="warning" className="mt-5">
                  <strong>Mode simulation.</strong>{" "}Aucun argent réel n&apos;est débité. Un numéro qui finit par 000 simule un refus.
                </Alert>
              )}

              <div className="mt-6">
                {view.state === "PAID" && (
                  <Alert tone="success"><strong>Cette facture est payée.</strong>{" "}Merci, aucun autre paiement n&apos;est nécessaire.</Alert>
                )}
                {view.state === "UNAVAILABLE" && <Alert tone="warning">{view.reason}</Alert>}
                {view.state === "PAYABLE" && (
                  <MobileMoneyPayForm token={token} amount={view.amount} currency={view.currency}
                    periods={view.kind === "SUBSCRIPTION" ? { max: view.maxPeriods ?? 1, label: view.intervalLabel ?? "période" } : undefined} />
                )}
              </div>
            </>
          )}
        </div>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
          <Lock size={14} aria-hidden="true" /> Paiement sécurisé par mobile money · kassOne
        </p>
      </div>
    </main>
  )
}
