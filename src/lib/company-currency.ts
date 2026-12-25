import { cache } from "react"
import { prisma } from "@/lib/db"
import { getSessionCompanyId } from "@/lib/session"

// Devise de l'entreprise connectée (réglée dans Paramètres), CDF par défaut.
// Mise en cache par requête : plusieurs composants d'une même page ne refont pas la lecture.
export const getCompanyCurrency = cache(async () => {
  const companyId = await getSessionCompanyId()
  if (!companyId) return "CDF"
  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { currency: true } })
  return company?.currency || "CDF"
})
