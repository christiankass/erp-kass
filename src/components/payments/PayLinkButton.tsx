"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import { ExternalLink, MessageCircle, Smartphone } from "lucide-react"
import { Button, Field, FormActions, Modal, buttonClasses } from "@/components/ui"
import { CopyField } from "@/components/payments/CopyField"
import { getInvoicePayLink } from "@/app/online-payment-actions"

/** Bouton de la facture : lien de paiement mobile money à envoyer au client (copie, WhatsApp, SMS) */
export function PayLinkButton({ invoiceId, invoiceReference, companyName, customerPhone, amountLabel }: {
  invoiceId: string
  invoiceReference: string
  companyName: string
  customerPhone?: string | null
  amountLabel: string
}) {
  const [url, setUrl] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const show = async () => {
    setBusy(true)
    const result = await getInvoicePayLink(invoiceId).catch(() => ({ ok: false as const, error: "Connexion impossible" }))
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setUrl(result.url)
    setOpen(true)
  }

  const text = url ? `${companyName} : facture ${invoiceReference}, ${amountLabel}. Payez par mobile money ici : ${url}` : ""
  // Numéro du client au format international, sans le +, pour WhatsApp (sinon WhatsApp demande le contact)
  const waPhone = (customerPhone || "").replace(/[^\d]/g, "").replace(/^0(?=\d{9}$)/, "243")
  const whatsapp = `https://wa.me/${/^\d{11,15}$/.test(waPhone) ? waPhone : ""}?text=${encodeURIComponent(text)}`
  const sms = `sms:${customerPhone ? customerPhone.replace(/[^\d+]/g, "") : ""}?body=${encodeURIComponent(text)}`

  return (
    <>
      <Button variant="outline" onClick={show} disabled={busy}>
        <Smartphone size={16} /> {busy ? "Préparation…" : "Lien de paiement"}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Lien de paiement mobile money">
        <p className="mb-4 text-sm text-muted">
          Envoyez ce lien au client. Il paie {amountLabel}{" "}par M-Pesa, Orange Money ou Airtel Money, et le paiement s&apos;enregistre tout seul sur la facture.
        </p>
        {url && (
          <Field label="Lien de la facture" htmlFor="payLink">
            <CopyField id="payLink" value={url} />
          </Field>
        )}
        <FormActions>
          <a href={url || "#"} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "outline" })} data-slot="button">
            <ExternalLink size={16} /> Ouvrir
          </a>
          <a href={sms} className={buttonClasses({ variant: "outline" })} data-slot="button">SMS</a>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "primary" })} data-slot="button">
            <MessageCircle size={16} /> Envoyer par WhatsApp
          </a>
        </FormActions>
      </Modal>
    </>
  )
}
