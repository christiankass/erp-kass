"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getSessionCompanyId } from "./actions"

export async function activateLicenseCode(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { error: "Non authentifié" }

  const rawCode = formData.get('code') as string
  if (!rawCode) return { error: "Veuillez entrer un code." }
  const code = rawCode.replace(/\s+/g, '').toUpperCase()

  const company = await prisma.company.findUnique({ where: { id: companyId } })
  if (!company) return { error: "Entreprise introuvable." }

  console.log("Recherche du code :", `"${code}"`)
  // Recherche de la clé
  const licenseKey = await prisma.licenseKey.findFirst({
    where: { code }
  })
  console.log("Résultat de la recherche :", licenseKey)

  if (!licenseKey) {
    return { error: `Code invalide en base pour la recherche: "${code}"` }
  }

  if (licenseKey.isUsed) {
    return { error: "Ce code a déjà été utilisé." }
  }

  if (licenseKey.companyName.toLowerCase() !== company.name.toLowerCase()) {
    return { error: `Ce code a été généré pour "${licenseKey.companyName}", mais vous êtes connecté avec "${company.name}". Les noms doivent correspondre exactement.` }
  }

  // Calcul de la nouvelle date d'expiration
  const now = new Date()
  let newValidUntil = new Date()

  // Si la licence actuelle est encore valide, on ajoute les jours à partir de l'expiration actuelle
  if (company.licenseValidUntil && company.licenseValidUntil > now) {
    newValidUntil = new Date(company.licenseValidUntil)
  }
  newValidUntil.setDate(newValidUntil.getDate() + licenseKey.durationDays)

  // Déterminer le type de licence
  let licenseType = "TRIAL"
  if (licenseKey.durationDays >= 30 && licenseKey.durationDays < 90) licenseType = "MONTHLY"
  if (licenseKey.durationDays >= 90 && licenseKey.durationDays < 365) licenseType = "QUARTERLY"
  if (licenseKey.durationDays >= 365) licenseType = "ANNUAL"

  try {
    await prisma.$transaction([
      prisma.licenseKey.update({
        where: { id: licenseKey.id },
        data: {
          isUsed: true,
          usedByCompId: company.id,
          usedAt: new Date()
        }
      }),
      prisma.company.update({
        where: { id: company.id },
        data: {
          activeModules: licenseKey.modules,
          licenseType: licenseType,
          licenseValidUntil: newValidUntil
        }
      })
    ])

    revalidatePath('/')
    revalidatePath('/admin/licenses')
    revalidatePath('/companies')
    return { success: true, newValidUntil: newValidUntil.toLocaleDateString('fr-FR') }
  } catch (err) {
    return { error: "Erreur lors de l'activation : " + (err as Error).message }
  }
}
