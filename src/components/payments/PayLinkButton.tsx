"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import { ExternalLink, MessageCircle, MessageSquare, Smartphone } from "lucide-react"
import { Button, ButtonLink, Field, FormActions, Modal } from "@/components/ui"
import { CopyField } from "@/components/payments/CopyField"
import { getInvoicePayLink, getSubscriptionPayLink } from "@/app/online-payment-actions"

/**
 * Lien de paiement mobile money à envoyer au client (copie, WhatsApp, SMS) :
 * d'une facture (kind="invoice"), ou du réabonnement d'un abonnement payé d'avance (kind="subscription").
 */
export function PayLinkButton({ kind = "invoice", targetId, reference, companyName, customerPhone, amountLabel }: {
  kind?: "invoice" | "subscription"
  targetId: string
  reference: string
  companyName: string
  customerPhone?: string | null
  /** Facture : reste à payer. Abonnement : prix d'une période */
  amountLabel: string
}) {
  const [url, setUrl] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const show = async () => {
    setBusy(true)
    const result = await (kind === "invoice" ? getInvoicePayLink(targetId) : getSubscriptionPayLink(targetId)).catch(() => ({ ok: false as const, error: "Connexion impossible" }))
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setUrl(result.url)
    setOpen(true)
  }

  const text = !url ? "" : kind === "invoice"
    ? `${companyName} : facture ${reference}, ${amountLabel}. Payez par mobile money ici : ${url}`
    : `${companyName} : réabonnement ${reference} (${amountLabel} par période). Payez par mobile money ici : ${url}`
  // Numéro du client au format international, sans le +, pour WhatsApp (sinon WhatsApp demande le contact)
  const waPhone = (customerPhone || "").replace(/[^\d]/g, "").replace(/^0(?=\d{9}$)/, "243")
  const whatsapp = `https://wa.me/${/^\d{11,15}$/.test(waPhone) ? waPhone : ""}?text=${encodeURIComponent(text)}`
  const sms = `sms:${customerPhone ? customerPhone.replace(/[^\d+]/g, "") : ""}?body=${encodeURIComponent(text)}`

  return (
    <>
      <Button variant="outline" onClick={show} disabled={busy}>
        <Smartphone size={16} aria-hidden="true" /> {busy ? "Préparation…" : "Lien de paiement"}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Lien de paiement mobile money">
        <p className="mb-4 text-sm text-muted">
          {kind === "invoice"
            ? <>Envoyez ce lien au client. Il paie {amountLabel}{" "}par M-Pesa, Orange Money ou Airtel Money, et le paiement s&apos;enregistre tout seul sur la facture.</>
            : <>Envoyez ce lien au client. Il choisit combien de périodes il paie ({amountLabel}{" "}chacune) par M-Pesa, Orange Money ou Airtel Money. Dès la confirmation, le réabonnement est enregistré : facture payée et date du prochain réabonnement avancée. Le lien reste le même à chaque renouvellement.</>}
        </p>
        {url && (
          <Field label={kind === "invoice" ? "Lien de la facture" : "Lien de réabonnement"} htmlFor="payLink">
            <CopyField id="payLink" value={url} />
          </Field>
        )}
        <FormActions>
          <ButtonLink href={url || "#"} target="_blank" rel="noopener noreferrer" variant="outline">
            <ExternalLink size={16} aria-hidden="true" /> Ouvrir
          </ButtonLink>
          <ButtonLink href={sms} variant="outline"><MessageSquare size={16} aria-hidden="true" /> SMS</ButtonLink>
          <ButtonLink href={whatsapp} target="_blank" rel="noopener noreferrer" variant="primary">
            <MessageCircle size={16} aria-hidden="true" /> Envoyer par WhatsApp
          </ButtonLink>
        </FormActions>
      </Modal>
    </>
  )
}
