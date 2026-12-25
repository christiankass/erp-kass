"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Building2, User, Mail, Lock, Save } from "lucide-react"
import { Button, Card, Input, Label, PageHeader } from "@/components/ui"
import { createCompanyAsAdmin } from "@/app/admin-actions"
import toast from "react-hot-toast"

export default function NewCompanyPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    try {
      await createCompanyAsAdmin(formData)
      toast.success("Nouvelle entreprise enregistrée avec succès !")
      router.push("/companies")
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message || "Erreur lors de la création de l'entreprise.")
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        back={{ href: "/companies", label: "Retour aux Abonnements" }}
        title="Nouvelle Entreprise"
        subtitle="Créer manuellement une entreprise et son compte administrateur"
      />

      <Card className="max-w-[600px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <Label htmlFor="companyName" className="flex items-center gap-2">
              <Building2 size={16} /> Nom de l&apos;entreprise
            </Label>
            <Input id="companyName" type="text" name="companyName" required placeholder="Ex: KassOne SuperStore" />
          </div>

          <div>
            <Label htmlFor="userName" className="flex items-center gap-2">
              <User size={16} /> Nom de l&apos;Administrateur
            </Label>
            <Input id="userName" type="text" name="userName" required placeholder="Ex: Jean Dupont" />
          </div>

          <div>
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail size={16} /> Email de l&apos;Administrateur (Identifiant)
            </Label>
            <Input id="email" type="email" name="email" required placeholder="admin@exemple.com" />
          </div>

          <div>
            <Label htmlFor="password" className="flex items-center gap-2">
              <Lock size={16} /> Mot de passe provisoire
            </Label>
            <Input id="password" type="password" name="password" required placeholder="••••••••" minLength={6} autoComplete="new-password" />
          </div>

          <div className="mt-4 flex justify-end border-t border-line pt-6">
            <Button type="submit" disabled={loading}>
              <Save size={18} /> {loading ? 'Création en cours...' : 'Enregistrer l\'entreprise'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
