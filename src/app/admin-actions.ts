"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import crypto from "crypto"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

async function checkSuperAdmin() {
  const session = await getServerSession(authOptions)
  const isMainCompany = (session?.user as any)?.isMainCompany
  if (!isMainCompany) {
    redirect("/login")
  }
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
  } catch (err: any) {
    return { error: err.message || "Erreur lors de la génération du code." }
  }
}

export async function getCompanyDetails(id: string) {
  await checkSuperAdmin()
  return await prisma.company.findUnique({
    where: { id },
    include: {
      branches: true,
      users: {
        include: { role: true }
      }
    }
  })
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

import bcrypt from "bcryptjs"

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
