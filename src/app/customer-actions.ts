"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getActiveCompanyId } from "@/lib/session"

type ActionResult = { ok: true; message?: string } | { ok: false; error: string }

const text = (v: FormDataEntryValue | null) => String(v ?? "").trim()

// Modifie la fiche d'un client de l'entreprise connectée.
// Seuls les champs présents dans le formulaire sont changés : la fiche CRM n'envoie pas
// le dossier médical, la liste Facturation n'envoie pas le plafond de crédit.
export async function updateCustomer(id: string, formData: FormData): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  const customer = await prisma.customer.findFirst({ where: { id, companyId }, select: { id: true } })
  if (!customer) return { ok: false, error: "Client introuvable" }

  const name = text(formData.get("name"))
  if (!name) return { ok: false, error: "Le nom du client est obligatoire" }

  const email = text(formData.get("email"))
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "L'adresse e-mail n'est pas valide" }

  const data: {
    name: string; email: string | null; phone: string | null
    creditLimit?: number; gender?: string | null; birthDate?: Date | null
    allergies?: string | null; chronicDiseases?: string | null
  } = { name, email: email || null, phone: text(formData.get("phone")) || null }

  if (formData.has("creditLimit")) {
    const raw = text(formData.get("creditLimit")).replace(/\s/g, "").replace(",", ".")
    const creditLimit = raw === "" ? 0 : parseFloat(raw)
    if (!Number.isFinite(creditLimit) || creditLimit < 0) return { ok: false, error: "Le plafond de crédit doit être un montant positif" }
    data.creditLimit = creditLimit
  }
  if (formData.has("gender")) {
    const gender = text(formData.get("gender"))
    data.gender = gender === "M" || gender === "F" ? gender : null
  }
  if (formData.has("birthDate")) {
    const s = text(formData.get("birthDate"))
    if (s && !/^\d{4}-\d{2}-\d{2}$/.test(s)) return { ok: false, error: "La date de naissance n'est pas valide" }
    const d = s ? new Date(`${s}T00:00:00Z`) : null
    if (d && (isNaN(d.getTime()) || d > new Date())) return { ok: false, error: "La date de naissance n'est pas valide" }
    data.birthDate = d
  }
  if (formData.has("allergies")) data.allergies = text(formData.get("allergies")) || null
  if (formData.has("chronicDiseases")) data.chronicDiseases = text(formData.get("chronicDiseases")) || null

  await prisma.customer.update({ where: { id }, data })

  // Le nom du client apparaît dans les listes, les fiches et les documents
  for (const path of ["/crm", "/retail", "/pharmacy", "/billing", "/sales", "/finance"]) revalidatePath(path, "layout")
  return { ok: true, message: "Client modifié" }
}
