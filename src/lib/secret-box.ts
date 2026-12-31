import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"

/*
 * Chiffrement des secrets stockés en base (jetons d'API des prestataires de paiement).
 * AES-256-GCM. Clé : PAYMENTS_ENCRYPTION_KEY si elle est définie, sinon dérivée de NEXTAUTH_SECRET.
 * Changer la clé rend les jetons enregistrés illisibles : il faut alors les ressaisir.
 */
function key() {
  const secret = process.env.PAYMENTS_ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error("Clé de chiffrement absente (PAYMENTS_ENCRYPTION_KEY ou NEXTAUTH_SECRET)")
  return createHash("sha256").update(`kassone-payments:${secret}`).digest()
}

export function sealSecret(plain: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key(), iv)
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".")
}

export function openSecret(sealed: string): string {
  const [version, iv, tag, data] = sealed.split(".")
  if (version !== "v1" || !iv || !tag || !data) throw new Error("Secret illisible")
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"))
  decipher.setAuthTag(Buffer.from(tag, "base64url"))
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8")
}
