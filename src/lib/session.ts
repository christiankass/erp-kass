import { cache } from "react"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

// Session de l'utilisateur connecté, lue une seule fois par requête
// (la mise en page, le contrôle des applications et la page la partagent).
export const getSession = cache(() => getServerSession(authOptions))

// Entreprise de l'utilisateur connecté, quelle que soit sa licence
export const getSessionCompanyId = cache(async () => {
  const session = await getSession()
  return session?.user?.companyId as string | undefined
})

// Fiche de l'entreprise connectée, chargée une seule fois par requête :
// la mise en page (nom, licence, applications), requireModule et getActiveCompanyId
// s'en servent tous, au lieu de relire la même ligne trois fois.
export const getSessionCompany = cache(async () => {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  return prisma.company.findUnique({ where: { id: companyId } })
})

// Entreprise de l'utilisateur connecté, uniquement si sa licence est valide
// (l'entreprise Super-Admin n'expire jamais). Les actions métier passent par ici :
// une licence expirée bloque aussi le serveur, pas seulement l'affichage.
export const getActiveCompanyId = cache(async () => {
  const company = await getSessionCompany()
  if (!company) return undefined
  const companyId = company.id
  if (company.isMainCompany) return companyId
  if (!company.licenseValidUntil || company.licenseValidUntil < new Date()) return undefined
  return companyId
})

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"]

// Administrateur de son entreprise (rôle ADMIN / SUPER_ADMIN) ou équipe kassOne
export const getAdminCompanyId = cache(async () => {
  const session = await getSession()
  const user = session?.user
  if (!user?.companyId) return undefined
  if (user.isMainCompany || ADMIN_ROLES.includes(user.role)) return user.companyId as string
  return undefined
})

// Les rôles et permissions sont partagés par toutes les entreprises :
// seule l'équipe kassOne (entreprise Super-Admin) peut les modifier.
export const isMainCompanySession = cache(async () => {
  const session = await getSession()
  return Boolean(session?.user?.isMainCompany)
})
