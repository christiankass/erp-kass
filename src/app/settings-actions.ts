"use server"

import { prisma } from "@/lib/db"
import type { Prisma } from "@prisma/client"
import { revalidatePath } from "next/cache"
import crypto from "crypto"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getAdminCompanyId, isMainCompanySession } from "@/lib/session"
import bcrypt from "bcryptjs"
import { promises as fs } from "fs"
import path from "path"
import { CURRENCIES } from "@/lib/invoicing"
import { LOGO_MAX_BYTES, detectLogoType } from "@/lib/company-logo"


async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return session?.user?.companyId as string | undefined
}

export async function getApiTokens() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.apiToken.findMany({
    where: { companyId },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createApiToken(formData: FormData) {
  const companyId = await getAdminCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string

  if (!name) return

  // Génération d'un token sécurisé aléatoire (ex: sk_live_8f7b...)
  const secureToken = 'sk_live_' + crypto.randomBytes(24).toString('hex')

  await prisma.apiToken.create({
    data: { name, token: secureToken, companyId }
  })
  revalidatePath('/settings/api')
}

export async function revokeApiToken(id: string) {
  const companyId = await getAdminCompanyId()
  if (!companyId) return
  await prisma.apiToken.deleteMany({
    where: { id, companyId }
  })
  revalidatePath('/settings/api')
}

// --- Paramètres : RBAC (Rôles & Permissions) ---

export async function getAllRoles() {
  return await prisma.role.findMany({
    include: { _count: { select: { users: true } } }
  })
}

export async function getRoleById(id: string) {
  return await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } }
  })
}

export async function getAllPermissions() {
  return await prisma.permission.findMany()
}

export async function createPermission(formData: FormData) {
  if (!(await isMainCompanySession())) return
  const name = formData.get('name') as string
  if (!name) return

  try {
    await prisma.permission.create({
      data: { name: name.toUpperCase().replace(/\s+/g, '_') }
    })
  } catch {
    // Ignore duplicate keys
  }
  revalidatePath('/settings/roles/[id]', 'page')
}

export async function toggleRolePermission(roleId: string, permissionId: string, hasPermission: boolean) {
  if (!(await isMainCompanySession())) return

  if (hasPermission) {
    // Remove
    await prisma.rolePermission.deleteMany({
      where: { roleId, permissionId }
    })
  } else {
    // Add
    await prisma.rolePermission.create({
      data: { roleId, permissionId }
    })
  }

  revalidatePath(`/settings/roles/${roleId}`)
}

// --- Utilisateurs ---

