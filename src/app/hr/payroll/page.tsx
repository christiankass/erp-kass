import { getPayslips, generateMonthlyPayroll } from "@/app/hr-actions"
import { FileText } from "lucide-react"
import { Badge, Button, ButtonLink, Card, CardHeader, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function PayrollPage({ searchParams }: { searchParams: Promise<{ m?: string, y?: string }> }) {
  const currency = await getCompanyCurrency()
  const resolvedSearchParams = await searchParams;
  const currentDate = new Date()
  const currentMonth = resolvedSearchParams.m ? parseInt(resolvedSearchParams.m) : currentDate.getMonth() + 1
  const currentYear = resolvedSearchParams.y ? parseInt(resolvedSearchParams.y) : currentDate.getFullYear()

  const payslips = await getPayslips(currentMonth, currentYear)

  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]

  const formatCurrency = (amount: number) => {
    return formatMoney(amount, currency, 0)
  }

  const prev = `/hr/payroll?m=${currentMonth === 1 ? 12 : currentMonth - 1}&y=${currentMonth === 1 ? currentYear - 1 : currentYear}`
  const next = `/hr/payroll?m=${currentMonth === 12 ? 1 : currentMonth + 1}&y=${currentMonth === 12 ? currentYear + 1 : currentYear}`

  return (
    <div>
      <PageHeader
        title="Paie & Salaires"
        subtitle="Gestion des bulletins de paie de vos collaborateurs"
        actions={
          <form action={async () => { "use server"; await generateMonthlyPayroll(currentMonth, currentYear) }}>
            <Button type="submit">
              <FileText size={18} />
              Générer les Fiches ({monthNames[currentMonth - 1]})
            </Button>
          </form>
        }
      />

      <Card>
        <CardHeader
          className="mb-6 items-center"
          title={<span className="text-[1.1rem] font-bold">Fiches de paie - {monthNames[currentMonth - 1]} {currentYear}</span>}
          actions={<>
            <ButtonLink href={prev} variant="outline" size="sm">Mois Précédent</ButtonLink>
            <ButtonLink href={next} variant="outline" size="sm">Mois Suivant</ButtonLink>
          </>}
        />

        <Table>
          <THead>
            <tr>
              <Th>Employé</Th>
              <Th>Salaire de Base</Th>
              <Th>Primes</Th>
              <Th>Déductions</Th>
              <Th>Net à Payer</Th>
              <Th>Statut</Th>
              <Th>Actions</Th>
            </tr>
          </THead>
          <TBody>
            {payslips.map(p => (
              <Tr key={p.id}>
                <Td className="font-semibold">{p.employee.firstName} {p.employee.lastName}</Td>
                <Td className="whitespace-nowrap">{formatCurrency(p.baseSalary)}</Td>
                <Td className="whitespace-nowrap text-emerald-500">{p.bonuses > 0 ? `+${formatCurrency(p.bonuses)}` : '-'}</Td>
                <Td className="whitespace-nowrap text-red-500">{p.deductions > 0 ? `-${formatCurrency(p.deductions)}` : '-'}</Td>
                <Td className="text-[1.05rem] font-bold whitespace-nowrap">{formatCurrency(p.netSalary)}</Td>
                <Td>
                  <Badge tone={p.status === 'PAID' ? 'success' : 'warning'}>{p.status === 'PAID' ? 'PAYÉ' : 'BROUILLON'}</Badge>
                </Td>
                <Td>
                  <ButtonLink href={`/hr/payroll/${p.id}`} variant="outline" size="sm" className="whitespace-nowrap">Éditer / PDF →</ButtonLink>
                </Td>
              </Tr>
            ))}
            {payslips.length === 0 && (
              <EmptyRow colSpan={7}>
                Aucune fiche de paie générée pour {monthNames[currentMonth - 1]} {currentYear}.<br/>
                Cliquez sur &quot;Générer les Fiches&quot; pour préparer la paie de ce mois.
              </EmptyRow>
            )}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
