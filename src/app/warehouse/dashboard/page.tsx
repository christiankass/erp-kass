import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { StatCard, StatGrid, PanelGrid, DashboardHeader, ListCard, ListRow } from "@/components/dashboard/StatCard"
import { Badge, ButtonLink, Card, CardHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"

export const dynamic = "force-dynamic"

export default async function WarehouseDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  const { dict } = await getDictionary()

  if (!companyId) return <div>{dict.warehouse.pleaseReconnect}</div>

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Mouvements du jour
  const todaysMovements = await prisma.inventoryTransaction.count({
    where: { product: { companyId }, createdAt: { gte: today } }
  })

  // Produits en rupture de stock globalement
  const lowStockProducts = await prisma.product.findMany({
    where: { companyId, stock: { lt: 10 }, type: 'GOODS' },
    take: 5,
    orderBy: { stock: 'asc' }
  })

  // Répartition par emplacements (simplifié)
  const locationsCount = await prisma.location.count({
    where: { companyId }
  })

  // Dernières transactions
  const recentTransactions = await prisma.inventoryTransaction.findMany({
    where: { product: { companyId } },
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { product: true, fromLocation: true, toLocation: true }
  })

  return (
    <div>
      <DashboardHeader title={dict.warehouse.dashboardTitle} subtitle={dict.warehouse.dashboardSubtitle} />

      <StatGrid>
        <StatCard title={dict.warehouse.todaysMovements} value={`${todaysMovements} ${dict.warehouse.flux}`} color="#10b981" />
        <StatCard title={dict.warehouse.outOfStock} value={lowStockProducts.length} color="#f59e0b" valueClassName={lowStockProducts.length > 0 ? "text-orange-600" : undefined} />
        <StatCard title={dict.warehouse.locations} value={locationsCount} color="#3b82f6" />
      </StatGrid>

      <PanelGrid>
        <Card className="min-w-0">
          <CardHeader
            title={<span className="text-sky-700">{dict.warehouse.recentMovements}</span>}
            actions={<ButtonLink href="/inventory/transactions" variant="outline" size="sm">{dict.warehouse.viewAll}</ButtonLink>}
            className="items-center"
          />
          <Table>
            <THead>
              <tr>
                <Th>{dict.warehouse.tableProduct}</Th>
                <Th>{dict.warehouse.tableType}</Th>
                <Th>{dict.warehouse.tableQty}</Th>
                <Th>{dict.warehouse.tableSourceDest}</Th>
              </tr>
            </THead>
            <TBody>
              {recentTransactions.map(tx => (
                <Tr key={tx.id}>
                  <Td className="font-semibold">{tx.product.name}</Td>
                  <Td>
                    <Badge tone={tx.type === 'IN' ? 'success' : tx.type === 'OUT' ? 'danger' : 'warning'}>{tx.type}</Badge>
                  </Td>
                  <Td>{tx.quantity}</Td>
                  <Td>
                    {tx.fromLocation ? tx.fromLocation.name : dict.warehouse.newStock} ➔ {tx.toLocation ? tx.toLocation.name : dict.warehouse.out}
                  </Td>
                </Tr>
              ))}
              {recentTransactions.length === 0 && (
                <EmptyRow colSpan={4}>{dict.warehouse.noRecentMovements}</EmptyRow>
              )}
            </TBody>
          </Table>
        </Card>

        <ListCard title={dict.warehouse.globalOutOfStock} empty={dict.warehouse.noOutOfStock} isEmpty={lowStockProducts.length === 0}>
          {lowStockProducts.map(p => (
            <ListRow
              key={p.id}
              primary={p.name}
              secondary={`${dict.warehouse.ref} ${p.reference || '-'}`}
              right={
                <span className={cn("text-[0.9rem] font-semibold whitespace-nowrap", p.stock === 0 ? "text-red-600" : "text-orange-600")}>
                  {p.stock} {dict.warehouse.remaining}
                </span>
              }
            />
          ))}
        </ListCard>
      </PanelGrid>
    </div>
  )
}
