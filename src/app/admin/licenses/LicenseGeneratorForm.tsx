"use client"

import { useState } from "react"
import { generateLicenseCode } from "@/app/admin-actions"
import { APPS_CONFIG } from "@/lib/modules"

export default function LicenseGeneratorForm() {
  const [result, setResult] = useState<{ success?: boolean, code?: string, error?: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const modules = APPS_CONFIG.map(app => ({ id: app.id, label: app.title }))

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setResult(null)
    try {
      const res = await generateLicenseCode(formData)
      setResult(res)
    } catch (e) {
      setResult({ error: (e as Error).message })
    }
    setLoading(false)
  }

  return (
    <form action={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {result?.error && (
        <div style={{ padding: '1rem', background: '#fef2f2', color: '#b91c1c', borderRadius: '8px', border: '1px solid #fca5a5' }}>
          {result.error}
        </div>
      )}

      {result?.success && result.code && (
        <div style={{ padding: '1.5rem', background: '#f0fdf4', color: '#166534', borderRadius: '8px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
          <div style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>Code généré avec succès ! Transmettez-le au client :</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace', letterSpacing: '2px' }}>
            {result.code}
          </div>
        </div>
      )}

      <div>
        <label className="erp-label">Nom de l&apos;entreprise cliente</label>
        <input type="text" name="companyName" className="erp-input" placeholder="Ex: Pharmacie Centrale" required />
        <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.5rem' }}>Le client devra avoir exactement ce nom pour utiliser le code.</p>
      </div>

      <div>
        <label className="erp-label">Durée de l&apos;abonnement</label>
        <select name="durationDays" className="erp-select" required>
          <option value="7">Essai Gratuit (7 Jours)</option>
          <option value="30">Mensuel (30 Jours)</option>
          <option value="90">Trimestriel (90 Jours)</option>
          <option value="365">Annuel (365 Jours)</option>
        </select>
      </div>

      <div>
        <label className="erp-label">Modules Inclus</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
          {modules.map(mod => (
            <label key={mod.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}>
              <input type="checkbox" name="modules" value={mod.id} defaultChecked />
              <span style={{ fontWeight: 500 }}>{mod.label}</span>
            </label>
          ))}
        </div>
      </div>

      <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', padding: '0.8rem' }} disabled={loading}>
        {loading ? 'Génération...' : 'Générer le code'}
      </button>
    </form>
  )
}
