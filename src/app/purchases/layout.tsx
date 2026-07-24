import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

export default async function PurchasesLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  const companyId = (session?.user as any)?.companyId

  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId } })
    // Achats et Stocks partagent souvent la même licence globale, mais lions ici aussi à INVENTORY
    if (!company?.activeModules.includes("INVENTORY")) {
      redirect("/")
    }
  }

  return <>{children}</>
}
