/*
 * Client pawaPay (API v2) : collecte mobile money en RDC (Vodacom M-Pesa, Airtel Money, Orange Money), en CDF ou USD.
 * Une demande acceptée (ACCEPTED) envoie la demande de code au téléphone du client ; elle ne prouve rien.
 * Seule la consultation GET /v2/deposits/{depositId}, faite avec la clé de l'entreprise, confirme un paiement.
 *
 * Chaque entreprise choisit son environnement : SANDBOX (test pawaPay, aucun argent réel) ou PRODUCTION.
 * PAYMENTS_SIMULATION=1 remplace en plus les appels par un simulateur hors ligne, seulement en local (voir isSimulation).
 */

export type PawaPayEnvironment = "SANDBOX" | "PRODUCTION"
export type PawaPayCredential = { token: string; environment: PawaPayEnvironment }
export type InitResult = { state: "ACCEPTED" } | { state: "REJECTED"; error: string } | { state: "UNKNOWN" }
export type CheckResult =
  | { state: "SUCCEEDED"; amount: number; currency: string; reference: string | null; providerReference: string | null; channel: string | null }
  | { state: "FAILED"; message: string }
  | { state: "NOT_FOUND" }
  | { state: "PENDING" }

const BASE_URLS: Record<PawaPayEnvironment, string> = {
  SANDBOX: process.env.PAWAPAY_SANDBOX_URL || "https://api.sandbox.pawapay.io",
  PRODUCTION: process.env.PAWAPAY_PRODUCTION_URL || "https://api.pawapay.io",
}
const TIMEOUT_MS = 20_000

export const MOBILE_MONEY_CURRENCIES = ["CDF", "USD"]

/** Opérateurs pris en charge en RDC, avec les préfixes de numéros les plus courants (pour présélectionner) */
export const DRC_PROVIDERS = [
  { code: "VODACOM_MPESA_COD", label: "Vodacom M-Pesa", prefixes: ["81", "82", "83"] },
  { code: "ORANGE_COD", label: "Orange Money", prefixes: ["80", "84", "85", "89"] },
  { code: "AIRTEL_COD", label: "Airtel Money", prefixes: ["97", "98", "99"] },
] as const
export type DrcProvider = (typeof DRC_PROVIDERS)[number]["code"]

export function isDrcProvider(code: unknown): code is DrcProvider {
  return DRC_PROVIDERS.some(p => p.code === code)
}

export function providerLabel(code: string | null | undefined) {
  return DRC_PROVIDERS.find(p => p.code === code)?.label ?? code ?? null
}

/** Opérateur probable d'un numéro 243XXXXXXXXX (le client peut le changer) */
export function guessProvider(phone243: string): DrcProvider | null {
  const prefix = phone243.slice(3, 5)
  return DRC_PROVIDERS.find(p => (p.prefixes as readonly string[]).includes(prefix))?.code ?? null
}

/**
 * Montant envoyé à pawaPay : M-Pesa n'accepte pas de décimales en CDF, on arrondit alors au franc supérieur
 * (l'encaissement enregistré reste le montant dû).
 */
export function chargeAmount(amount: number, currency: string, provider: string) {
  if (currency === "CDF" && provider === "VODACOM_MPESA_COD") return Math.ceil(amount - 1e-9)
  return Math.round(amount * 100) / 100
}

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

async function call(cred: PawaPayCredential, path: string, init: RequestInit) {
  const res = await fetch(`${BASE_URLS[cred.environment]}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${cred.token}`, "Content-Type": "application/json", Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  })
  const text = await res.text()
  let body: Record<string, unknown> = {}
  try { body = JSON.parse(text) } catch { /* réponse non JSON */ }
  return { status: res.status, body }
}

const str = (v: unknown) => (v === undefined || v === null || v === "" ? null : String(v))
const failureText = (f: unknown) => {
  const r = (f || {}) as Record<string, unknown>
  return str(r.failureMessage) || str(r.failureCode) || "Le prestataire de paiement a refusé la demande"
}

