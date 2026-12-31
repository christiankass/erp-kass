/*
 * Client FlexPay (agrégateur mobile money RDC : M-Pesa, Orange Money, Airtel Money).
 * La demande de paiement envoie une notification au téléphone du client ; elle ne prouve rien.
 * Seule la vérification /check, faite avec les identifiants de l'entreprise, confirme un paiement.
 *
 * FlexPay n'a pas d'environnement de test public : PAYMENTS_SIMULATION=1 remplace les appels
 * par un simulateur local (paiement réussi après quelques secondes, refusé si le numéro finit par 000).
 * Il ne fonctionne qu'en local (voir isSimulation).
 */

export type FlexPayCredential = { merchant: string; token: string }
export type InitResult = { ok: true; orderNumber: string } | { ok: false; error: string }
export type CheckResult =
  | { state: "SUCCEEDED"; amount: number; currency: string; reference: string; providerReference: string | null; channel: string | null }
  | { state: "FAILED"; message: string }
  | { state: "PENDING" }

const PAYMENT_URL = process.env.FLEXPAY_PAYMENT_URL || "https://corporateapi.flexpay.cd/api/rest/v1"
const CHECK_URL = process.env.FLEXPAY_CHECK_URL || "https://apicheck.flexpaie.com/api/rest/v1"
const TIMEOUT_MS = 20_000

export const FLEXPAY_CURRENCIES = ["CDF", "USD"]

/**
 * Simulation seulement si PAYMENTS_SIMULATION=1 ET si l'ERP tourne sur la machine locale (NEXTAUTH_URL en localhost) :
 * sur le serveur de production (https://kassone.app), la variable est ignorée.
 */
export function isSimulation() {
  if (process.env.PAYMENTS_SIMULATION !== "1") return false
  try {
    const host = new URL(process.env.NEXTAUTH_URL || "").hostname
    return host === "localhost" || host === "127.0.0.1"
  } catch {
    return false
  }
}

async function call(url: string, init: RequestInit, token: string) {
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  })
  const text = await res.text()
  let body: Record<string, unknown> = {}
  try { body = JSON.parse(text) } catch { /* réponse non JSON */ }
  return { status: res.status, body }
}

const str = (v: unknown) => (v === undefined || v === null ? null : String(v))

// Simulateur sans état (route et actions serveur peuvent tourner dans des modules distincts) :
// l'instant de la demande et l'issue prévue sont inscrits dans le numéro de transaction.
const SIM_DELAY_MS = 6000

export async function requestMobilePayment(
  cred: FlexPayCredential,
  input: { phone: string; amount: number; currency: string; reference: string; callbackUrl: string }
): Promise<InitResult> {
  if (isSimulation()) {
    const outcome = input.phone.endsWith("000") ? "F" : "S"
    return { ok: true, orderNumber: `SIM-${Date.now().toString(36)}-${outcome}-${Math.random().toString(36).slice(2, 8)}` }
  }
  try {
    const { body } = await call(`${PAYMENT_URL}/paymentService`, {
      method: "POST",
      body: JSON.stringify({
        merchant: cred.merchant, type: "1", phone: input.phone, reference: input.reference,
        amount: String(input.amount), currency: input.currency, callbackUrl: input.callbackUrl,
      }),
    }, cred.token)
    const orderNumber = str(body.orderNumber)
    if (str(body.code) === "0" && orderNumber) return { ok: true, orderNumber }
    return { ok: false, error: str(body.message) || "Le prestataire de paiement a refusé la demande" }
  } catch {
    return { ok: false, error: "Le prestataire de paiement ne répond pas, réessayez dans un instant" }
  }
}

/** expected : montant attendu, repris seulement par le simulateur */
export async function checkPayment(
  cred: FlexPayCredential,
  orderNumber: string,
  expected: { amount: number; currency: string; reference: string }
): Promise<CheckResult> {
  if (isSimulation()) {
    const [prefix, at, outcome] = orderNumber.split("-")
    if (prefix !== "SIM" || !at) return { state: "FAILED", message: "Transaction inconnue" }
    if (Date.now() - parseInt(at, 36) < SIM_DELAY_MS) return { state: "PENDING" }
    if (outcome === "F") return { state: "FAILED", message: "Paiement refusé (simulation)" }
    return { state: "SUCCEEDED", ...expected, providerReference: `SIMREF-${orderNumber.slice(4)}`, channel: "Simulation" }
  }
  try {
    const { body } = await call(`${CHECK_URL}/check/${encodeURIComponent(orderNumber)}`, { method: "GET" }, cred.token)
    if (str(body.code) !== "0") return { state: "PENDING" }
    const tx = (body.transaction || null) as Record<string, unknown> | null
    if (!tx) return { state: "PENDING" }
    const status = str(tx.status)
    if (status === "0") {
      const amount = Number(tx.amount)
      if (!Number.isFinite(amount)) return { state: "PENDING" }
      return {
        state: "SUCCEEDED", amount, currency: str(tx.currency) || "", reference: str(tx.reference) || "",
        providerReference: str(tx.provider_reference ?? tx.providerReference), channel: str(tx.channel),
      }
    }
    if (status === "1") return { state: "FAILED", message: "Paiement refusé ou annulé par le client" }
    return { state: "PENDING" }
  } catch {
    return { state: "PENDING" }
  }
}
