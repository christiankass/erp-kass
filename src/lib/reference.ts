import crypto from "crypto"

// Référence lisible et unique (les colonnes reference sont @unique sur toutes les entreprises).
// Ex : TK-202610-K3F9A2C1
export function generateReference(prefix: string) {
  const now = new Date()
  const period = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}`
  return `${prefix}-${period}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
}
