import { cache } from "react"
import { prisma } from "@/lib/db"
import { getSessionCompanyId } from "@/lib/session"

/**
 * Adresse du cachet de l'entreprise connectée, ou null si elle n'en a pas envoyé.
 * Même règles que le logo (formats, taille, isolation) : voir company-logo.ts.
 */
export const getCompanyStampUrl = cache(async () => {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  const stamp = await prisma.companyStamp.findUnique({ where: { companyId }, select: { updatedAt: true } })
  return stamp ? `/api/company-stamp?v=${stamp.updatedAt.getTime()}` : null
})
