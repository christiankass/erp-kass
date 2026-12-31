"use server"

// Actions de la page publique de paiement (/payer/<token>) : sans session, le lien fait office d'accès.
import { getPublicPaymentStatus, startLinkPayment } from "@/lib/payments/online"

export async function startPublicPayment(token: string, phone: string, operator: string, periods = 1) {
  if (typeof token !== "string" || typeof phone !== "string" || typeof operator !== "string" || phone.length > 30 || typeof periods !== "number") {
    return { ok: false as const, error: "Demande invalide" }
  }
  return startLinkPayment(token, phone, operator, periods)
}

export async function pollPublicPayment(token: string, paymentId: string) {
  if (typeof token !== "string" || typeof paymentId !== "string" || paymentId.length > 64) return null
  return getPublicPaymentStatus(token, paymentId)
}
