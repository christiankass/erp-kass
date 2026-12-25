"use client"

import { useState } from "react"
import { activateLicenseCode } from "@/app/subscription-actions"
import { ShieldCheck } from "lucide-react"
import { Alert, Button, Input, Label } from "@/components/ui"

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
    <form action={handleSubmit} className="mt-6 flex flex-col gap-6">
      {result?.error && <Alert tone="danger">{result.error}</Alert>}

      {result?.success && (
        <Alert tone="success" className="flex items-center gap-2">
          <ShieldCheck size={20} className="shrink-0" />
          <span>Licence activée ! Valide jusqu&apos;au {result.newValidUntil}. Redirection...</span>
        </Alert>
      )}

      <div>
        <Label htmlFor="code">Code d&apos;activation</Label>
        <Input
          id="code"
          type="text"
          name="code"
          placeholder="Ex: KASS-XXX-XXXXXX"
          required
          autoComplete="off"
          className="text-center font-mono text-xl tracking-[2px] md:text-xl"
        />
        <p className="mt-2 text-center text-[0.8rem] text-muted">Saisissez le code fourni par votre administrateur.</p>
      </div>

      <Button type="submit" size="lg" className="py-4 text-[1.1rem]" disabled={loading || result?.success}>
        {loading ? 'Vérification...' : 'Activer la licence'}
      </Button>
    </form>
  )
}
