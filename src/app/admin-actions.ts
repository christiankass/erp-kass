"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import crypto from "crypto"
import bcrypt from "bcryptjs"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

async function checkSuperAdmin() {
  const session = await getServerSession(authOptions)
  const isMainCompany = session?.user?.isMainCompany
  if (!isMainCompany) {
    redirect("/login")
  }
  return session
}

// ─── Gestion des Licences et Entreprises ───────────────────────────────────────

export async function getCompaniesWithLicenses() {
  await checkSuperAdmin()
  return await prisma.company.findMany({
    orderBy: { createdAt: 'desc' }
  })
}

export async function generateLicenseCode(formData: FormData) {
  await checkSuperAdmin()
  const companyName = formData.get('companyName') as string
  const durationDays = parseInt(formData.get('durationDays') as string)
  
  const modules = formData.getAll('modules') as string[]

  if (!companyName || isNaN(durationDays) || modules.length === 0) {
    return { error: "Veuillez remplir tous les champs et sélectionner au moins un module." }
  }

  // Generate a random secure code
  const prefix = "KASS"
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase()
  const code = `${prefix}-${companyName.substring(0, 3).toUpperCase()}-${randomPart}`

  try {
    await prisma.licenseKey.create({
      data: {
        code,
        companyName,
        modules,
        durationDays
      }
    })
    revalidatePath('/admin/licenses')
    return { success: true, code }
  } catch (err) {
    return { error: (err as Error).message || "Erreur lors de la génération du code." }
  }
}

export async function getCompanyDetails(id: string) {
  await checkSuperAdmin()
  return await prisma.company.findUnique({
    where: { id },
    include: {
      branches: true,
      // Ne jamais envoyer le hash du mot de passe au navigateur.
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          createdAt: true,
          twoFactorEnabled: true,
          role: { select: { name: true } }
        },
        orderBy: { createdAt: 'asc' }
      }
    }
  })
}

// ─── Comptes utilisateurs d'une entreprise (Super-Admin) ───────────────────────

function generateTemporaryPassword() {
  // Sans caractères ambigus (0/O, 1/l/I) pour pouvoir le dicter au client.
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"
  const bytes = crypto.randomBytes(10)
  let out = ""
  for (const b of bytes) out += alphabet[b % alphabet.length]
  return out
}

async function getUserOfCompany(companyId: string, userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.companyId !== companyId) {
    throw new Error("Utilisateur introuvable dans cette entreprise.")
  }
  return user
}

export async function resetCompanyUserPassword(companyId: string, userId: string) {
  const session = await checkSuperAdmin()
  const user = await getUserOfCompany(companyId, userId)

  const temporaryPassword = generateTemporaryPassword()
  const hashedPassword = await bcrypt.hash(temporaryPassword, 10)

  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword }
  })

  await prisma.auditLog.create({
    data: {
      action: "SUPERADMIN_RESET_PASSWORD",
      userId: session?.user?.id ?? null,
      details: `Mot de passe réinitialisé pour ${user.email} (entreprise ${companyId})`
    }
  })

  return { success: true, email: user.email, temporaryPassword }
}

/** Pour un utilisateur qui a perdu son téléphone et ses codes de secours. */
export async function disableCompanyUserTwoFactor(companyId: string, userId: string) {
  const session = await checkSuperAdmin()
  const user = await getUserOfCompany(companyId, userId)

  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: false, twoFactorSecret: null, twoFactorRecoveryCodes: [], twoFactorLastStep: null }
  })

  await prisma.auditLog.create({
    data: {
      action: "SUPERADMIN_DISABLE_2FA",
      userId: session?.user?.id ?? null,
      details: `Double authentification désactivée pour ${user.email} (entreprise ${companyId})`
    }
  })

  revalidatePath(`/companies/${companyId}`)
  return { success: true }
}

export async function updateCompanyUserEmail(companyId: string, userId: string, newEmail: string) {
  const session = await checkSuperAdmin()
  const user = await getUserOfCompany(companyId, userId)

  const email = (newEmail || "").trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Adresse email invalide.")
  }
  if (email === user.email) {
    return { success: true, email: user.email }
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    throw new Error("Cet email est déjà utilisé par un autre compte.")
  }

  await prisma.user.update({ where: { id: user.id }, data: { email } })

  await prisma.auditLog.create({
    data: {
      action: "SUPERADMIN_UPDATE_EMAIL",
      userId: session?.user?.id ?? null,
      details: `Email modifié de ${user.email} vers ${email} (entreprise ${companyId})`
    }
  })

  revalidatePath(`/companies/${companyId}`)
  return { success: true, email }
}

export async function updateCompanyLicense(id: string, licenseType: string, validUntilStr: string) {
  await checkSuperAdmin()
  const validUntil = validUntilStr ? new Date(validUntilStr) : null
  
  await prisma.company.update({
    where: { id },
    data: { 
      licenseType,
      licenseValidUntil: validUntil
    }
  })
  
  revalidatePath(`/companies/${id}`)
  revalidatePath('/companies')
  revalidatePath('/admin/licenses')
}

export async function toggleCompanyModule(id: string, moduleId: string, active: boolean) {
  await checkSuperAdmin()
  const company = await prisma.company.findUnique({ where: { id } })
  if (!company) return
  
  let newModules = company.activeModules
  if (active && !newModules.includes(moduleId)) {
    newModules.push(moduleId)
  } else if (!active) {
    newModules = newModules.filter(m => m !== moduleId)
  }
  
  await prisma.company.update({
    where: { id },
    data: { activeModules: newModules }
  })
  
  revalidatePath(`/companies/${id}`)
}


// Modèle de facture proforma « Bandeau et cachet » : réservé aux entreprises choisies par le Super-Admin
// (kassBusiness). Les entreprises ne voient ni ne choisissent ce modèle dans leurs Paramètres.
export async function setCompanyProformaTemplate(id: string, banner: boolean) {
  await checkSuperAdmin()
  await prisma.company.update({ where: { id }, data: { proformaTemplate: banner ? 'BANNER' : 'CLASSIC' } })
  revalidatePath(`/companies/${id}`)
  revalidatePath('/settings')
}

export async function createCompanyAsAdmin(formData: FormData) {
  await checkSuperAdmin()
  
  const companyName = formData.get("companyName") as string
  const userName = formData.get("userName") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!companyName || !userName || !email || !password) {
    throw new Error("Tous les champs sont requis.")
  }

  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) {
    throw new Error("Cet email est déjà utilisé.")
  }

  // Création avec 7 jours d'essai par défaut
  const trialEndDate = new Date()
  trialEndDate.setDate(trialEndDate.getDate() + 7)

  const company = await prisma.company.create({
    data: { 
      name: companyName,
      licenseType: "TRIAL",
      licenseValidUntil: trialEndDate
    }
  })

  let adminRole = await prisma.role.findUnique({ where: { name: "ADMIN" } })
  if (!adminRole) {
    adminRole = await prisma.role.create({ data: { name: "ADMIN" } })
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  await prisma.user.create({
    data: {
      name: userName,
      email,
      password: hashedPassword,
      companyId: company.id,
      roleId: adminRole.id
    }
  })

  revalidatePath('/companies')
  return { success: true, companyId: company.id }
}
