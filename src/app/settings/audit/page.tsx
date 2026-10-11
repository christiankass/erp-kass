import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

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
      <div className="page-header">
        <div>
          <h1 className="page-title">Logs d&apos;Audit & Traçabilité</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Historique des actions critiques (Pharmacie et système)</p>
        </div>
      </div>

      <div className="card">
        {logs.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem 0' }}>Aucun log d&apos;audit enregistré pour le moment.</p>
        ) : (
          <div className="erp-table-container">
            <table className="erp-table" style={{ fontSize: '0.9rem' }}>
              <thead>
                <tr>
                  <th>Date & Heure</th>
                  <th>Utilisateur</th>
                  <th>Action</th>
                  <th>Détails</th>
                  <th>IP / Source</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ fontWeight: 500 }}>{new Date(log.createdAt).toLocaleDateString('fr-FR')}</span>
                      <br/>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{new Date(log.createdAt).toLocaleTimeString('fr-FR')}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 500 }}>{log.user?.name || 'Utilisateur inconnu'}</span>
                      <br/>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{log.user?.email}</span>
                    </td>
                    <td>
                      <span className="badge badge-neutral" style={{ fontWeight: 600 }}>{log.action}</span>
                    </td>
                    <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {log.details || '-'}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {'Locale'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
