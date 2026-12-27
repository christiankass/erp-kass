"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ArchiveRestore, Pencil, Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import { deletePlan, setPlanActive, updatePlan } from "@/app/billing-actions"
import { Alert, Button, Checkbox, ConfirmDialog, Field, FieldGrid, FormActions, Input, Modal, Select } from "@/components/ui"
import { BILLING_INTERVALS } from "@/lib/billing"
import { formatMoney } from "@/lib/invoicing"

type Plan = { id: string; name: string; description: string | null; price: number; taxRate: number; interval: string; active: boolean }

// Libellés des boutons : visibles sur téléphone (boutons sous le nom) et sur grand écran
const labelClass = "md:max-xl:hidden 2xl:hidden"

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`

// Effet de la suppression sur les abonnements de la formule
function deleteImpact(name: string, total: number, ongoing: number) {
  const many = total > 1
  const subject = `${plural(total, "abonnement")} ${many ? "utilisent" : "utilise"} cette formule${ongoing > 0 ? `, dont ${ongoing} en cours` : ""}.`
  const kept = many
    ? `Ils ne sont pas supprimés : ils gardent le nom « ${name} », leur prix, leur TVA et leur périodicité`
    : `Il n'est pas supprimé : il garde le nom « ${name} », son prix, sa TVA et sa périodicité`
  const after = ongoing > 0 ? `, et les abonnements en cours continuent d'être facturés normalement.` : "."
  return `${subject} ${kept}${after} Les factures déjà émises ne changent pas.`
}

// Boutons Modifier / Supprimer d'une formule d'abonnement, avec leurs fenêtres
export default function PlanActions({ plan, subscriptionCount, ongoingCount, currency, taxEnabled }: {
  plan: Plan
  /** Abonnements liés à la formule, tous statuts confondus */
  subscriptionCount: number
  /** Abonnements encore facturés (actifs ou suspendus) */
  ongoingCount: number
  currency: string
  taxEnabled: boolean
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [busy, setBusy] = useState(false)
  const intervalLabel = BILLING_INTERVALS[plan.interval]?.label || plan.interval

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    const result = await updatePlan(plan.id, new FormData(e.currentTarget))
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setEditing(false)
    toast.success(result.message || "Formule modifiée")
    router.refresh()
  }

  const reactivate = async () => {
    setBusy(true)
    const result = await setPlanActive(plan.id, true)
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    toast.success("Formule remise en vente")
    router.refresh()
  }

  const confirmDelete = async () => {
    setBusy(true)
    const result = await deletePlan(plan.id)
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setDeleting(false)
    toast.success(`Formule « ${plan.name} » supprimée`)
    router.refresh()
  }

  return (
    <>
      <div className="flex flex-wrap justify-end gap-2 md:flex-nowrap md:gap-1.5">
        <Button variant="outline" size="sm" onClick={() => setEditing(true)} title="Modifier la formule" aria-label="Modifier">
          <Pencil size={14} /> <span className={labelClass}>Modifier</span>
        </Button>
        {!plan.active && (
          <Button variant="outline" size="sm" onClick={reactivate} disabled={busy} title="Remettre en vente" aria-label="Réactiver">
            <ArchiveRestore size={14} /> <span className={labelClass}>Réactiver</span>
          </Button>
        )}
        <Button variant="danger-soft" size="sm" onClick={() => setDeleting(true)} title="Supprimer définitivement la formule" aria-label="Supprimer">
          <Trash2 size={14} /> <span className={labelClass}>Supprimer</span>
        </Button>
      </div>

      <Modal open={editing} onClose={() => !busy && setEditing(false)} title={`Modifier « ${plan.name} »`}>
        <form onSubmit={save}>
          <Field label="Nom *" htmlFor={`plan-name-${plan.id}`}>
            <Input id={`plan-name-${plan.id}`} name="name" required defaultValue={plan.name} />
          </Field>
          <Field label="Description" htmlFor={`plan-description-${plan.id}`}>
            <Input id={`plan-description-${plan.id}`} name="description" defaultValue={plan.description ?? ""} />
          </Field>
          <FieldGrid from="sm">
            <Field label={`Prix HT par période (${currency}) *`} htmlFor={`plan-price-${plan.id}`} hint={`Actuel : ${formatMoney(plan.price, currency)}`}>
              <Input id={`plan-price-${plan.id}`} name="price" type="number" min="0" step="0.01" required defaultValue={plan.price} />
            </Field>
            {taxEnabled ? (
              <Field label="TVA (%)" htmlFor={`plan-tax-${plan.id}`}>
                <Input id={`plan-tax-${plan.id}`} name="taxRate" type="number" min="0" max="100" step="0.01" defaultValue={plan.taxRate} />
              </Field>
            ) : (
              <Field label="TVA (%)" htmlFor={`plan-tax-${plan.id}`} hint="TVA désactivée dans les paramètres">
                <input type="hidden" name="taxRate" value="0" />
                <Input id={`plan-tax-${plan.id}`} type="number" value={0} disabled readOnly />
              </Field>
            )}
          </FieldGrid>
          <Field
            label="Périodicité *"
            htmlFor={`plan-interval-${plan.id}`}
            hint={subscriptionCount > 0 ? `Vaut pour les nouveaux abonnements. Ceux déjà souscrits restent en ${intervalLabel.toLowerCase()}.` : undefined}
          >
            <Select id={`plan-interval-${plan.id}`} name="interval" defaultValue={plan.interval}>
              {Object.entries(BILLING_INTERVALS).map(([key, v]) => <option key={key} value={key}>{v.label}</option>)}
            </Select>
          </Field>

          {ongoingCount > 0 ? (
            <div className="rounded-control border border-line bg-slate-50 p-4">
              <Checkbox name="applyToSubscriptions" label={ongoingCount === 1 ? "Appliquer aussi le prix et la TVA à l'abonnement en cours" : `Appliquer aussi le prix et la TVA aux ${plural(ongoingCount, "abonnement")} en cours`} />
              <p className="mt-2 pl-6 text-sm text-muted">
                Case non cochée : les abonnements en cours gardent leur prix actuel, seuls les nouveaux prennent le nouveau prix.
                Les factures déjà émises ne changent jamais.
              </p>
            </div>
          ) : (
            <Alert tone="info">Aucun abonnement en cours sur cette formule : les changements valent pour les prochains abonnements.</Alert>
          )}

          <FormActions>
            <Button variant="outline" onClick={() => setEditing(false)} disabled={busy}>Annuler</Button>
            <Button type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer les modifications"}</Button>
          </FormActions>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        busy={busy}
        title={`Supprimer « ${plan.name} » ?`}
        confirmLabel={<><Trash2 size={16} /> Supprimer définitivement</>}
        cancelLabel="Ne pas supprimer"
        onConfirm={confirmDelete}
      >
        <p>La formule disparaîtra de la liste et ne pourra plus être choisie. Cette suppression est définitive.</p>
        {subscriptionCount > 0
          ? <Alert tone="warning">{deleteImpact(plan.name, subscriptionCount, ongoingCount)}</Alert>
          : <p className="text-muted">Aucun abonnement n&apos;utilise cette formule.</p>}
      </ConfirmDialog>
    </>
  )
}
