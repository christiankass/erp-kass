import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function CustomerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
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
    redirect('/pharmacy/patients')
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)

  const totalRevenue = customer.invoices
    .filter(inv => inv.status === 'PAID')
    .reduce((sum, inv) => sum + inv.total, 0)

  const statusLabels: Record<string, string> = {
    DRAFT: 'Brouillon', SENT: 'Envoyé', ACCEPTED: 'Accepté', REJECTED: 'Refusé',
    PAID: 'Payé', CANCELLED: 'Annulé'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Link href="/pharmacy/patients" style={{ color: 'var(--primary-color)', textDecoration: 'none', marginBottom: '0.5rem', display: 'inline-block', fontSize: '0.875rem', fontWeight: 600 }}>
            ← Retour aux Patients
          </Link>
          <h1 className="page-title">Dossier : <span style={{ color: 'var(--primary-color)' }}>{customer.name}</span></h1>
        </div>
        <Link href={`/sales/quotes/new?customerId=${customer.id}`} className="btn btn-primary">
          + Créer un devis
        </Link>
      </div>

      {/* KPIs */}
      <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
        <div className="card stat-card">
          <div className="stat-card-header"><span className="stat-card-title">Devis émis</span></div>
          <div className="stat-value">{customer.quotations.length}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#3b82f6' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header"><span className="stat-card-title">Factures</span></div>
          <div className="stat-value">{customer.invoices.length}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#f59e0b' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header"><span className="stat-card-title">CA réalisé</span></div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{formatCurrency(totalRevenue)}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#10b981' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header"><span className="stat-card-title">Plafond crédit</span></div>
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>{formatCurrency(customer.creditLimit)}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#8b5cf6' }}></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

        {/* Informations */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Informations de contact</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', width: '120px', flexShrink: 0 }}>Email</span>
              <span style={{ fontWeight: 500 }}>{customer.email || 'Non renseigné'}</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', width: '120px', flexShrink: 0 }}>Téléphone</span>
              <span style={{ fontWeight: 500 }}>{customer.phone || 'Non renseigné'}</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', width: '120px', flexShrink: 0 }}>Client depuis</span>
              <span style={{ fontWeight: 500 }}>{new Date(customer.createdAt).toLocaleDateString('fr-FR')}</span>
            </div>
          </div>
        </div>

        {/* Dossier Médical (Pharmacie) */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', color: '#0369a1' }}>Dossier Médical (Pharmacie)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', width: '120px', flexShrink: 0 }}>Sexe</span>
              <span style={{ fontWeight: 500 }}>{customer.gender === 'M' ? 'Homme' : customer.gender === 'F' ? 'Femme' : 'Non renseigné'}</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', width: '120px', flexShrink: 0 }}>Date de Naiss.</span>
              <span style={{ fontWeight: 500 }}>{customer.birthDate ? new Date(customer.birthDate).toLocaleDateString('fr-FR') : 'Non renseignée'}</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', width: '120px', flexShrink: 0 }}>Allergies</span>
              <span style={{ fontWeight: 500, color: customer.allergies ? '#dc2626' : 'inherit' }}>{customer.allergies || 'Aucune connue'}</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', width: '120px', flexShrink: 0 }}>Maladies Chr.</span>
              <span style={{ fontWeight: 500 }}>{customer.chronicDiseases || 'Aucune connue'}</span>
            </div>
          </div>
        </div>

        {/* Derniers Devis */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Derniers Devis</h2>
          {customer.quotations.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Aucun devis pour ce client.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {customer.quotations.slice(0, 5).map(q => (
                <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '8px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{q.reference}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{new Date(q.createdAt).toLocaleDateString('fr-FR')}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600 }}>{formatCurrency(q.total)}</div>
                    <span className={`badge ${q.status === 'ACCEPTED' ? 'badge-success' : q.status === 'REJECTED' ? 'badge-danger' : q.status === 'SENT' ? 'badge-info' : 'badge-warning'}`}>
                      {statusLabels[q.status] || q.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Factures */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Factures</h2>
          {customer.invoices.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Aucune facture pour ce client.</p>
          ) : (
            <div className="erp-table-container">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Montant</th>
                    <th>Statut</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {customer.invoices.map(inv => (
                    <tr key={inv.id}>
                      <td style={{ fontWeight: 600 }}>{inv.reference}</td>
                      <td>{formatCurrency(inv.total)}</td>
                      <td>
                        <span className={`badge ${inv.status === 'PAID' ? 'badge-success' : inv.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'}`}>
                          {statusLabels[inv.status] || inv.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{new Date(inv.createdAt).toLocaleDateString('fr-FR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Ordonnances */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0369a1' }}>Ordonnances & Prescriptions</h2>
            <Link href={`/pharmacy/patients/${customer.id}/prescriptions/new`} className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
              + Ajouter une ordonnance
            </Link>
          </div>
          
          {customer.prescriptions.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Aucune ordonnance enregistrée pour ce patient.</p>
          ) : (
            <div className="erp-table-container">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Médecin Prescripteur</th>
                    <th>Statut</th>
                    <th>Fichier</th>
                  </tr>
                </thead>
                <tbody>
                  {customer.prescriptions.map(presc => (
                    <tr key={presc.id}>
                      <td style={{ fontWeight: 600 }}>{new Date(presc.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td>{presc.doctorName || '-'}</td>
                      <td>
                        <span className={`badge ${presc.status === 'DELIVERED' ? 'badge-success' : 'badge-warning'}`}>
                          {presc.status === 'DELIVERED' ? 'Délivrée' : 'En attente'}
                        </span>
                      </td>
                      <td>
                        {presc.fileUrl ? (
                          <a href={`/api/files/prescriptions/${presc.id}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'underline', fontSize: '0.9rem' }}>
                            Voir l&apos;ordonnance
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-secondary)' }}>Aucun fichier</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
