"use client"

import type { ReactNode } from "react"
import { useFormStatus } from "react-dom"
import toast from "react-hot-toast"
import { updateCompanyInfo } from "@/app/settings-actions"
import { Button } from "@/components/ui"

/** Formulaire « Profil de l'entreprise » : enregistre puis confirme par un message. */
export function CompanySettingsForm({ children, className }: { children: ReactNode; className?: string }) {
  async function save(formData: FormData) {
    const res = await updateCompanyInfo(formData)
    if ("error" in res) {
      toast.error(res.error)
      return
    }
    toast.success(`Paramètres enregistrés. Devise de facturation : ${formData.get("currency")}.`)
  }

  return (
    <form action={save} className={className}>
      {children}
    </form>
  )
}

export function SaveCompanyButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Enregistrement…" : "Enregistrer les paramètres"}
    </Button>
  )
}
