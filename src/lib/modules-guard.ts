import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { modulesActifs } from "@/lib/modules"

// Redirige vers l'accueil si l'entreprise n'a pas la licence de cette application
export async function requireModule(moduleId: string) {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  if (!companyId) return
  const company = await prisma.company.findUnique({ where: { id: companyId } })
  if (!modulesActifs(company).includes(moduleId)) redirect("/")
}
