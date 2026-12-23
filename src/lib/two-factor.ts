import crypto from "crypto"
import bcrypt from "bcryptjs"

// ─── TOTP (RFC 6238), compatible Google Authenticator, Microsoft Authenticator, Authy ───

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
const STEP_SECONDS = 30
const DIGITS = 6
// Tolérance d'un pas avant/après (±30 s) pour les horloges de téléphone décalées.
const WINDOW = 1

export function base32Encode(buf: Buffer): string {
  let bits = 0
  let value = 0
  let out = ""
  for (const byte of buf) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  return out
}

export function base32Decode(input: string): Buffer {
  const clean = input.replace(/=+$/, "").replace(/\s+/g, "").toUpperCase()
  let bits = 0
  let value = 0
  const bytes: number[] = []
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch)
    if (idx === -1) throw new Error("Secret base32 invalide")
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(bytes)
}

export function generateTotpSecret(): string {
  return base32Encode(crypto.randomBytes(20))
}

function hotp(secret: Buffer, counter: number): string {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(counter))
  const hmac = crypto.createHmac("sha1", secret).update(msg).digest()
  const offset = hmac[hmac.length - 1] & 0x0f
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    (hmac[offset + 1] << 16) |
    (hmac[offset + 2] << 8) |
    hmac[offset + 3]
  return (code % 10 ** DIGITS).toString().padStart(DIGITS, "0")
}

export function currentStep(now = Date.now()): number {
  return Math.floor(now / 1000 / STEP_SECONDS)
}

export function generateTotp(secretBase32: string, step = currentStep()): string {
  return hotp(base32Decode(secretBase32), step)
}

/**
 * Vérifie un code TOTP. Renvoie le pas accepté, ou null.
 * `lastStep` : dernier pas déjà utilisé, refusé pour empêcher le rejeu d'un même code.
 */
export function verifyTotp(secretBase32: string, code: string, lastStep?: number | null): number | null {
  const token = (code || "").replace(/\s+/g, "")
  if (!/^\d{6}$/.test(token)) return null
  const secret = base32Decode(secretBase32)
  const now = currentStep()
  for (let delta = -WINDOW; delta <= WINDOW; delta++) {
    const step = now + delta
    if (lastStep != null && step <= lastStep) continue
    const expected = hotp(secret, step)
    if (crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token))) return step
  }
  return null
}

export function buildOtpAuthUri(secretBase32: string, accountEmail: string, issuer = "kassOne ERP"): string {
  const label = encodeURIComponent(`${issuer}:${accountEmail}`)
  const params = new URLSearchParams({
    secret: secretBase32,
    issuer,
    algorithm: "SHA1",
    digits: String(DIGITS),
    period: String(STEP_SECONDS),
  })
  return `otpauth://totp/${label}?${params.toString()}`
}

// ─── Codes de secours (si le téléphone est perdu) ───

const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

function normalizeRecoveryCode(code: string) {
  return (code || "").replace(/[\s-]+/g, "").toUpperCase()
}

export function generateRecoveryCodes(count = 10): string[] {
  const codes: string[] = []
  for (let i = 0; i < count; i++) {
    const bytes = crypto.randomBytes(10)
    let raw = ""
    for (const b of bytes) raw += RECOVERY_ALPHABET[b % RECOVERY_ALPHABET.length]
    codes.push(`${raw.slice(0, 5)}-${raw.slice(5)}`)
  }
  return codes
}

export async function hashRecoveryCodes(codes: string[]): Promise<string[]> {
  return Promise.all(codes.map(c => bcrypt.hash(normalizeRecoveryCode(c), 10)))
}

/** Renvoie l'index du code de secours correspondant, ou -1. */
export async function findRecoveryCode(hashes: string[], code: string): Promise<number> {
  const normalized = normalizeRecoveryCode(code)
  if (normalized.length < 8) return -1
  for (let i = 0; i < hashes.length; i++) {
    if (await bcrypt.compare(normalized, hashes[i])) return i
  }
  return -1
}

export function looksLikeTotp(code: string) {
  return /^\d{6}$/.test((code || "").replace(/\s+/g, ""))
}
