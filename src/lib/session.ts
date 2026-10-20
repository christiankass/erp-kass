import { cache } from "react"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

// Entreprise de l'utilisateur connecté, quelle que soit sa licence
export const getSessionCompanyId = cache(async () => {
  const session = await getServerSession(authOptions)
  return session?.user?.companyId as string | undefined
})

// Entreprise de l'utilisateur connecté, uniquement si sa licence est valide
// (l'entreprise Super-Admin n'expire jamais). Les actions métier passent par ici :
// une licence expirée bloque aussi le serveur, pas seulement l'affichage.
export const getActiveCompanyId = cache(async () => {
  const companyId = await getSessionCompanyId()
  if (!companyId) return undefined
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { isMainCompany: true, licenseValidUntil: true }
  })
  if (!company) return undefined
  if (company.isMainCompany) return companyId
  if (!company.licenseValidUntil || company.licenseValidUntil < new Date()) return undefined
  return companyId
})

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"]

// Administrateur de son entreprise (rôle ADMIN / SUPER_ADMIN) ou équipe kassOne
export const getAdminCompanyId = cache(async () => {
  const session = await getServerSession(authOptions)
  const user = session?.user
  if (!user?.companyId) return undefined
  if (user.isMainCompany || ADMIN_ROLES.includes(user.role)) return user.companyId as string
  return undefined
})

// Les rôles et permissions sont partagés par toutes les entreprises :
// seule l'équipe kassOne (entreprise Super-Admin) peut les modifier.
export const isMainCompanySession = cache(async () => {
  const session = await getServerSession(authOptions)
  return Boolean(session?.user?.isMainCompany)
})
