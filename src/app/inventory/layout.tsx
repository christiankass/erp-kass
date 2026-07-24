import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"

export default async function InventoryLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  const companyId = (session?.user as any)?.companyId

  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId } })
    const allowed = company?.activeModules.some(m => ["INVENTORY", "PHARMACY", "RETAIL"].includes(m));
    if (!allowed) {
      redirect("/")
    }
  }

  return <>{children}</>
}
