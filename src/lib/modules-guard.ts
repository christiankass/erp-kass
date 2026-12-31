import { redirect } from "next/navigation"
import { modulesActifs } from "@/lib/modules"
import { getSessionCompany, getSessionCompanyId } from "@/lib/session"

// Redirige vers l'accueil si l'entreprise n'a pas la licence de cette application.
// La session et l'entreprise sont lues une fois par requête (partagées avec la mise en page).
export async function requireModule(moduleId: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  const company = await getSessionCompany()
  if (!modulesActifs(company).includes(moduleId)) redirect("/")
}
