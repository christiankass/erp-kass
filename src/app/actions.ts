"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getAdminCompanyId, isMainCompanySession } from "@/lib/session"

export async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return session?.user?.companyId as string | undefined
}

// ─── Users ───────────────────────────────────────────────────────────────────

// Retourne uniquement les utilisateurs de l'entreprise connectée
export async function getUsers() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.user.findMany({
    where: { companyId },
    include: { role: true, company: true }
  })
}

// Crée un utilisateur dans l'entreprise de l'administrateur connecté
export async function createUser(formData: FormData) {
  // Réservé aux administrateurs de l'entreprise
  const companyId = await getAdminCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const roleId = formData.get('roleId') as string

  if (!name || !email || !password || !roleId) return

  // Vérifie que l'email n'existe pas déjà
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return

  const hashedPassword = await bcrypt.hash(password, 10)

  await prisma.user.create({
    data: { name, email, password: hashedPassword, roleId, companyId }
  })
  revalidatePath('/users')
}

export async function updateUser(id: string, formData: FormData) {
  // Réservé aux administrateurs de l'entreprise
  const companyId = await getAdminCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const roleId = formData.get('roleId') as string

  if (!name || !roleId) return

  // S'assure qu'on ne modifie que des utilisateurs de notre entreprise
  await prisma.user.updateMany({
    where: { id, companyId },
    data: { name, roleId }
  })
  revalidatePath('/users')
}

export async function deleteUser(id: string) {
  // Réservé aux administrateurs de l'entreprise
  const companyId = await getAdminCompanyId()
  if (!companyId) return

  // S'assure qu'on ne supprime que des utilisateurs de notre entreprise
  await prisma.user.deleteMany({ where: { id, companyId } })
  revalidatePath('/users')
}

// ─── Roles ───────────────────────────────────────────────────────────────────

export async function getRoles() {
  // Les rôles sont globaux (ADMIN, MANAGER, USER...)
  return await prisma.role.findMany({ orderBy: { name: 'asc' } })
}

export async function createRole(formData: FormData) {
  if (!(await isMainCompanySession())) return
  const name = formData.get('name') as string
  if (!name) return
  try {
    await prisma.role.create({ data: { name: name.toUpperCase().replace(/\s+/g, '_') } })
  } catch { /* ignore duplicate */ }
  revalidatePath('/settings')
}

// ─── Companies (Super Admin only) ────────────────────────────────────────────


export async function getCompanies() {
  if (!(await isMainCompanySession())) return []
  return await prisma.company.findMany({
    include: { branches: true, _count: { select: { users: true } } }
  })
}

export async function createCompany(formData: FormData) {
  if (!(await isMainCompanySession())) return
  const name = formData.get('name') as string
  if (!name) return

  const trialEndDate = new Date()
  trialEndDate.setDate(trialEndDate.getDate() + 7)

  await prisma.company.create({ 
    data: { 
      name,
      licenseType: "TRIAL",
      licenseValidUntil: trialEndDate
    } 
  })
  revalidatePath('/companies')
}

export async function deleteCompany(id: string) {
  if (!(await isMainCompanySession())) throw new Error("Non autorisé")
  // On ne supprime jamais l'entreprise Super-Admin
  await prisma.company.delete({ where: { id, isMainCompany: false } })
  revalidatePath('/companies')
}
