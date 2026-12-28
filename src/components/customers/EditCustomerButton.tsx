"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Pencil } from "lucide-react"
import toast from "react-hot-toast"
import { updateCustomer } from "@/app/customer-actions"
import { Button, Field, FieldGrid, FormActions, Input, Modal, Select, Textarea } from "@/components/ui"
import type { ButtonSize, ButtonVariant } from "@/components/ui"

export type EditableCustomer = {
  id: string
  name: string
  email: string | null
  phone: string | null
  creditLimit?: number
  gender?: string | null
  birthDate?: Date | string | null
  allergies?: string | null
  chronicDiseases?: string | null
}

const toDayInput = (d: Date | string | null | undefined) => {
  if (!d) return ""
  const date = new Date(d)
  return isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10)
}

// Bouton « Modifier » d'un client, avec sa fenêtre de modification.
// `creditLimit` affiche le plafond de crédit, `medical` le dossier médical (pharmacie).
export default function EditCustomerButton({ customer, currency, creditLimit = false, medical = false, variant = "outline", size = "md", label = "Modifier" }: {
  customer: EditableCustomer
  currency?: string
  creditLimit?: boolean
  medical?: boolean
  variant?: ButtonVariant
  size?: ButtonSize
  label?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const id = (field: string) => `customer-${field}-${customer.id}`

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    const result = await updateCustomer(customer.id, new FormData(e.currentTarget))
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setOpen(false)
    toast.success(result.message || "Client modifié")
    router.refresh()
  }

  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)} title={`Modifier les informations de ${customer.name}`}>
        <Pencil size={size === "sm" ? 14 : 16} /> {label}
      </Button>

      <Modal open={open} onClose={() => !busy && setOpen(false)} title={`Modifier « ${customer.name} »`}>
        <form onSubmit={save}>
          <Field label="Nom ou raison sociale *" htmlFor={id("name")}>
            <Input id={id("name")} name="name" required defaultValue={customer.name} />
          </Field>
          <FieldGrid from="sm">
            <Field label="Téléphone" htmlFor={id("phone")}>
              <Input id={id("phone")} name="phone" type="tel" placeholder="+243 …" defaultValue={customer.phone ?? ""} />
            </Field>
            <Field label="E-mail" htmlFor={id("email")}>
              <Input id={id("email")} name="email" type="email" defaultValue={customer.email ?? ""} />
            </Field>
          </FieldGrid>

          {creditLimit && (
            <Field label={`Plafond de crédit${currency ? ` (${currency})` : ""}`} htmlFor={id("credit")} hint="Montant que le client peut devoir au maximum. 0 = aucun crédit.">
              <Input id={id("credit")} name="creditLimit" type="number" min="0" step="0.01" defaultValue={customer.creditLimit ?? 0} />
            </Field>
          )}

          {medical && (
            <>
              <FieldGrid from="sm">
                <Field label="Sexe" htmlFor={id("gender")}>
                  <Select id={id("gender")} name="gender" defaultValue={customer.gender ?? ""}>
                    <option value="">Non renseigné</option>
                    <option value="M">Homme</option>
                    <option value="F">Femme</option>
                  </Select>
                </Field>
                <Field label="Date de naissance" htmlFor={id("birth")}>
                  <Input id={id("birth")} name="birthDate" type="date" max={toDayInput(new Date())} defaultValue={toDayInput(customer.birthDate)} />
                </Field>
              </FieldGrid>
              <Field label="Allergies" htmlFor={id("allergies")}>
                <Textarea id={id("allergies")} name="allergies" rows={2} defaultValue={customer.allergies ?? ""} />
              </Field>
              <Field label="Maladies chroniques" htmlFor={id("chronic")}>
                <Textarea id={id("chronic")} name="chronicDiseases" rows={2} defaultValue={customer.chronicDiseases ?? ""} />
              </Field>
            </>
          )}

          <FormActions>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>Annuler</Button>
            <Button type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer les modifications"}</Button>
          </FormActions>
        </form>
      </Modal>
    </>
  )
}
