import { RevenueBarChart, StatusDonutChart } from "@/components/Charts";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LandingPage from "@/components/LandingPage";
import { getDictionary } from "@/lib/i18n/getDictionary";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);
  const companyId = (session?.user as any)?.companyId;

  if (!companyId) {
    return <LandingPage />;
  }

  const { dict } = await getDictionary();

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  const hasPharmacy = company?.activeModules.includes('PHARMACY');
  const hasSales = company?.activeModules.includes('SALES');
  const hasFinance = company?.activeModules.includes('FINANCE');
  const hasInventory = company?.activeModules.includes('INVENTORY') || company?.activeModules.includes('PHARMACY') || company?.activeModules.includes('RETAIL');

  // --- REQUÊTES BASE DE DONNÉES SÉCURISÉES ---

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  
  const quotesCount = await prisma.quotation.count({
    where: { companyId, createdAt: { gte: startOfMonth } }
  });

  const paidInvoices = await prisma.invoice.findMany({
    where: { companyId, status: 'PAID' },
    select: { total: true }
  });
  const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);

  const pendingInvoices = await prisma.invoice.findMany({
    where: { companyId, status: 'SENT' },
    select: { total: true }
  });
  const pendingRevenue = pendingInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const pendingInvoicesCount = pendingInvoices.length;

  const customersCount = await prisma.customer.count({
    where: { companyId }
  });

  const quotesGrouped = await prisma.quotation.groupBy({
    by: ['status'],
    where: { companyId },
    _count: { id: true }
  });

  const statusColors: Record<string, string> = {
    'ACCEPTED': '#10b981',
    'DRAFT': '#f59e0b',
    'SENT': '#3b82f6',
    'REJECTED': '#ef4444'
  };
  
  const statusLabels: Record<string, string> = {
    'ACCEPTED': dict.status.accepted,
    'DRAFT': dict.status.draft,
    'SENT': dict.status.sent,
    'REJECTED': dict.status.rejected
  };

  const pieData = quotesGrouped.map(group => ({
    name: statusLabels[group.status] || group.status,
    value: group._count.id,
    color: statusColors[group.status] || '#9ca3af'
  }));

  if (pieData.length === 0) {
    pieData.push({ name: dict.status.none, value: 1, color: '#e2e8f0' });
  }

  const recentQuotes = await prisma.quotation.findMany({
    where: { companyId },
    take: 3,
    orderBy: { createdAt: 'desc' },
    include: { customer: true }
  });

  const lowStockProducts = await prisma.product.findMany({
    where: { companyId, stock: { lt: 10 } },
    take: 3,
    orderBy: { stock: 'asc' }
  });

  // 8. Fake data for the Revenue Bar Chart (7 last days) as we don't have enough daily data
  const barData = [
    { name: 'Lun', revenus: totalRevenue * 0.1 },
    { name: 'Mar', revenus: totalRevenue * 0.15 },
    { name: 'Mer', revenus: totalRevenue * 0.2 },
    { name: 'Jeu', revenus: totalRevenue * 0.1 },
    { name: 'Ven', revenus: totalRevenue * 0.25 },
    { name: 'Sam', revenus: totalRevenue * 0.1 },
    { name: 'Dim', revenus: totalRevenue * 0.1 },
  ];

  // UI Helpers
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div>
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {dict.dashboard.title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.dashboard.subtitle}</p>
      </div>

      <div className="dashboard-grid">
        {hasSales && (
          <div className="card stat-card">
            <div className="stat-card-header">
              <span className="stat-card-title">{dict.dashboard.quotesOfMonth}</span>
            </div>
            <div className="stat-value">{quotesCount}</div>
            <div className="stat-card-bar" style={{ backgroundColor: '#3b82f6' }}></div>
          </div>
        )}
        {hasFinance && (
          <>
            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">{dict.dashboard.collectedRevenue}</span>
              </div>
              <div className="stat-value">{formatCurrency(totalRevenue)}</div>
              <div className="stat-card-bar" style={{ backgroundColor: '#10b981' }}></div>
            </div>
            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">{dict.dashboard.pendingInvoices}</span>
              </div>
              <div className="stat-value">{pendingInvoicesCount} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>({formatCurrency(pendingRevenue)})</span></div>
              <div className="stat-card-bar" style={{ backgroundColor: '#f59e0b' }}></div>
            </div>
          </>
        )}
        {(hasSales || hasFinance) && (
          <div className="card stat-card">
            <div className="stat-card-header">
              <span className="stat-card-title">{dict.dashboard.totalCustomers}</span>
            </div>
            <div className="stat-value">{customersCount}</div>
            <div className="stat-card-bar" style={{ backgroundColor: '#8b5cf6' }}></div>
          </div>
        )}
        {!hasSales && !hasFinance && (
           <div className="card stat-card" style={{ gridColumn: '1 / -1', padding: '2rem', textAlign: 'center', backgroundColor: '#f8fafc', border: '1px dashed var(--border-color)' }}>
              <h3 style={{ color: 'var(--text-secondary)' }}>{dict.dashboard.welcomeTitle}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>{dict.dashboard.welcomeSubtitle}</p>
           </div>
        )}
      </div>

      {(hasSales || hasFinance) && (
        <div className="charts-grid">
          <RevenueBarChart data={barData} />
          <StatusDonutChart data={pieData} />
        </div>
      )}

      <div className="data-grid">
        {hasSales && (
          <div className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', fontWeight: 600 }}>{dict.dashboard.latestQuotes}</h2>
            {recentQuotes.length > 0 ? (
              <table className="erp-table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: 'transparent', padding: '0.75rem 0', color: '#94a3b8' }}>{dict.dashboard.tableClient}</th>
                    <th style={{ backgroundColor: 'transparent', padding: '0.75rem 0', color: '#94a3b8' }}>{dict.dashboard.tableRef}</th>
                    <th style={{ backgroundColor: 'transparent', padding: '0.75rem 0', color: '#94a3b8' }}>{dict.dashboard.tableAmount}</th>
                    <th style={{ backgroundColor: 'transparent', padding: '0.75rem 0', color: '#94a3b8' }}>{dict.dashboard.tableStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentQuotes.map((quote, idx) => {
                    const isLast = idx === recentQuotes.length - 1;
                    const borderStyle = isLast ? { borderBottom: 'none' } : {};
                    return (
                      <tr key={quote.id}>
                        <td style={{ padding: '1rem 0', fontWeight: 500, ...borderStyle }}>{quote.customer?.name || 'Inconnu'}</td>
                        <td style={{ padding: '1rem 0', color: 'var(--text-secondary)', ...borderStyle }}>{quote.reference}</td>
                        <td style={{ padding: '1rem 0', fontWeight: 500, ...borderStyle }}>{formatCurrency(quote.total)}</td>
                        <td style={{ padding: '1rem 0', ...borderStyle }}>
                          <span className={`badge ${quote.status === 'ACCEPTED' ? 'badge-success' : quote.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                            {statusLabels[quote.status] || quote.status}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            ) : (
               <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.dashboard.noRecentQuotes}</p>
            )}
          </div>
        )}

        {(hasInventory || company?.activeModules.includes('PHARMACY') || company?.activeModules.includes('RETAIL')) && (
          <div className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', fontWeight: 600 }}>{dict.dashboard.stockAlerts}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {lowStockProducts.length > 0 ? lowStockProducts.map((product, idx) => (
                <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: idx !== lowStockProducts.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: idx !== lowStockProducts.length - 1 ? '1.5rem' : '0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{product.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{dict.dashboard.ref} {product.reference || 'N/A'}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: product.stock === 0 ? '#991b1b' : '#92400e' }}>
                      {product.stock}
                    </span>
                    <span className={`badge ${product.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                      {product.stock === 0 ? dict.dashboard.outOfStock : dict.dashboard.lowStock}
                    </span>
                  </div>
                </div>
              )) : (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.dashboard.noLowStock}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
