import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Badge, ButtonLink, Card, PageHeader, Table, THead, TBody, Tr, Th, Td } from "@/components/ui"
import { StatCard, StatGrid } from "@/components/dashboard/StatCard"
import { redirect } from "next/navigation"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"
import EditCustomerButton from "@/components/customers/EditCustomerButton"

export default async function CustomerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const currency = await getCompanyCurrency()
  const { id } = await params
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      quotations: { orderBy: { createdAt: 'desc' } },
      invoices: { orderBy: { createdAt: 'desc' } },
      prescriptions: { orderBy: { createdAt: 'desc' } },
    }
  })

  // Sécurité : la fiche n'appartient pas à cette entreprise
  if (!customer || customer.companyId !== companyId) {
    redirect('/retail/customers')
  }

  const formatCurrency = (amount: number) =>
    formatMoney(amount, currency)

  const totalRevenue = customer.invoices
    .filter(inv => inv.status === 'PAID')
    .reduce((sum, inv) => sum + inv.total, 0)

  const statusLabels: Record<string, string> = {
    DRAFT: 'Brouillon', SENT: 'Envoyé', ACCEPTED: 'Accepté', REJECTED: 'Refusé',
    PAID: 'Payé', CANCELLED: 'Annulé'
  }

  const info: [string, string][] = [
    ['Email', customer.email || 'Non renseigné'],
    ['Téléphone', customer.phone || 'Non renseigné'],
    ['Client depuis', new Date(customer.createdAt).toLocaleDateString('fr-FR')],
  ]

  return (
    <div>
      <PageHeader
        back={{ href: "/retail/customers", label: "Retour aux Clients" }}
        title={<>Fiche : <span className="text-primary">{customer.name}</span></>}
        actions={<>
          <EditCustomerButton customer={customer} currency={currency} creditLimit />
          <ButtonLink href={`/sales/quotes/new?customerId=${customer.id}`}>+ Créer un devis</ButtonLink>
        </>}
      />

      <StatGrid>
        <StatCard title="Devis émis" value={customer.quotations.length} color="#3b82f6" />
        <StatCard title="Factures" value={customer.invoices.length} color="#f59e0b" />
        <StatCard title="CA réalisé" value={formatCurrency(totalRevenue)} color="#10b981" valueClassName="md:text-[1.4rem]" />
        <StatCard title="Plafond crédit" value={formatCurrency(customer.creditLimit)} color="#8b5cf6" valueClassName="md:text-[1.4rem]" />
      </StatGrid>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Informations */}
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Informations de contact</h2>
          <dl className="flex flex-col gap-4">
            {info.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
                <dt className="shrink-0 text-muted sm:w-[120px]">{label}</dt>
                <dd className="font-medium break-all">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Derniers Devis */}
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Derniers Devis</h2>
          {customer.quotations.length === 0 ? (
            <p className="text-[0.9rem] text-muted">Aucun devis pour ce client.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {customer.quotations.slice(0, 5).map(q => (
                <div key={q.id} className="flex items-center justify-between gap-3 rounded-lg bg-canvas p-3">
                  <div>
                    <div className="text-[0.9rem] font-semibold">{q.reference}</div>
                    <div className="text-[0.8rem] text-muted">{new Date(q.createdAt).toLocaleDateString('fr-FR')}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="font-semibold whitespace-nowrap">{formatCurrency(q.total)} HT</div>
                    <Badge tone={q.status === 'ACCEPTED' ? 'success' : q.status === 'REJECTED' ? 'danger' : q.status === 'SENT' ? 'info' : 'warning'}>
                      {statusLabels[q.status] || q.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Factures */}
        <Card className="min-w-0 lg:col-span-2">
          <h2 className="mb-6 text-[1.1rem] font-bold">Factures</h2>
          {customer.invoices.length === 0 ? (
            <p className="text-[0.9rem] text-muted">Aucune facture pour ce client.</p>
          ) : (
            <Table>
              <THead>
                <tr>
                  <Th>Référence</Th>
                  <Th>Montant</Th>
                  <Th>Statut</Th>
                  <Th>Date</Th>
                </tr>
              </THead>
              <TBody>
                {customer.invoices.map(inv => (
                  <Tr key={inv.id}>
                    <Td className="font-semibold whitespace-nowrap">{inv.reference}</Td>
                    <Td className="whitespace-nowrap">{formatCurrency(inv.total)}</Td>
                    <Td>
                      <Badge tone={inv.status === 'PAID' ? 'success' : inv.status === 'CANCELLED' ? 'danger' : 'warning'}>
                        {statusLabels[inv.status] || inv.status}
                      </Badge>
                    </Td>
                    <Td className="whitespace-nowrap text-muted">{new Date(inv.createdAt).toLocaleDateString('fr-FR')}</Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  )
}
