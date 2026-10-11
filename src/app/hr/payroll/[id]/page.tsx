import { getPayslipById, updatePayslip, markPayslipAsPaid } from "@/app/hr-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { notFound } from "next/navigation"
import Link from "next/link"
import PrintButton from "@/components/PrintButton"

export default async function PayslipDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const payslip = await getPayslipById(resolvedParams.id)
  const company = await getCompanyInfo()
  
  if (!payslip || !company) notFound()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(amount)
  }

  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]

  return (
    <div>
      <div className="page-header no-print">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <Link href="/hr/payroll" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
              Retour
            </Link>
            <span className={`badge ${payslip.status === 'PAID' ? 'badge-success' : 'badge-warning'}`}>
              {payslip.status === 'PAID' ? 'PAYÉ' : 'BROUILLON'}
            </span>
          </div>
          <h1 className="page-title">Fiche de paie - {payslip.employee.firstName} {payslip.employee.lastName}</h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {payslip.status === 'DRAFT' && (
            <form action={async () => { "use server"; await markPayslipAsPaid(payslip.id) }}>
              <button type="submit" className="btn btn-primary">Valider & Payer</button>
            </form>
          )}
          <PrintButton />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', alignItems: 'start' }} className="print-full-width">
        
        {/* Document A4 (Fiche de paie) */}
        <div className="card print-document" style={{ background: 'white', padding: '3rem', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', color: '#0f172a', minHeight: '1050px' }}>
          
          {/* Header Document */}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #f1f5f9', paddingBottom: '2rem', marginBottom: '2rem' }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#3b82f6', marginBottom: '1rem' }}>BULLETIN DE SALAIRE</div>
              <div style={{ fontWeight: 600 }}>Période : {monthNames[payslip.month - 1]} {payslip.year}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h3 style={{ fontSize: '1.2rem', margin: '0 0 0.5rem 0', color: '#334155' }}>{company.name.toUpperCase()}</h3>
              {company.address ? (
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', whiteSpace: 'pre-line' }}>{company.address}</p>
              ) : (
                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>Adresse non renseignée</p>
              )}
              {company.siret && <p style={{ margin: '0.5rem 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>SIRET : {company.siret}</p>}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '8px' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Employé</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{payslip.employee.firstName} {payslip.employee.lastName}</div>
              <div style={{ color: '#475569', marginTop: '0.25rem' }}>{payslip.employee.position || 'Poste non renseigné'}</div>
              <div style={{ color: '#475569', marginTop: '0.25rem' }}>Contrat : {payslip.employee.contractType || 'CDI'}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Embauche</div>
              <div style={{ fontWeight: 500 }}>{payslip.employee.hireDate.toLocaleDateString('fr-FR')}</div>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ textAlign: 'left', padding: '1rem 0', color: '#475569', fontSize: '0.9rem' }}>DÉSIGNATION</th>
                <th style={{ textAlign: 'right', padding: '1rem 0', color: '#475569', fontSize: '0.9rem' }}>BASE</th>
                <th style={{ textAlign: 'right', padding: '1rem 0', color: '#475569', fontSize: '0.9rem' }}>GAINS</th>
                <th style={{ textAlign: 'right', padding: '1rem 0', color: '#475569', fontSize: '0.9rem' }}>RETENUES</th>
              </tr>
            </thead>
            <tbody>
              {/* Salaire de base */}
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '1rem 0', fontWeight: 500 }}>Salaire de Base Brut</td>
                <td style={{ textAlign: 'right', padding: '1rem 0' }}>-</td>
                <td style={{ textAlign: 'right', padding: '1rem 0' }}>{formatCurrency(payslip.baseSalary)}</td>
                <td style={{ textAlign: 'right', padding: '1rem 0' }}>-</td>
              </tr>
              
              {/* Primes (if any) */}
              {payslip.bonuses > 0 && (
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 500 }}>Primes & Gratifications</td>
                  <td style={{ textAlign: 'right', padding: '1rem 0' }}>-</td>
                  <td style={{ textAlign: 'right', padding: '1rem 0', color: '#10b981' }}>{formatCurrency(payslip.bonuses)}</td>
                  <td style={{ textAlign: 'right', padding: '1rem 0' }}>-</td>
                </tr>
              )}

              {/* Déductions (if any) */}
              {payslip.deductions > 0 && (
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 500 }}>Retenues (Absences, Avances...)</td>
                  <td style={{ textAlign: 'right', padding: '1rem 0' }}>-</td>
                  <td style={{ textAlign: 'right', padding: '1rem 0' }}>-</td>
                  <td style={{ textAlign: 'right', padding: '1rem 0', color: '#ef4444' }}>{formatCurrency(payslip.deductions)}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '3rem' }}>
            <div style={{ width: '350px', background: '#f8fafc', padding: '1.5rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ color: '#64748b' }}>Total Brut</span>
                <span style={{ fontWeight: 600 }}>{formatCurrency(payslip.baseSalary + payslip.bonuses)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ color: '#64748b' }}>Total Retenues</span>
                <span style={{ fontWeight: 600, color: '#ef4444' }}>{formatCurrency(payslip.deductions)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '2px solid #e2e8f0', fontSize: '1.2rem' }}>
                <span style={{ fontWeight: 800 }}>NET À PAYER</span>
                <span style={{ fontWeight: 800, color: '#0f172a' }}>{formatCurrency(payslip.netSalary)}</span>
              </div>
            </div>
          </div>

          {/* Footer Document */}
          <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #f1f5f9', color: '#64748b', fontSize: '0.85rem' }}>
            <p style={{ margin: 0 }}>Dans votre intérêt et pour vous aider à faire valoir vos droits, conservez ce bulletin de paie sans limitation de durée.</p>
          </div>
        </div>

        {/* Sidebar d'édition (Cachée à l'impression) */}
        <div className="no-print">
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Ajustements du mois</h3>
            {payslip.status === 'PAID' ? (
              <div style={{ padding: '1rem', background: '#dcfce7', color: '#166534', borderRadius: '8px', fontSize: '0.9rem' }}>
                Cette fiche de paie a été validée et ne peut plus être modifiée.
              </div>
            ) : (
              <form action={updatePayslip} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input type="hidden" name="id" value={payslip.id} />
                
                <div>
                  <label className="form-label" style={{ color: '#10b981' }}>Primes & Avantages (€)</label>
                  <input type="number" name="bonuses" className="form-input" defaultValue={payslip.bonuses} min="0" step="0.01" />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Ex: Prime d&apos;ancienneté, transport...</p>
                </div>

                <div>
                  <label className="form-label" style={{ color: '#ef4444' }}>Déductions & Avances (€)</label>
                  <input type="number" name="deductions" className="form-input" defaultValue={payslip.deductions} min="0" step="0.01" />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Ex: Absences non rémunérées...</p>
                </div>

                <button type="submit" className="btn" style={{ background: '#3b82f6', color: 'white', border: 'none' }}>Mettre à jour la fiche</button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
