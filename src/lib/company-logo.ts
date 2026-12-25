import { cache } from "react"
import { prisma } from "@/lib/db"
import { getSessionCompanyId } from "@/lib/session"

/** Taille maximale d'un logo (les formulaires sont limités à 3 Mo par l'application). */
export const LOGO_MAX_BYTES = 2 * 1024 * 1024

/**
 * Formats acceptés, reconnus à leur signature binaire et non au type annoncé par le navigateur.
 * Pas de SVG : il peut contenir du script.
 */
export function detectLogoType(bytes: Uint8Array): string | null {
  const starts = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b)
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png"
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg"
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp"
  return null
}

/**
 * Adresse du logo de l'entreprise connectée, ou null si elle n'en a pas envoyé.
 * Le paramètre v change à chaque remplacement : le navigateur ne garde pas l'ancien logo.
 */
export const getCompanyLogoUrl = cache(async () => {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  const logo = await prisma.companyLogo.findUnique({ where: { companyId }, select: { updatedAt: true } })
  return logo ? `/api/company-logo?v=${logo.updatedAt.getTime()}` : null
})
