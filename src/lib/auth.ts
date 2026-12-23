import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"
import { verifyTotp, findRecoveryCode, looksLikeTotp } from "@/lib/two-factor"


export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@erp.com" },
        password: { label: "Mot de passe", type: "password" },
        code: { label: "Code de vérification", type: "text" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          },
          include: {
            role: true,
            company: true
          }
        })

        if (!user) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password)

        if (!isPasswordValid) {
          return null
        }

        // Double authentification : le mot de passe est bon, il faut encore le code.
        // Les messages d'erreur ci-dessous sont lus par la page de connexion.
        if (user.twoFactorEnabled && user.twoFactorSecret) {
          const code = (credentials.code || "").trim()
          if (!code) {
            throw new Error("2FA_REQUIRED")
          }

          if (looksLikeTotp(code)) {
            const step = verifyTotp(user.twoFactorSecret, code, user.twoFactorLastStep)
            if (step === null) throw new Error("2FA_INVALID")
            await prisma.user.update({ where: { id: user.id }, data: { twoFactorLastStep: step } })
          } else {
            const idx = await findRecoveryCode(user.twoFactorRecoveryCodes, code)
            if (idx === -1) throw new Error("2FA_INVALID")
            const remaining = user.twoFactorRecoveryCodes.filter((_, i) => i !== idx)
            await prisma.user.update({ where: { id: user.id }, data: { twoFactorRecoveryCodes: remaining } })
            await prisma.auditLog.create({
              data: {
                action: "2FA_RECOVERY_CODE_USED",
                userId: user.id,
                details: `Code de secours utilisé, ${remaining.length} restant(s)`
              }
            })
          }
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role.name,
          companyId: user.companyId,
          branchId: user.branchId,
          isMainCompany: user.company?.isMainCompany || false,
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.companyId = user.companyId
        token.branchId = user.branchId
        token.isMainCompany = user.isMainCompany
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.companyId = token.companyId as string
        session.user.branchId = token.branchId as string | null
        session.user.isMainCompany = token.isMainCompany as boolean
      }
      return session
    }
  },
  pages: {
    signIn: '/login',
  }
}