export async function getUsers() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.user.findMany({
    where: { companyId },
    include: { role: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function updateUserRole(userId: string, roleId: string) {
  const companyId = await getAdminCompanyId()
  if (!companyId) return
  await prisma.user.updateMany({
    where: { id: userId, companyId },
    data: { roleId }
  })
  revalidatePath('/settings/users')
}

// ─── ENTREPRISE (Paramètres) ─────────────────────────────────────────────────

export async function getCompanyInfo() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  return await prisma.company.findUnique({ where: { id: companyId } })
}

export async function updateCompanyInfo(formData: FormData): Promise<{ success: true } | { error: string }> {
  const companyId = await getAdminCompanyId()
  if (!companyId) return { error: "Seul un administrateur peut modifier les paramètres de l'entreprise." }

  const name = formData.get('name') as string
  const address = formData.get('address') as string
  const siret = formData.get('siret') as string
  const iban = formData.get('iban') as string
  const invoiceNotes = formData.get('invoiceNotes') as string
  const currency = formData.get('currency') as string
  const defaultTaxRate = parseFloat(formData.get('defaultTaxRate') as string)
  const taxEnabled = formData.get('taxEnabled') === 'on'
  // Champs facultatifs : vide = effacé
  const text = (key: string) => ((formData.get(key) as string | null) ?? '').trim() || null

  if (!name) return { error: "Le nom de l'entreprise est obligatoire." }

  try {
    await prisma.company.update({
      where: { id: companyId },
      data: {
        name, address, siret, iban, invoiceNotes,
        // Les nouvelles factures prennent cette devise ; les factures existantes gardent la leur
        currency: CURRENCIES.some(c => c.code === currency) ? currency : undefined,
        defaultTaxRate: defaultTaxRate >= 0 && defaultTaxRate <= 100 ? defaultTaxRate : undefined,
        // Ne vaut que pour les nouveaux documents : les factures existantes gardent leur TVA
        taxEnabled,
        // Coordonnées et identifiants imprimés sur les documents
        phone: text('phone'), email: text('email'), website: text('website'),
        rccm: text('rccm'), idNat: text('idNat'), nif: text('nif'),
        bankAccountName: text('bankAccountName'),
      }
    })
  } catch (error) {
    console.error("Company update error:", error)
    return { error: "Une erreur est survenue lors de l'enregistrement." }
  }

  revalidatePath('/settings')
  revalidatePath('/sales/quotes/[id]', 'page')
  revalidatePath('/finance/invoices/[id]', 'page')
  revalidatePath('/sales/invoices/[id]', 'page')
  revalidatePath('/billing/invoices/[id]', 'page')
  revalidatePath('/finance/invoices')
  return { success: true }
}

// Pages qui affichent le logo de l'entreprise
function revalidateLogoPages() {
  revalidatePath('/settings')
  revalidatePath('/sales/quotes/[id]', 'page')
  revalidatePath('/sales/invoices/[id]', 'page')
  revalidatePath('/finance/invoices/[id]', 'page')
  revalidatePath('/billing/invoices/[id]', 'page')
  revalidatePath('/hr/payroll/[id]', 'page')
  revalidatePath('/retail/pos')
  revalidatePath('/pharmacy/pos')
}

// Envoie ou remplace le logo de l'entreprise connectée (PNG, JPEG ou WebP, 2 Mo max)
export async function uploadCompanyLogo(formData: FormData): Promise<{ success: true } | { error: string }> {
  const companyId = await getAdminCompanyId()
  if (!companyId) return { error: "Seul un administrateur peut changer le logo de l'entreprise." }

  const file = formData.get('logo')
  if (!(file instanceof File) || file.size === 0) return { error: "Choisissez une image." }
  if (file.size > LOGO_MAX_BYTES) return { error: "Le logo ne doit pas dépasser 2 Mo." }

  const data = Buffer.from(await file.arrayBuffer())
  const mimeType = detectLogoType(data)
  if (!mimeType) return { error: "Format non supporté : envoyez une image PNG, JPEG ou WebP." }

  try {
    await prisma.companyLogo.upsert({
      where: { companyId },
      create: { companyId, data, mimeType },
      update: { data, mimeType },
    })
  } catch (error) {
    console.error("Company logo upload error:", error)
    return { error: "Une erreur est survenue lors de l'enregistrement du logo." }
  }

  revalidateLogoPages()
  return { success: true }
}

// Retire le logo : les documents affichent alors le nom de l'entreprise
export async function removeCompanyLogo(): Promise<{ success: true } | { error: string }> {
  const companyId = await getAdminCompanyId()
  if (!companyId) return { error: "Seul un administrateur peut changer le logo de l'entreprise." }

  await prisma.companyLogo.deleteMany({ where: { companyId } })
  revalidateLogoPages()
  return { success: true }
}

// Envoie ou remplace le cachet de l'entreprise, apposé sur ses factures proforma (mêmes règles que le logo)
export async function uploadCompanyStamp(formData: FormData): Promise<{ success: true } | { error: string }> {
  const companyId = await getAdminCompanyId()
  if (!companyId) return { error: "Seul un administrateur peut changer le cachet de l'entreprise." }
  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { proformaTemplate: true } })
  if (company?.proformaTemplate !== 'BANNER') return { error: "Le cachet n'est pas disponible pour votre entreprise." }

  const file = formData.get('stamp')
  if (!(file instanceof File) || file.size === 0) return { error: "Choisissez une image." }
  if (file.size > LOGO_MAX_BYTES) return { error: "Le cachet ne doit pas dépasser 2 Mo." }

  const data = Buffer.from(await file.arrayBuffer())
  const mimeType = detectLogoType(data)
  if (!mimeType) return { error: "Format non supporté : envoyez une image PNG, JPEG ou WebP." }

  try {
    await prisma.companyStamp.upsert({
      where: { companyId },
      create: { companyId, data, mimeType },
      update: { data, mimeType },
    })
  } catch (error) {
    console.error("Company stamp upload error:", error)
    return { error: "Une erreur est survenue lors de l'enregistrement du cachet." }
  }

  revalidateLogoPages()
  return { success: true }
}