/** Message affiché sur le téléphone du client : 4 à 22 caractères, lettres, chiffres et espaces */
export function customerMessage(companyName: string) {
  const clean = companyName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().slice(0, 22).trim()
  return clean.length >= 4 ? clean : "Paiement kassOne"
}

// Simulateur sans état : l'instant de la demande et l'issue prévue sont lus dans l'identifiant et le numéro.
const SIM_DELAY_MS = 6000

export async function requestDeposit(
  cred: PawaPayCredential,
  input: { depositId: string; phone: string; provider: DrcProvider; amount: number; currency: string; reference: string; message: string }
): Promise<InitResult> {
  if (isSimulation()) return { state: "ACCEPTED" }
  try {
    const { status, body } = await call(cred, "/v2/deposits", {
      method: "POST",
      body: JSON.stringify({
        depositId: input.depositId,
        payer: { type: "MMO", accountDetails: { phoneNumber: input.phone, provider: input.provider } },
        amount: input.currency === "CDF" && Number.isInteger(input.amount) ? String(input.amount) : input.amount.toFixed(2),
        currency: input.currency,
        clientReferenceId: input.reference,
        customerMessage: input.message,
      }),
    })
    const state = str(body.status)
    if (state === "ACCEPTED" || state === "DUPLICATE_IGNORED") return { state: "ACCEPTED" }
    if (state === "REJECTED") return { state: "REJECTED", error: failureText(body.failureReason) }
    if (status === 401 || status === 403) return { state: "REJECTED", error: "Clé d'API pawaPay refusée : vérifiez-la dans Paramètres > Paiement en ligne" }
    if (status >= 400 && status < 500) return { state: "REJECTED", error: failureText(body.failureReason ?? body) }
    // Erreur serveur : ne pas conclure à un échec, la demande a pu partir (on vérifiera par la consultation)
    return { state: "UNKNOWN" }
  } catch {
    return { state: "UNKNOWN" }
  }
}

/** expected : repris seulement par le simulateur ; createdAt : date de la demande */
export async function checkDeposit(
  cred: PawaPayCredential,
  depositId: string,
  expected: { amount: number; currency: string; reference: string; phone: string; createdAt: Date }
): Promise<CheckResult> {
  if (isSimulation()) {
    if (Date.now() - expected.createdAt.getTime() < SIM_DELAY_MS) return { state: "PENDING" }
    if (expected.phone.endsWith("000")) return { state: "FAILED", message: "Paiement refusé (simulation)" }
    return { state: "SUCCEEDED", amount: expected.amount, currency: expected.currency, reference: expected.reference, providerReference: `SIM-${depositId.slice(0, 8)}`, channel: "Simulation" }
  }
  try {
    const { status, body } = await call(cred, `/v2/deposits/${encodeURIComponent(depositId)}`, { method: "GET" })
    if (status !== 200) return { state: "PENDING" }
    if (str(body.status) === "NOT_FOUND") return { state: "NOT_FOUND" }
    const data = (body.data || null) as Record<string, unknown> | null
    if (str(body.status) !== "FOUND" || !data) return { state: "PENDING" }
    const state = str(data.status)
    if (state === "COMPLETED") {
      const amount = Number(data.amount)
      if (!Number.isFinite(amount)) return { state: "PENDING" }
      const payer = (data.payer || {}) as Record<string, unknown>
      const account = (payer.accountDetails || {}) as Record<string, unknown>
      return {
        state: "SUCCEEDED", amount, currency: str(data.currency) || "", reference: str(data.clientReferenceId),
        providerReference: str(data.providerTransactionId), channel: providerLabel(str(account.provider)),
      }
    }
    if (state === "FAILED") return { state: "FAILED", message: failureText(data.failureReason) }
    return { state: "PENDING" }
  } catch {
    return { state: "PENDING" }
  }
}
