import { getRoles, createRole } from "@/app/actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { CompanySettingsForm, SaveCompanyButton } from "./CompanySettingsForm"
import { CompanyLogoForm } from "./CompanyLogoForm"
import { getCompanyLogoUrl } from "@/lib/company-logo"
import { getCompanyStampUrl } from "@/lib/company-stamp"
import { Button, ButtonLink, Card, Checkbox, CreateDialog, Field, Input, Label, PageHeader, Select, Textarea, Table, THead, TBody, Tr, Th, Td, EmptyRow, FormActions } from "@/components/ui"
import { CURRENCIES } from "@/lib/invoicing"

export default async function SettingsPage() {
  const roles = await getRoles()
  const [company, logoUrl, stampUrl] = await Promise.all([getCompanyInfo(), getCompanyLogoUrl(), getCompanyStampUrl()])

  return (
    <div>
      <PageHeader title="Paramètres de l'Entreprise" subtitle="Configuration de votre espace et des informations légales" />

      <div className="flex flex-col gap-8">
        {/* Logo affiché sur les documents de l'entreprise */}
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Logo de l&apos;entreprise</h2>
          <CompanyLogoForm logoUrl={logoUrl} companyName={company?.name || "Votre entreprise"} />
        </Card>

        {/* Cachet apposé sur les factures proforma (présentation « Bandeau et cachet ») */}
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Cachet de l&apos;entreprise</h2>
          <CompanyLogoForm kind="stamp" logoUrl={stampUrl} companyName={company?.name || "Votre entreprise"} />
        </Card>

        {/* Profil entreprise & Facturation */}
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Profil de l&apos;entreprise (Facturation)</h2>
          {/* key : après l'enregistrement React réinitialise le formulaire ; sans nouvelle clé,
              la liste des devises reviendrait à l'ancienne valeur affichée au chargement */}
          <CompanySettingsForm key={company?.updatedAt?.toISOString()} className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label htmlFor="name">Nom de l&apos;entreprise *</Label>
              <Input id="name" type="text" name="name" defaultValue={company?.name} required />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="address">Adresse complète</Label>
              <Textarea id="address" name="address" rows={2} className="min-h-0" defaultValue={company?.address || ''} placeholder="123 Rue de la République&#10;75001 Paris, France" />
            </div>

            <div>
              <Label htmlFor="phone">Téléphone</Label>
              <Input id="phone" type="tel" name="phone" defaultValue={company?.phone || ''} placeholder="+243 800 000 000" />
            </div>

            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" name="email" defaultValue={company?.email || ''} placeholder="contact@entreprise.cd" />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="website">Site web</Label>
              <Input id="website" type="text" name="website" defaultValue={company?.website || ''} placeholder="www.entreprise.cd" />
            </div>

            <div>
              <Label htmlFor="rccm">Numéro RCCM</Label>
              <Input id="rccm" type="text" name="rccm" defaultValue={company?.rccm || ''} placeholder="CD/KNG/RCCM/…" />
            </div>

            <div>
              <Label htmlFor="idNat">Identification nationale (Id. Nat.)</Label>
              <Input id="idNat" type="text" name="idNat" defaultValue={company?.idNat || ''} placeholder="01-…" />
            </div>

            <div>
              <Label htmlFor="nif">NIF</Label>
              <Input id="nif" type="text" name="nif" defaultValue={company?.nif || ''} />
            </div>

            <div>
              <Label htmlFor="siret">Autre numéro légal (SIRET…)</Label>
              <Input id="siret" type="text" name="siret" defaultValue={company?.siret || ''} placeholder="123 456 789 00012" />
            </div>

            <div>
              <Label htmlFor="bankAccountName">Intitulé du compte bancaire</Label>
              <Input id="bankAccountName" type="text" name="bankAccountName" defaultValue={company?.bankAccountName || ''} placeholder="Nom du titulaire du compte" />
            </div>

            <div>
              <Label htmlFor="iban">Numéro du compte bancaire (ou IBAN)</Label>
              <Input id="iban" type="text" name="iban" defaultValue={company?.iban || ''} placeholder="00011 05001 12000221894 23 USD" />
            </div>

            <div>
              <Label htmlFor="currency">Devise de facturation</Label>
              <Select id="currency" name="currency" defaultValue={company?.currency || 'CDF'}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
              </Select>
            </div>

            <div>
              <Label htmlFor="defaultTaxRate">Taux de TVA par défaut (%)</Label>
              <Input id="defaultTaxRate" type="number" name="defaultTaxRate" min="0" max="100" step="0.01" defaultValue={company?.defaultTaxRate ?? 16} />
            </div>

            <div className="rounded-control border border-line bg-canvas p-4 md:col-span-2">
              <Checkbox name="taxEnabled" defaultChecked={company?.taxEnabled ?? true} label="Appliquer la TVA sur les factures" />
              <p className="mt-1.5 pl-6 text-[0.85rem] text-muted">
                Décochée, les nouvelles factures (y compris celles des devis et des abonnements) sont établies sans TVA.
                Les factures déjà enregistrées gardent leur TVA.
              </p>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="proformaTemplate">Présentation de la facture proforma</Label>
              <Select id="proformaTemplate" name="proformaTemplate" defaultValue={company?.proformaTemplate || 'CLASSIC'}>
                <option value="CLASSIC">Classique</option>
                <option value="BANNER">Bandeau et cachet (coordonnées en tête, tableau noir, cachet, pied de page noir)</option>
              </Select>
              <p className="mt-1.5 text-[0.85rem] text-muted">
                S&apos;applique aux factures encore en brouillon, imprimées comme proforma. Les factures validées gardent la présentation classique.
              </p>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="invoiceNotes">Mentions légales (Pied de facture)</Label>
              <Textarea id="invoiceNotes" name="invoiceNotes" rows={2} className="min-h-0" defaultValue={company?.invoiceNotes || ''} placeholder="Paiement exigible à réception.&#10;TVA non applicable, art. 293 B du CGI." />
            </div>

            <div className="flex justify-end md:col-span-2">
              <SaveCompanyButton />
            </div>
          </CompanySettingsForm>
        </Card>

        {/* Rôles */}
        <Card>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[1.1rem] font-bold">Rôles & Permissions (RBAC)</h2>
            <CreateDialog label="Nouveau rôle" variant="outline">
              <form action={createRole}>
                <Field label="Nom du rôle" htmlFor="role-name">
                  <Input id="role-name" type="text" name="name" placeholder="Ex: COMPTABLE" required />
                </Field>
                <FormActions>
                  <Button type="submit">Créer le rôle</Button>
                </FormActions>
              </form>
            </CreateDialog>
          </div>

          <Table>
            <THead>
              <tr>
                <Th>Nom du Rôle</Th>
                <Th>Action</Th>
              </tr>
            </THead>
            <TBody>
              {roles.map(role => (
                <Tr key={role.id}>
                  <Td>
                    <span className="rounded-md bg-primary-light px-3 py-1 font-mono text-[0.9rem] font-semibold text-primary-dark">
                      {role.name}
                    </span>
                  </Td>
                  <Td>
                    <ButtonLink href={`/settings/roles/${role.id}`} variant="outline" size="sm">
                      Gérer les permissions →
                    </ButtonLink>
                  </Td>
                </Tr>
              ))}
              {roles.length === 0 && <EmptyRow colSpan={2}>Aucun rôle créé.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </div>
    </div>
  )
}