export async function removeCompanyStamp(): Promise<{ success: true } | { error: string }> {
  const companyId = await getAdminCompanyId()
  if (!companyId) return { error: "Seul un administrateur peut changer le cachet de l'entreprise." }

  await prisma.companyStamp.deleteMany({ where: { companyId } })
  revalidateLogoPages()
  return { success: true }
}

// ─── LICENCES / MODULES ──────────────────────────────────────────────────────

export async function toggleModule(moduleId: string, isActive: boolean) {
  // Les modules font partie de la licence : seule l'équipe kassOne peut les changer
  if (!(await isMainCompanySession())) return
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const company = await prisma.company.findUnique({ where: { id: companyId } })
  if (!company) return

  let newModules = company.activeModules || []
  
  if (isActive) {
    if (!newModules.includes(moduleId)) {
      newModules.push(moduleId)
    }
  } else {
    newModules = newModules.filter(m => m !== moduleId)
  }

  await prisma.company.update({
    where: { id: companyId },
    data: { activeModules: newModules }
  })

  // Revalidate layout to refresh sidebar and layout protections
  revalidatePath('/', 'layout')
}

// --- Profil Utilisateur ---

export async function updateUserProfile(formData: FormData) {
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id as string
  if (!userId) return { error: "Non autorisé" }

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const avatarFile = formData.get('avatar') as File | null

  if (!name || !email) return { error: "Le nom et l'email sont obligatoires" }

  let avatarUrl: string | undefined = undefined

  if (avatarFile && avatarFile.size > 0) {
    if (avatarFile.size > 2 * 1024 * 1024) {
      return { error: "L'image ne doit pas dépasser 2 Mo." }
    }
    
    try {
      const buffer = Buffer.from(await avatarFile.arrayBuffer())
      // Extension imposée par le type MIME : jamais de .html/.svg servi depuis /public
      const allowedTypes: Record<string, string> = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' }
      const ext = allowedTypes[avatarFile.type]
      if (!ext) {
        return { error: "Format d'image non supporté (PNG, JPEG ou WebP)." }
      }
      const filename = `avatar-${userId}-${Date.now()}${ext}`
      
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'avatars')
      await fs.mkdir(uploadDir, { recursive: true })
      await fs.writeFile(path.join(uploadDir, filename), buffer)
      
      avatarUrl = `/uploads/avatars/${filename}`
    } catch (e) {
      console.error("Erreur lors de la sauvegarde de l'image:", e)
      // On continue même si l'image échoue
    }
  }

  try {
    const dataToUpdate: Prisma.UserUpdateInput = { name, email, phone }
    if (avatarUrl) {
      dataToUpdate.avatarUrl = avatarUrl
    }

    await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate
    })
    revalidatePath('/settings/profile')
    revalidatePath('/', 'layout') // Pour mettre à jour la topbar partout
    return { success: true }
  } catch (error) {
    console.error("Profile update error:", error)
    if ((error as { code?: string })?.code === 'P2002') {
      return { error: "L'adresse email est peut-être déjà utilisée." }
    }
    return { error: "Une erreur est survenue lors de la sauvegarde." }
  }
}

export async function updateUserPassword(formData: FormData) {
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id as string
  if (!userId) return { error: "Non autorisé" }

  const newPassword = formData.get('newPassword') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (!newPassword || newPassword !== confirmPassword) {
    return { error: "Les mots de passe ne correspondent pas ou sont vides." }
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10)

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  })
  
  return { success: true }
}
