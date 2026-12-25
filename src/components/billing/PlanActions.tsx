"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Archive, ArchiveRestore, Pencil, Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import { deletePlan, setPlanActive, updatePlan } from "@/app/billing-actions"
import { Alert, Button, ConfirmDialog, Field, Input, Modal, Select } from "@/components/ui"
import { BILLING_INTERVALS } from "@/lib/billing"
import { formatMoney } from "@/lib/invoicing"

type Plan = { id: string; name: string; description: string | null; price: number; taxRate: number; interval: string; active: boolean }

// Libellés des boutons : visibles sur téléphone (boutons sous le nom) et sur grand écran
const labelClass = "md:max-xl:hidden 2xl:hidden"

// Effet d'une modification sur les abonnements déjà souscrits
function impactText(total: number, active: number) {
  if (total === 0) return "Aucun abonnement n'utilise encore cette formule : tout peut être modifié."
  const who = total === 1
    ? `L'abonnement déjà souscrit à cette formule${active === 1 ? " (actif)" : ""} garde son prix et sa TVA actuels.`
    : `Les ${total} abonnements déjà souscrits à cette formule${active > 0 ? ` (dont ${active} actif${active > 1 ? "s" : ""})` : ""} gardent leur prix et leur TVA actuels.`
  return `${who} Le nouveau prix s'appliquera seulement aux abonnements créés après la modification.`
}

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`

// Boutons Modifier / Supprimer d'une formule d'abonnement, avec leurs fenêtres
export default function PlanActions({ plan, subscriptionCount, activeCount, currency, taxEnabled }: {
  plan: Plan
  /** Abonnements liés à la formule, tous statuts confondus (historique compris) */
  subscriptionCount: number
  activeCount: number
  currency: string
  taxEnabled: boolean
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [busy, setBusy] = useState(false)
  const used = subscriptionCount > 0

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    const result = await updatePlan(plan.id, new FormData(e.currentTarget))
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setEditing(false)
    toast.success("Formule modifiée")
    router.refresh()
  }

  const toggleActive = async () => {
    setBusy(true)
    const result = await setPlanActive(plan.id, !plan.active)
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    toast.success(plan.active ? "Formule archivée" : "Formule remise en vente")
    router.refresh()
  }

  const confirmDelete = async () => {
    setBusy(true)
    const result = used ? await setPlanActive(plan.id, false) : await deletePlan(plan.id)
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setDeleting(false)
    toast.success(used ? "Formule archivée" : `Formule « ${plan.name} » supprimée`)
    router.refresh()
  }

  return (
    <>
      <div className="flex flex-wrap justify-start gap-1.5 md:flex-nowrap md:justify-end">
        <Button variant="outline" size="sm" onClick={() => setEditing(true)} title="Modifier la formule" aria-label="Modifier">
          <Pencil size={14} /> <span className={labelClass}>Modifier</span>
        </Button>
        <Button variant="outline" size="sm" onClick={toggleActive} disabled={busy}
          title={plan.active ? "Archiver : retirer des nouveaux abonnements" : "Remettre en vente"} aria-label={plan.active ? "Archiver" : "Réactiver"}>
          {plan.active ? <Archive size={14} /> : <ArchiveRestore size={14} />} <span className={labelClass}>{plan.active ? "Archiver" : "Réactiver"}</span>
        </Button>
        <Button variant="danger-soft" size="sm" onClick={() => setDeleting(true)} title="Supprimer la formule" aria-label="Supprimer">
          <Trash2 size={14} /> <span className={labelClass}>Supprimer</span>
        </Button>
      </div>

      <Modal open={editing} onClose={() => !busy && setEditing(false)} title={`Modifier « ${plan.name} »`}>
        <form onSubmit={save}>
          <Alert tone="info" className="mb-5">{impactText(subscriptionCount, activeCount)}</Alert>
          <Field label="Nom *" htmlFor={`plan-name-${plan.id}`}>
            <Input id={`plan-name-${plan.id}`} name="name" required defaultValue={plan.name} />
          </Field>
          <Field label="Description" htmlFor={`plan-description-${plan.id}`}>
            <Input id={`plan-description-${plan.id}`} name="description" defaultValue={plan.description ?? ""} />
          </Field>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Field label={`Prix HT par période (${currency}) *`} htmlFor={`plan-price-${plan.id}`} hint={used ? `Actuel : ${formatMoney(plan.price, currency)}` : undefined}>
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
          </div>
          <Field
            label="Périodicité *"
            htmlFor={`plan-interval-${plan.id}`}
            hint={used ? "Ne peut plus changer : elle sert à calculer les périodes des abonnements existants. Créez une nouvelle formule pour une autre périodicité." : undefined}
          >
            {used && <input type="hidden" name="interval" value={plan.interval} />}
            <Select id={`plan-interval-${plan.id}`} name={used ? undefined : "interval"} defaultValue={plan.interval} disabled={used}>
              {Object.entries(BILLING_INTERVALS).map(([key, v]) => <option key={key} value={key}>{v.label}</option>)}
            </Select>
          </Field>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setEditing(false)} disabled={busy}>Annuler</Button>
            <Button type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer les modifications"}</Button>
          </div>
        </form>
      </Modal>

      {used ? (
        <ConfirmDialog
          open={deleting}
          onClose={() => setDeleting(false)}
          busy={busy}
          variant="primary"
          title={`Supprimer « ${plan.name} » ?`}
          confirmLabel={plan.active ? <><Archive size={16} /> Archiver la formule</> : "Compris"}
          cancelLabel={plan.active ? "Ne rien changer" : "Fermer"}
          onConfirm={plan.active ? confirmDelete : () => setDeleting(false)}
        >
          <Alert tone="warning">
            Cette formule ne peut pas être supprimée : {plural(subscriptionCount, "abonnement")} l&apos;utilise{subscriptionCount > 1 ? "nt" : ""},
            {activeCount > 0 ? <> dont {activeCount} encore actif{activeCount > 1 ? "s" : ""}</> : " terminés ou suspendus"}.
            La supprimer effacerait leur historique.
          </Alert>
          {plan.active ? (
            <p>
              Archivez-la plutôt : elle ne sera plus proposée pour les nouveaux abonnements, et les abonnements en cours
              continueront d&apos;être facturés normalement. Vous pourrez la réactiver à tout moment.
            </p>
          ) : (
            <p>Elle est déjà archivée : elle n&apos;est plus proposée pour les nouveaux abonnements.</p>
          )}
        </ConfirmDialog>
      ) : (
        <ConfirmDialog
          open={deleting}
          onClose={() => setDeleting(false)}
          busy={busy}
          title={`Supprimer « ${plan.name} » ?`}
          confirmLabel={<><Trash2 size={16} /> Supprimer définitivement</>}
          cancelLabel="Ne pas supprimer"
          onConfirm={confirmDelete}
        >
          <p>Aucun abonnement n&apos;utilise cette formule. Elle disparaîtra de la liste ; cette suppression est définitive.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
