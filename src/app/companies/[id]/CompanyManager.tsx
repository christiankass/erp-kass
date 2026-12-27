"use client"

import { useState } from "react"
import { updateCompanyLicense, toggleCompanyModule, setCompanyProformaTemplate } from "@/app/admin-actions"
import { deleteCompany } from "@/app/actions"
import toast from "react-hot-toast"
import { Button, Card, ConfirmDialog, Input, Label, Select } from "@/components/ui"
import { cn } from "@/lib/cn"

import { APPS_CONFIG } from "@/lib/modules"
import type { getCompanyDetails } from "@/app/admin-actions"

type CompanyDetails = NonNullable<Awaited<ReturnType<typeof getCompanyDetails>>>

export default function CompanyManager({ company }: { company: CompanyDetails }) {
  const availableModules = APPS_CONFIG

  const activeModules = company.activeModules || []
  const [askDelete, setAskDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteCompany(company.id)
      window.location.href = "/companies"
    } catch (e) {
      toast.error((e as Error).message || "Erreur lors de la suppression")
      setDeleting(false)
      setAskDelete(false)
    }
  }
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
    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">

      {/* Panneau Licence */}
      <Card>
        <h2 className="mb-6 text-[1.2rem] font-bold text-primary-dark">Gestion de l&apos;Abonnement</h2>
        {company.isMainCompany ? (
          <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center text-green-800">
            <div className="mb-2 text-[1.1rem] font-bold">Licence Super-Admin</div>
            <div className="text-[0.9rem]">Votre entreprise principale dispose d&apos;un accès illimité et permanent (à vie) à toutes les fonctionnalités du système. Aucune expiration ne s&apos;applique.</div>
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
          }} className="flex flex-col gap-4">
            <div>
              <Label htmlFor="licenseType">Type d&apos;abonnement</Label>
              <Select id="licenseType" name="licenseType" defaultValue={company.licenseType} onChange={handleTypeChange}>
                <option value="TRIAL">Essai Gratuit (+7 jours)</option>
                <option value="MONTHLY">Mensuel (+1 mois)</option>
                <option value="QUARTERLY">Trimestriel (+3 mois)</option>
                <option value="ANNUAL">Annuel (+1 an)</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="validUntil">Date d&apos;expiration</Label>
              <Input id="validUntil" type="date" name="validUntil" value={validUntil} onChange={e => setValidUntil(e.target.value)} />
            </div>

            <Button type="submit" className="mt-4">Mettre à jour l&apos;abonnement</Button>
          </form>
        )}
      </Card>

      {/* Panneau Modules */}
      <Card>
        <h2 className="mb-6 text-[1.2rem] font-bold">Applications Autorisées</h2>
        <div className="flex flex-col gap-4">
          {availableModules.map(module => {
            const isActive = activeModules.includes(module.id);
            return (
              <div
                key={module.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border p-4",
                  isActive ? "border-green-200 bg-green-50" : "border-line bg-slate-50",
                )}
              >
                <span className={cn("font-semibold", isActive ? "text-green-800" : "text-ink")}>{module.title}</span>
                <form action={async () => {
                  try {
                    await toggleCompanyModule(company.id, module.id, !isActive)
                    toast.success(`Module ${isActive ? 'désactivé' : 'activé'} avec succès !`)
                    window.location.reload()
                  } catch (e) {
                    toast.error((e as Error).message || "Une erreur est survenue")
                  }
                }}>
                  <Button type="submit" size="sm" variant={isActive ? "danger" : "primary"}>
                    {isActive ? 'Désactiver' : 'Activer'}
                  </Button>
                </form>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Modèle de proforma réservé (kassBusiness) */}
      <Card className="lg:col-span-2">
        <h2 className="mb-2 text-[1.2rem] font-bold">Modèle de facture proforma</h2>
        <p className="mb-4 text-[0.9rem] text-muted">
          Le modèle « Bandeau et cachet » (coordonnées en tête, tableau noir, cachet, pied de page noir) est réservé à kassBusiness.
          L&apos;entreprise ne peut pas le choisir elle-même ; une fois activé, elle peut envoyer son cachet dans ses Paramètres.
        </p>
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4",
            company.proformaTemplate === 'BANNER' ? "border-green-200 bg-green-50" : "border-line bg-slate-50",
          )}
        >
          <span className={cn("font-semibold", company.proformaTemplate === 'BANNER' ? "text-green-800" : "text-ink")}>
            {company.proformaTemplate === 'BANNER' ? 'Bandeau et cachet (activé)' : 'Classique'}
          </span>
          <form action={async () => {
            try {
              await setCompanyProformaTemplate(company.id, company.proformaTemplate !== 'BANNER')
              toast.success("Modèle de proforma mis à jour.")
              window.location.reload()
            } catch (e) {
              toast.error((e as Error).message || "Une erreur est survenue")
            }
          }}>
            <Button type="submit" size="sm" variant={company.proformaTemplate === 'BANNER' ? "danger" : "primary"}>
              {company.proformaTemplate === 'BANNER' ? 'Revenir au modèle classique' : 'Activer Bandeau et cachet'}
            </Button>
          </form>
        </div>
      </Card>

      {/* Zone Danger */}
      {!company.isMainCompany && (
        <Card className="border-red-200 bg-red-50 lg:col-span-2">
          <h2 className="mb-4 text-[1.2rem] font-bold text-red-700">Zone de Danger</h2>
          <p className="mb-6 text-[0.9rem] text-red-900">
            Attention : la suppression d&apos;une entreprise est irréversible. Toutes les agences, utilisateurs, et données liés à cette entreprise seront détruits.
          </p>
          <Button variant="danger" onClick={() => setAskDelete(true)}>Supprimer définitivement l&apos;entreprise</Button>
          <ConfirmDialog open={askDelete} onClose={() => setAskDelete(false)} onConfirm={handleDelete} busy={deleting}
            title="Supprimer l'entreprise" confirmLabel="Supprimer définitivement">
            <p>Êtes-vous absolument certain de vouloir supprimer <strong className="wrap-break-word">{company.name}</strong> ?</p>
            <p>Toutes ses agences, ses utilisateurs et ses données seront détruits. Cette action est irréversible.</p>
          </ConfirmDialog>
        </Card>
      )}
    </div>
  )
}
