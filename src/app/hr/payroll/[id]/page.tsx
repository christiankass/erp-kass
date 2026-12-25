import { getPayslipById, updatePayslip, markPayslipAsPaid } from "@/app/hr-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { getCompanyLogoUrl } from "@/lib/company-logo"
import { notFound } from "next/navigation"
import { Alert, Badge, Button, Card, Field, Input, PageHeader, SplitLayout } from "@/components/ui"
import { DocumentFooter, DocumentHeader, DocumentLabel, DocTable, DocTd, DocTh, DocumentSheet, TotalRow, TotalsBox } from "@/components/documents/Document"
import PrintButton from "@/components/PrintButton"
import { formatMoney } from "@/lib/invoicing"

export default async function PayslipDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const payslip = await getPayslipById(resolvedParams.id)
  const [company, logoUrl] = await Promise.all([getCompanyInfo(), getCompanyLogoUrl()])
  
  if (!payslip || !company) notFound()
  const currency = company.currency || 'CDF'

  const formatCurrency = (amount: number) => {
    return formatMoney(amount, currency)
  }

  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]

  const isPaid = payslip.status === 'PAID'

  return (
    <div>
      <PageHeader
        className="print:hidden"
        back={{ href: "/hr/payroll", label: "Retour" }}
        title={<span className="flex flex-wrap items-center gap-3">Fiche de paie - {payslip.employee.firstName} {payslip.employee.lastName} <Badge tone={isPaid ? 'success' : 'warning'}>{isPaid ? 'PAYÉ' : 'BROUILLON'}</Badge></span>}
        actions={<>
          {payslip.status === 'DRAFT' && (
            <form action={async () => { "use server"; await markPayslipAsPaid(payslip.id) }}>
              <Button type="submit">Valider & Payer</Button>
            </form>
          )}
          <PrintButton />
        </>}
      />

      <SplitLayout
        asideWidth="300px"
        className="print:block"
        aside={
          /* Panneau d'édition (caché à l'impression) */
          <Card className="print:hidden">
            <h3 className="mb-4 text-[1.05rem] font-bold">Ajustements du mois</h3>
            {isPaid ? (
              <Alert tone="success">Cette fiche de paie a été validée et ne peut plus être modifiée.</Alert>
            ) : (
              <form action={updatePayslip}>
                <input type="hidden" name="id" value={payslip.id} />
                <Field label={<span className="text-emerald-600">Primes & Avantages ({currency})</span>} htmlFor="ps-bonuses" hint="Ex: Prime d'ancienneté, transport...">
                  <Input id="ps-bonuses" type="number" name="bonuses" defaultValue={payslip.bonuses} min="0" step="0.01" />
                </Field>
                <Field label={<span className="text-red-500">Déductions & Avances ({currency})</span>} htmlFor="ps-deductions" hint="Ex: Absences non rémunérées...">
                  <Input id="ps-deductions" type="number" name="deductions" defaultValue={payslip.deductions} min="0" step="0.01" />
                </Field>
                <Button type="submit" className="w-full">Mettre à jour la fiche</Button>
              </form>
            )}
          </Card>
        }
      >
        {/* Document A4 (fiche de paie) */}
        <DocumentSheet className="max-w-none text-ink lg:min-h-[1050px]">
          <DocumentHeader
            title="BULLETIN DE SALAIRE"
            meta={<span className="font-semibold text-ink">Période : {monthNames[payslip.month - 1]} {payslip.year}</span>}
            company={{ name: company.name, address: company.address, legal: company.siret ? [`SIRET : ${company.siret}`] : [] , logoUrl }}
          />

          <div className="mb-8 flex flex-wrap justify-between gap-6 rounded-lg bg-slate-50 p-6 md:mb-12">
            <div>
              <DocumentLabel>Employé</DocumentLabel>
              <div className="text-[1.1rem] font-bold">{payslip.employee.firstName} {payslip.employee.lastName}</div>
              <div className="mt-1 text-slate-600">{payslip.employee.position || 'Poste non renseigné'}</div>
              <div className="mt-1 text-slate-600">Contrat : {payslip.employee.contractType || 'CDI'}</div>
            </div>
            <div className="sm:text-right">
              <DocumentLabel>Embauche</DocumentLabel>
              <div className="font-medium">{payslip.employee.hireDate.toLocaleDateString('fr-FR')}</div>
            </div>
          </div>

          <DocTable>
            <thead>
              <tr>
                <DocTh align="left">DÉSIGNATION</DocTh>
                <DocTh>BASE</DocTh>
                <DocTh>GAINS</DocTh>
                <DocTh>RETENUES</DocTh>
              </tr>
            </thead>
            <tbody>
              <tr>
                <DocTd align="left" className="font-medium text-ink">Salaire de Base Brut</DocTd>
                <DocTd>-</DocTd>
                <DocTd>{formatCurrency(payslip.baseSalary)}</DocTd>
                <DocTd>-</DocTd>
              </tr>
              {payslip.bonuses > 0 && (
                <tr>
                  <DocTd align="left" className="font-medium text-ink">Primes & Gratifications</DocTd>
                  <DocTd>-</DocTd>
                  <DocTd className="text-emerald-500">{formatCurrency(payslip.bonuses)}</DocTd>
                  <DocTd>-</DocTd>
                </tr>
              )}
              {payslip.deductions > 0 && (
                <tr>
                  <DocTd align="left" className="font-medium text-ink">Retenues (Absences, Avances...)</DocTd>
                  <DocTd>-</DocTd>
                  <DocTd>-</DocTd>
                  <DocTd className="text-red-500">{formatCurrency(payslip.deductions)}</DocTd>
                </tr>
              )}
            </tbody>
          </DocTable>

          <TotalsBox>
            <div className="rounded-lg bg-slate-50 p-6">
              <TotalRow label="Total Brut" value={<span className="font-semibold text-ink">{formatCurrency(payslip.baseSalary + payslip.bonuses)}</span>} />
              <TotalRow label="Total Retenues" value={<span className="font-semibold text-red-500">{formatCurrency(payslip.deductions)}</span>} />
              <TotalRow variant="grand" label="NET À PAYER" value={formatCurrency(payslip.netSalary)} />
            </div>
          </TotalsBox>

          <DocumentFooter>
            <p>Dans votre intérêt et pour vous aider à faire valoir vos droits, conservez ce bulletin de paie sans limitation de durée.</p>
          </DocumentFooter>
        </DocumentSheet>
      </SplitLayout>
    </div>
  )
}
