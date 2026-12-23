// Secours du Super-Admin : désactive la double authentification d'un compte
// directement en base, quand le téléphone ET les codes de secours sont perdus.
// À lancer sur le serveur, dans le dossier de l'ERP :
//   npx tsx scripts/desactiver-2fa.ts adresse@email.com
import "dotenv/config"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const email = process.argv[2]
  if (!email) {
    console.error("Usage : npx tsx scripts/desactiver-2fa.ts adresse@email.com")
    process.exit(1)
  }
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    console.error(`Aucun utilisateur avec l'email ${email}`)
    process.exit(1)
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: false, twoFactorSecret: null, twoFactorRecoveryCodes: [], twoFactorLastStep: null },
  })
  await prisma.auditLog.create({
    data: { action: "2FA_DISABLED_CLI", userId: user.id, details: `Double authentification désactivée en ligne de commande pour ${email}` },
  })
  console.log(`Double authentification désactivée pour ${email}. Reconnectez-vous avec le mot de passe seul.`)
}

main().finally(() => prisma.$disconnect())
