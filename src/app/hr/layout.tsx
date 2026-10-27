import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { modulesActifs } from "@/lib/modules"

export default async function HRLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId

  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId } })
    if (!modulesActifs(company).includes("HR")) {
      redirect("/") // Rediriger vers l'accueil si pas de licence
    }
  }

  return <>{children}</>
}
