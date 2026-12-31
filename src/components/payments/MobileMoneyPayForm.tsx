"use client"

import { useEffect, useRef, useState } from "react"
import { CheckCircle2, Loader2, Smartphone, XCircle } from "lucide-react"
import { Alert, Button, Field, Input } from "@/components/ui"
import { pollPublicPayment, startPublicPayment } from "@/app/pay-actions"

type Phase =
  | { step: "form"; error?: string }
  | { step: "waiting"; paymentId: string }
  | { step: "done" }
  | { step: "failed"; message: string }
  | { step: "unmatched" }

const POLL_MS = 4000
// Au-delà, proposer de recommencer (la notification de l'opérateur n'arrive pas toujours) ; le suivi continue
const GIVE_UP_MS = 75_000

/** Saisie du numéro, puis attente de la validation du client sur son téléphone */
export function MobileMoneyPayForm({ token, amountLabel }: { token: string; amountLabel: string }) {
  const [phone, setPhone] = useState("")
  const [busy, setBusy] = useState(false)
  const [phase, setPhase] = useState<Phase>({ step: "form" })
  const [slow, setSlow] = useState(false)
  const startedAt = useRef(0)

  useEffect(() => {
    if (phase.step !== "waiting") return
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    const tick = async () => {
      const status = await pollPublicPayment(token, phase.paymentId).catch(() => null)
      if (stopped) return
      if (status?.status === "SUCCEEDED") return setPhase({ step: "done" })
      if (status?.status === "UNMATCHED") return setPhase({ step: "unmatched" })
      if (status?.status === "FAILED") return setPhase({ step: "failed", message: status.message || "Le paiement n'a pas abouti." })
      if (Date.now() - startedAt.current > GIVE_UP_MS) setSlow(true)
      timer = setTimeout(tick, POLL_MS)
    }
    timer = setTimeout(tick, POLL_MS)
    return () => { stopped = true; clearTimeout(timer) }
  }, [phase, token])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.replace(/[^\d]/g, "").length < 9) return setPhase({ step: "form", error: "Entrez un numéro de 9 chiffres au moins, par exemple 081 234 5678." })
    setBusy(true)
    const result = await startPublicPayment(token, phone).catch(() => ({ ok: false as const, error: "Connexion impossible, réessayez." }))
    setBusy(false)
    if (!result.ok) return setPhase({ step: "form", error: result.error })
    startedAt.current = Date.now()
    setSlow(false)
    setPhase({ step: "waiting", paymentId: result.paymentId })
  }

  if (phase.step === "waiting") {
    return (
      <div className="text-center" aria-live="polite">
        <Loader2 size={36} className="mx-auto animate-spin text-primary" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-semibold text-ink">Validez le paiement sur votre téléphone</h2>
        <p className="mt-1 text-sm text-muted">
          Une demande de {amountLabel}{" "}vient d&apos;être envoyée. Entrez votre code secret mobile money pour confirmer. Gardez cette page ouverte.
        </p>
        {slow && (
          <Alert tone="info" className="mt-4 text-left">
            Toujours rien ? Si vous n&apos;avez pas reçu la demande, vous pouvez recommencer. Si vous avez déjà validé, la confirmation peut prendre quelques minutes.
            <Button type="button" variant="outline" size="sm" className="mt-3 w-full sm:w-auto" onClick={() => setPhase({ step: "form" })}>Recommencer</Button>
          </Alert>
        )}
      </div>
    )
  }

  if (phase.step === "done") {
    return (
      <div className="text-center" aria-live="polite">
        <CheckCircle2 size={40} className="mx-auto text-green-700" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-semibold text-ink">Paiement reçu, merci !</h2>
        <p className="mt-1 text-sm text-muted">Votre paiement de {amountLabel}{" "}est enregistré sur la facture. Vous pouvez fermer cette page.</p>
      </div>
    )
  }

  if (phase.step === "unmatched") {
    return (
      <Alert tone="warning" aria-live="polite">
        <strong>Paiement reçu.</strong>{" "}L&apos;entreprise doit encore le rapprocher de votre facture. Gardez le SMS de confirmation de votre opérateur.
      </Alert>
    )
  }

  return (
    <form onSubmit={submit} noValidate>
      {phase.step === "failed" && (
        <Alert tone="danger" className="mb-4 flex items-start gap-2">
          <XCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{phase.message} Vous pouvez réessayer.</span>
        </Alert>
      )}
      <Field label="Numéro mobile money" htmlFor="phone" error={phase.step === "form" ? phase.error : undefined}
        hint="M-Pesa, Orange Money ou Airtel Money, avec ou sans +243.">
        <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="081 234 5678"
          value={phone} onChange={e => setPhone(e.target.value)} required aria-invalid={phase.step === "form" && Boolean(phase.error)} />
      </Field>
      <Button type="submit" className="w-full" disabled={busy} aria-busy={busy}>
        {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Smartphone size={18} aria-hidden="true" />}
        Payer {amountLabel}
      </Button>
    </form>
  )
}
