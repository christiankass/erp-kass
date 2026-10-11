"use client"

import { useState } from "react"
import { updateCompanyLicense, toggleCompanyModule } from "@/app/admin-actions"
import { deleteCompany } from "@/app/actions"
import toast from "react-hot-toast"

import { APPS_CONFIG } from "@/lib/modules"
import type { getCompanyDetails } from "@/app/admin-actions"

type CompanyDetails = NonNullable<Awaited<ReturnType<typeof getCompanyDetails>>>

export default function CompanyManager({ company }: { company: CompanyDetails }) {
  const availableModules = APPS_CONFIG

  const activeModules = company.activeModules || []
  const [validUntil, setValidUntil] = useState(
    company.licenseValidUntil ? new Date(company.licenseValidUntil).toISOString().split('T')[0] : ""
  )

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const type = e.target.value;
    const now = new Date();
    if (type === 'TRIAL') now.setDate(now.getDate() + 7);
    if (type === 'MONTHLY') now.setMonth(now.getMonth() + 1);
    if (type === 'QUARTERLY') now.setMonth(now.getMonth() + 3);
    if (type === 'ANNUAL') now.setFullYear(now.getFullYear() + 1);
    setValidUntil(now.toISOString().split('T')[0]);
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
      
      {/* Panneau Licence */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--primary-dark)' }}>
          Gestion de l&apos;Abonnement
        </h2>
        {company.isMainCompany ? (
          <div style={{ padding: '1.5rem', background: '#f0fdf4', color: '#166534', borderRadius: '8px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Licence Super-Admin</div>
            <div style={{ fontSize: '0.9rem' }}>Votre entreprise principale dispose d&apos;un accès illimité et permanent (à vie) à toutes les fonctionnalités du système. Aucune expiration ne s&apos;applique.</div>
          </div>
        ) : (
          <form action={async (formData) => {
            try {
              const type = formData.get('licenseType') as string
              const date = formData.get('validUntil') as string
              await updateCompanyLicense(company.id, type, date)
              toast.success("Abonnement mis à jour avec succès !")
              window.location.reload()
            } catch (e) {
              toast.error((e as Error).message || "Une erreur est survenue")
            }
          }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            <div>
              <label className="erp-label">Type d&apos;abonnement</label>
              <select name="licenseType" className="erp-input" defaultValue={company.licenseType} onChange={handleTypeChange}>
                <option value="TRIAL">Essai Gratuit (+7 jours)</option>
                <option value="MONTHLY">Mensuel (+1 mois)</option>
                <option value="QUARTERLY">Trimestriel (+3 mois)</option>
                <option value="ANNUAL">Annuel (+1 an)</option>
              </select>
            </div>

            <div>
              <label className="erp-label">Date d&apos;expiration</label>
              <input type="date" name="validUntil" className="erp-input" value={validUntil} onChange={e => setValidUntil(e.target.value)} />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', justifyContent: 'center' }}>
              Mettre à jour l&apos;abonnement
            </button>
          </form>
        )}
      </div>

      {/* Panneau Modules */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>
          Applications Autorisées
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {availableModules.map(module => {
            const isActive = activeModules.includes(module.id);
            return (
              <div key={module.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: isActive ? '#f0fdf4' : '#f8fafc', border: `1px solid ${isActive ? '#bbf7d0' : '#e2e8f0'}`, borderRadius: '8px' }}>
                <span style={{ fontWeight: 600, color: isActive ? '#166534' : 'var(--text-primary)' }}>
                  {module.title}
                </span>
                <form action={async () => {
                  try {
                    await toggleCompanyModule(company.id, module.id, !isActive)
                    toast.success(`Module ${isActive ? 'désactivé' : 'activé'} avec succès !`)
                    window.location.reload()
                  } catch (e) {
                    toast.error((e as Error).message || "Une erreur est survenue")
                  }
                }}>
                  <button type="submit" className={`btn ${isActive ? 'btn-danger' : 'btn-primary'}`} style={{ padding: '0.25rem 1rem', fontSize: '0.85rem' }}>
                    {isActive ? 'Désactiver' : 'Activer'}
                  </button>
                </form>
              </div>
            )
          })}
        </div>
      </div>
      
      {/* Zone Danger */}
      {!company.isMainCompany && (
        <div className="card" style={{ gridColumn: 'span 2', border: '1px solid #fecaca', background: '#fef2f2' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', color: '#b91c1c' }}>
            Zone de Danger
          </h2>
          <p style={{ color: '#7f1d1d', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Attention : la suppression d&apos;une entreprise est irréversible. Toutes les agences, utilisateurs, et données liés à cette entreprise seront détruits.
          </p>
          <form action={async () => {
            if (confirm(`Êtes-vous ABSOLUMENT certain de vouloir supprimer ${company.name} ? Cette action est irréversible.`)) {
              try {
                await deleteCompany(company.id)
                window.location.href = "/companies"
              } catch (e) {
                toast.error((e as Error).message || "Erreur lors de la suppression")
              }
            }
          }}>
            <button type="submit" className="btn btn-danger" style={{ fontWeight: 600 }}>
              Supprimer définitivement l&apos;entreprise
            </button>
          </form>
        </div>
      )}

    </div>
  )
}
