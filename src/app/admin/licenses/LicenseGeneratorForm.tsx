"use client"

import { useState } from "react"
import { generateLicenseCode } from "@/app/admin-actions"
import { APPS_CONFIG } from "@/lib/modules"
import { Alert, Button, Checkbox, Field, Input, Select } from "@/components/ui"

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
    <form action={handleSubmit} className="flex flex-col gap-6">
      {result?.error && <Alert tone="danger">{result.error}</Alert>}

      {result?.success && result.code && (
        <Alert tone="success" className="p-6 text-center">
          <div className="mb-2 text-[0.9rem]">Code généré avec succès ! Transmettez-le au client :</div>
          <div className="font-mono text-2xl font-black tracking-[2px] break-all select-all">{result.code}</div>
        </Alert>
      )}

      <Field label="Nom de l'entreprise cliente" htmlFor="companyName" hint="Le client devra avoir exactement ce nom pour utiliser le code." className="mb-0">
        <Input id="companyName" type="text" name="companyName" placeholder="Ex: Pharmacie Centrale" required />
      </Field>

      <Field label="Durée de l'abonnement" htmlFor="durationDays" className="mb-0">
        <Select id="durationDays" name="durationDays" required>
          <option value="7">Essai Gratuit (7 Jours)</option>
          <option value="30">Mensuel (30 Jours)</option>
          <option value="90">Trimestriel (90 Jours)</option>
          <option value="365">Annuel (365 Jours)</option>
        </Select>
      </Field>

      <fieldset>
        <legend className="mb-2 block text-sm font-semibold text-ink">Modules Inclus</legend>
        <div className="grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
          {modules.map(mod => (
            <Checkbox key={mod.id} name="modules" value={mod.id} defaultChecked label={mod.label} />
          ))}
        </div>
      </fieldset>

      <Button type="submit" size="lg" disabled={loading}>
        {loading ? 'Génération...' : 'Générer le code'}
      </Button>
    </form>
  )
}
