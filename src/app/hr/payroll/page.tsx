import { getPayslips, generateMonthlyPayroll } from "@/app/hr-actions"
import Link from "next/link"

export default async function PayrollPage({ searchParams }: { searchParams: Promise<{ m?: string, y?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const currentDate = new Date()
  const currentMonth = resolvedSearchParams.m ? parseInt(resolvedSearchParams.m) : currentDate.getMonth() + 1
  const currentYear = resolvedSearchParams.y ? parseInt(resolvedSearchParams.y) : currentDate.getFullYear()

  const payslips = await getPayslips(currentMonth, currentYear)

  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Paie & Salaires</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gestion des bulletins de paie de vos collaborateurs</p>
        </div>
        <form action={async () => { "use server"; await generateMonthlyPayroll(currentMonth, currentYear) }}>
          <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path d="M14 3v5h5M16 13H8M16 17H8M10 9H8"/></svg>
            Générer les Fiches ({monthNames[currentMonth - 1]})
          </button>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            Fiches de paie - {monthNames[currentMonth - 1]} {currentYear}
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link href={`/hr/payroll?m=${currentMonth === 1 ? 12 : currentMonth - 1}&y=${currentMonth === 1 ? currentYear - 1 : currentYear}`} className="btn">Mois Précédent</Link>
            <Link href={`/hr/payroll?m=${currentMonth === 12 ? 1 : currentMonth + 1}&y=${currentMonth === 12 ? currentYear + 1 : currentYear}`} className="btn">Mois Suivant</Link>
          </div>
        </div>

        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Employé</th>
                <th>Salaire de Base</th>
                <th>Primes</th>
                <th>Déductions</th>
                <th>Net à Payer</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payslips.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.employee.firstName} {p.employee.lastName}</td>
                  <td>{formatCurrency(p.baseSalary)}</td>
                  <td style={{ color: '#10b981' }}>{p.bonuses > 0 ? `+${formatCurrency(p.bonuses)}` : '-'}</td>
                  <td style={{ color: '#ef4444' }}>{p.deductions > 0 ? `-${formatCurrency(p.deductions)}` : '-'}</td>
                  <td style={{ fontWeight: 700, fontSize: '1.05rem' }}>{formatCurrency(p.netSalary)}</td>
                  <td>
                    <span className={`badge ${p.status === 'PAID' ? 'badge-success' : 'badge-warning'}`}>
                      {p.status === 'PAID' ? 'PAYÉ' : 'BROUILLON'}
                    </span>
                  </td>
                  <td>
                    <Link href={`/hr/payroll/${p.id}`} className="btn" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                      Éditer / PDF →
                    </Link>
                  </td>
                </tr>
              ))}
              {payslips.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem' }}>
                    Aucune fiche de paie générée pour {monthNames[currentMonth - 1]} {currentYear}.<br/>
                    Cliquez sur &quot;Générer les Fiches&quot; pour préparer la paie de ce mois.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
