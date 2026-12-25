import { Badge, Button, Card, Field, Input, PageHeader, Select, SplitLayout, Table, Textarea, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { getSalaryAdvances, requestSalaryAdvance, updateAdvanceStatus, getEmployees } from "@/app/hr-actions"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function AdvancesPage() {
  const currency = await getCompanyCurrency()
  const advances = await getSalaryAdvances()
  const employees = await getEmployees()

  const formatCurrency = (amount: number) => {
    return formatMoney(amount, currency, 0)
  }

  return (
    <div>
      <PageHeader title="Avances sur Salaire" subtitle="Gestion des demandes de prêts et d'avances sur salaire" />

      <SplitLayout
        asideWidth="350px"
        aside={
          /* Formulaire de demande */
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">Nouvelle Demande</h2>
            <form action={requestSalaryAdvance}>
              <Field label="Employé *" htmlFor="adv-emp">
                <Select id="adv-emp" name="employeeId" required>
                  <option value="">Sélectionner un employé...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </Select>
              </Field>
              <Field label={`Montant demandé (${currency}) *`} htmlFor="adv-amount">
                <Input id="adv-amount" type="number" name="amount" placeholder="Ex: 500" required min="1" step="10" />
              </Field>
              <Field label="Motif de la demande" htmlFor="adv-reason">
                <Textarea id="adv-reason" name="reason" placeholder="Raison de l'avance (optionnel)..." rows={3} />
              </Field>
              <Button type="submit" className="w-full">Soumettre la demande</Button>
            </form>
          </Card>
        }
      >
        {/* Liste des demandes */}
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Historique des demandes</h2>
          <Table>
            <THead>
              <tr>
                <Th>Employé</Th>
                <Th>Date</Th>
                <Th>Montant</Th>
                <Th>Motif</Th>
                <Th>Statut</Th>
                <Th>Action</Th>
              </tr>
            </THead>
            <TBody>
              {advances.map(adv => (
                <Tr key={adv.id}>
                  <Td className="font-semibold">{adv.employee.firstName} {adv.employee.lastName}</Td>
                  <Td className="whitespace-nowrap">{adv.requestDate.toLocaleDateString('fr-FR')}</Td>
                  <Td className="font-bold whitespace-nowrap">{formatCurrency(adv.amount)}</Td>
                  <Td className="text-muted">{adv.reason || '—'}</Td>
                  <Td>
                    <Badge tone={adv.status === 'APPROVED' ? 'success' : adv.status === 'REJECTED' ? 'danger' : adv.status === 'PAID_BACK' ? 'info' : 'warning'}>
                      {adv.status === 'PENDING' ? 'EN ATTENTE' : adv.status === 'APPROVED' ? 'APPROUVÉE' : adv.status === 'REJECTED' ? 'REJETÉE' : 'REMBOURSÉE'}
                    </Badge>
                  </Td>
                  <Td>
                    {adv.status === 'PENDING' ? (
                      <div className="flex gap-2">
                        <form action={async () => { "use server"; await updateAdvanceStatus(adv.id, 'APPROVED') }}>
                          <Button type="submit" variant="success-soft" size="sm" aria-label="Approuver">✓</Button>
                        </form>
                        <form action={async () => { "use server"; await updateAdvanceStatus(adv.id, 'REJECTED') }}>
                          <Button type="submit" variant="danger-soft" size="sm" aria-label="Rejeter">✕</Button>
                        </form>
                      </div>
                    ) : (
                      <span className="text-[0.85rem] text-muted">Verrouillé</span>
                    )}
                  </Td>
                </Tr>
              ))}
              {advances.length === 0 && <EmptyRow colSpan={6}>Aucune demande d&apos;avance enregistrée.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
