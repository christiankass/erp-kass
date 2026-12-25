import { getLeads, createLead, convertLeadToCustomer } from "@/app/sales-actions"
import { Badge, Button, Card, Input, Label, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"

const statusColors: Record<string, { tone: BadgeTone; label: string }> = {
  NEW:       { tone: 'info', label: 'Nouveau' },
  QUALIFIED: { tone: 'success', label: 'Qualifié' },
  LOST:      { tone: 'danger', label: 'Perdu' },
}

export default async function LeadsPage() {
  const leads = await getLeads()

  return (
    <div>
      <PageHeader title="Prospects (CRM)" subtitle="Gérez vos opportunités commerciales" />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_320px]">
        <Card className="min-w-0">
          <h2 className="mb-6 text-[1.1rem] font-bold">Liste des prospects ({leads.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>Contact</Th>
                <Th>Entreprise</Th>
                <Th>Email / Tél.</Th>
                <Th>Statut</Th>
                <Th>Action</Th>
              </tr>
            </THead>
            <TBody>
              {leads.map(lead => {
                const s = statusColors[lead.status] || { tone: 'neutral' as const, label: lead.status }
                return (
                  <Tr key={lead.id}>
                    <Td className="font-semibold">{lead.name}</Td>
                    <Td className="text-muted">{lead.companyName || '—'}</Td>
                    <Td>
                      <div className="text-[0.9rem]">{lead.email || '—'}</div>
                      <div className="text-[0.8rem] text-muted">{lead.phone || ''}</div>
                    </Td>
                    <Td><Badge tone={s.tone} dot={false}>{s.label}</Badge></Td>
                    <Td>
                      {lead.status === 'NEW' && (
                        <form action={async () => { "use server"; await convertLeadToCustomer(lead.id) }}>
                          <Button type="submit" size="sm" variant="primary-soft">→ Convertir</Button>
                        </form>
                      )}
                      {lead.status === 'QUALIFIED' && (
                        <span className="text-[0.8rem] font-semibold whitespace-nowrap text-green-800">✓ Client</span>
                      )}
                    </Td>
                  </Tr>
                )
              })}
              {leads.length === 0 && <EmptyRow colSpan={5}>Aucun prospect. Ajoutez-en un ci-contre.</EmptyRow>}
            </TBody>
          </Table>
        </Card>

        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Nouveau Prospect</h2>
          <form action={createLead} className="flex flex-col gap-4">
            <div>
              <Label htmlFor="lead-name">Nom du contact *</Label>
              <Input id="lead-name" type="text" name="name" placeholder="Jean Martin" required />
            </div>
            <div>
              <Label htmlFor="lead-company">Nom de l&apos;entreprise</Label>
              <Input id="lead-company" type="text" name="companyName" placeholder="Entreprise SARL" />
            </div>
            <div>
              <Label htmlFor="lead-email">Email</Label>
              <Input id="lead-email" type="email" name="email" placeholder="jean@entreprise.com" />
            </div>
            <div>
              <Label htmlFor="lead-phone">Téléphone</Label>
              <Input id="lead-phone" type="tel" name="phone" placeholder="+243 XX XXX XXXX" />
            </div>
            <Button type="submit" className="mt-2 w-full">Ajouter le prospect</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
