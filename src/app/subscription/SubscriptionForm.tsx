"use client"

import { useState } from "react"
import { activateLicenseCode } from "@/app/subscription-actions"
import { ShieldCheck } from "lucide-react"

export default function SubscriptionForm() {
  const [result, setResult] = useState<{ success?: boolean, error?: string, newValidUntil?: string } | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setResult(null)
    try {
      const res = await activateLicenseCode(formData)
      setResult(res)
      if (res.success) {
        // Redirection vers le dashboard après 2 secondes
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
      }
    } catch (e) {
      setResult({ error: (e as Error).message })
    }
    setLoading(false)
  }

  return (
    <form action={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
      {result?.error && (
        <div style={{ padding: '1rem', background: '#fef2f2', color: '#b91c1c', borderRadius: '8px', border: '1px solid #fca5a5' }}>
          {result.error}
        </div>
      )}

      {result?.success && (
        <div style={{ padding: '1rem', background: '#f0fdf4', color: '#166534', borderRadius: '8px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} />
          <span>Licence activée ! Valide jusqu&apos;au {result.newValidUntil}. Redirection...</span>
        </div>
      )}

      <div>
        <label className="erp-label">Code d&apos;activation</label>
        <input 
          type="text" 
          name="code" 
          className="erp-input" 
          placeholder="Ex: KASS-XXX-XXXXXX" 
          required 
          style={{ fontFamily: 'monospace', fontSize: '1.2rem', textAlign: 'center', letterSpacing: '2px' }}
        />
        <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.5rem', textAlign: 'center' }}>
          Saisissez le code fourni par votre administrateur.
        </p>
      </div>

      <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', padding: '1rem', fontSize: '1.1rem' }} disabled={loading || result?.success}>
        {loading ? 'Vérification...' : 'Activer la licence'}
      </button>
    </form>
  )
}
