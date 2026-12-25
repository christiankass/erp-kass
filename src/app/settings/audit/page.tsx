import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Badge, Card, EmptyState, PageHeader, Table, THead, TBody, Tr, Th, Td } from "@/components/ui"

export default async function AuditLogsPage() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId

  if (!companyId) {
    redirect('/auth/signin')
  }

  // Vérifier si l'utilisateur est admin ou a les droits (pour l'instant on affiche pour tous ceux de l'entreprise)
  const logs = await prisma.auditLog.findMany({
    where: { user: { companyId } },
    orderBy: { createdAt: 'desc' },
    take: 100, // On limite aux 100 derniers pour la performance
    include: { user: { select: { name: true, email: true } } }
  })

  return (
    <div>
      <PageHeader title="Logs d'Audit & Traçabilité" subtitle="Historique des actions critiques (Pharmacie et système)" />

      <Card>
        {logs.length === 0 ? (
          <EmptyState title="Aucun log d'audit enregistré pour le moment." />
        ) : (
          <Table>
            <THead>
              <tr>
                <Th>Date & Heure</Th>
                <Th>Utilisateur</Th>
                <Th>Action</Th>
                <Th>Détails</Th>
                <Th>IP / Source</Th>
              </tr>
            </THead>
            <TBody>
              {logs.map((log) => (
                <Tr key={log.id}>
                  <Td className="whitespace-nowrap">
                    <span className="block font-medium">{new Date(log.createdAt).toLocaleDateString('fr-FR')}</span>
                    <span className="text-[0.8rem] text-muted">{new Date(log.createdAt).toLocaleTimeString('fr-FR')}</span>
                  </Td>
                  <Td>
                    <span className="block font-medium">{log.user?.name || 'Utilisateur inconnu'}</span>
                    <span className="text-[0.8rem] text-muted">{log.user?.email}</span>
                  </Td>
                  <Td>
                    <Badge tone="neutral">{log.action}</Badge>
                  </Td>
                  <Td className="max-w-[300px] truncate">{log.details || '-'}</Td>
                  <Td className="text-[0.85rem] text-muted">Locale</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  )
}
