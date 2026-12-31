"use server"

// Actions de la page publique de paiement (/payer/<token>) : sans session, le lien fait office d'accès.
import { getPublicPaymentStatus, startInvoicePayment } from "@/lib/payments/online"

export async function startPublicPayment(token: string, phone: string) {
  if (typeof token !== "string" || typeof phone !== "string" || phone.length > 30) return { ok: false as const, error: "Demande invalide" }
  return startInvoicePayment(token, phone)
}

export async function pollPublicPayment(token: string, paymentId: string) {
  if (typeof token !== "string" || typeof paymentId !== "string" || paymentId.length > 64) return null
  return getPublicPaymentStatus(token, paymentId)
}
