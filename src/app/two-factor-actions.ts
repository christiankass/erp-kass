"use server"

import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import bcrypt from "bcryptjs"
import QRCode from "qrcode"
import { revalidatePath } from "next/cache"
import {
  generateTotpSecret,
  buildOtpAuthUri,
  verifyTotp,
  generateRecoveryCodes,
  hashRecoveryCodes,
  findRecoveryCode,
  looksLikeTotp,
} from "@/lib/two-factor"

async function currentUser() {
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id
  if (!userId) throw new Error("Non autorisé")
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new Error("Non autorisé")
  return user
}

export async function getTwoFactorStatus() {
  const user = await currentUser()
  return {
    enabled: user.twoFactorEnabled,
    recoveryCodesLeft: user.twoFactorEnabled ? user.twoFactorRecoveryCodes.length : 0,
  }
}

/** Étape 1 : crée un secret (non encore actif) et renvoie le QR code à scanner. */
export async function startTwoFactorSetup() {
  const user = await currentUser()
  if (user.twoFactorEnabled) {
    return { error: "La double authentification est déjà activée." }
  }
  const secret = generateTotpSecret()
  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorSecret: secret, twoFactorLastStep: null },
  })
  const uri = buildOtpAuthUri(secret, user.email)
  const qrDataUrl = await QRCode.toDataURL(uri, { margin: 1, width: 220 })
  return { success: true, secret, qrDataUrl }
}

/** Étape 2 : l'utilisateur saisit un code de son application, on active et on donne les codes de secours. */
export async function confirmTwoFactorSetup(code: string) {
  const user = await currentUser()
  if (user.twoFactorEnabled) {
    return { error: "La double authentification est déjà activée." }
  }
  if (!user.twoFactorSecret) {
    return { error: "Recommencez la configuration." }
  }
  const step = verifyTotp(user.twoFactorSecret, code)
  if (step === null) {
    return { error: "Code incorrect. Vérifiez l'heure de votre téléphone et réessayez." }
  }

  const recoveryCodes = generateRecoveryCodes()
  await prisma.user.update({
    where: { id: user.id },
    data: {
      twoFactorEnabled: true,
      twoFactorLastStep: step,
      twoFactorRecoveryCodes: await hashRecoveryCodes(recoveryCodes),
    },
  })
  await prisma.auditLog.create({
    data: { action: "2FA_ENABLED", userId: user.id, details: `Double authentification activée pour ${user.email}` },
  })
  revalidatePath("/settings/profile")
  return { success: true, recoveryCodes }
}

async function checkPasswordAndCode(user: Awaited<ReturnType<typeof currentUser>>, password: string, code: string) {
  if (!password || !(await bcrypt.compare(password, user.password))) {
    return "Mot de passe incorrect."
  }
  if (!user.twoFactorSecret) return "Double authentification non configurée."
  if (looksLikeTotp(code)) {
    if (verifyTotp(user.twoFactorSecret, code, user.twoFactorLastStep) === null) return "Code incorrect."
  } else if ((await findRecoveryCode(user.twoFactorRecoveryCodes, code)) === -1) {
    return "Code incorrect."
  }
  return null
}

export async function disableTwoFactor(password: string, code: string) {
  const user = await currentUser()
  if (!user.twoFactorEnabled) return { success: true }
  const err = await checkPasswordAndCode(user, password, code)
  if (err) return { error: err }

  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: false, twoFactorSecret: null, twoFactorRecoveryCodes: [], twoFactorLastStep: null },
  })
  await prisma.auditLog.create({
    data: { action: "2FA_DISABLED", userId: user.id, details: `Double authentification désactivée par ${user.email}` },
  })
  revalidatePath("/settings/profile")
  return { success: true }
}

export async function regenerateRecoveryCodes(password: string, code: string) {
  const user = await currentUser()
  if (!user.twoFactorEnabled) return { error: "La double authentification n'est pas activée." }
  const err = await checkPasswordAndCode(user, password, code)
  if (err) return { error: err }

  const recoveryCodes = generateRecoveryCodes()
  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorRecoveryCodes: await hashRecoveryCodes(recoveryCodes) },
  })
  await prisma.auditLog.create({
    data: { action: "2FA_RECOVERY_REGENERATED", userId: user.id, details: `Nouveaux codes de secours pour ${user.email}` },
  })
  revalidatePath("/settings/profile")
  return { success: true, recoveryCodes }
}
