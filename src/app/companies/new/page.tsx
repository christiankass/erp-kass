"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Building2, User, Mail, Lock, ArrowLeft, Save } from "lucide-react"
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
      <div className="page-header">
        <div>
          <Link href="/companies" style={{ color: 'var(--primary-color)', textDecoration: 'none', marginBottom: '0.5rem', display: 'inline-block', fontSize: '0.875rem', fontWeight: 600 }}>
            <ArrowLeft size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} /> 
            Retour aux Abonnements
          </Link>
          <h1 className="page-title">Nouvelle Entreprise</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Créer manuellement une entreprise et son compte administrateur</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={16} /> Nom de l&apos;entreprise
            </label>
            <input type="text" name="companyName" required className="form-input" placeholder="Ex: KassOne SuperStore" />
          </div>

          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={16} /> Nom de l&apos;Administrateur
            </label>
            <input type="text" name="userName" required className="form-input" placeholder="Ex: Jean Dupont" />
          </div>

          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} /> Email de l&apos;Administrateur (Identifiant)
            </label>
            <input type="email" name="email" required className="form-input" placeholder="admin@exemple.com" />
          </div>

          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={16} /> Mot de passe provisoire
            </label>
            <input type="password" name="password" required className="form-input" placeholder="••••••••" minLength={6} />
          </div>

          <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={18} /> {loading ? 'Création en cours...' : 'Enregistrer l\'entreprise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
