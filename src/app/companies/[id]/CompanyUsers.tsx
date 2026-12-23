"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import { KeyRound, Mail, Copy, Pencil, X, Check, ShieldCheck, ShieldOff } from "lucide-react"
import { resetCompanyUserPassword, updateCompanyUserEmail, disableCompanyUserTwoFactor } from "@/app/admin-actions"
import type { getCompanyDetails } from "@/app/admin-actions"

type CompanyDetails = NonNullable<Awaited<ReturnType<typeof getCompanyDetails>>>
type CompanyUser = CompanyDetails["users"][number]

function UserRow({ companyId, user }: { companyId: string; user: CompanyUser }) {
  const [email, setEmail] = useState(user.email)
  const [editing, setEditing] = useState(false)
  const [draftEmail, setDraftEmail] = useState(user.email)
  const [busy, setBusy] = useState(false)
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const [twoFactor, setTwoFactor] = useState(user.twoFactorEnabled)

  const isAdmin = user.role?.name === "ADMIN"

  const handleReset = async () => {
    if (!confirm(`Réinitialiser le mot de passe de ${email} ?\nL'ancien mot de passe ne fonctionnera plus.`)) return
    setBusy(true)
    try {
      const res = await resetCompanyUserPassword(companyId, user.id)
      setTempPassword(res.temporaryPassword)
      toast.success("Mot de passe réinitialisé")
    } catch (e) {
      toast.error((e as Error).message || "Erreur lors de la réinitialisation")
    } finally {
      setBusy(false)
    }
  }

  const handleDisable2fa = async () => {
    if (!confirm(`Désactiver la double authentification de ${email} ?\nÀ utiliser seulement si l'utilisateur a perdu son téléphone et ses codes de secours.`)) return
    setBusy(true)
    try {
      await disableCompanyUserTwoFactor(companyId, user.id)
      setTwoFactor(false)
      toast.success("Double authentification désactivée")
    } catch (e) {
      toast.error((e as Error).message || "Erreur")
    } finally {
      setBusy(false)
    }
  }

  const handleSaveEmail = async () => {
    setBusy(true)
    try {
      const res = await updateCompanyUserEmail(companyId, user.id, draftEmail)
      setEmail(res.email)
      setEditing(false)
      toast.success("Email mis à jour")
    } catch (e) {
      toast.error((e as Error).message || "Erreur lors de la mise à jour de l'email")
    } finally {
      setBusy(false)
    }
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Copié")
    } catch {
      toast.error("Copie impossible, sélectionnez le texte à la main")
    }
  }

  return (
    <div style={{ padding: '1rem', background: isAdmin ? '#eff6ff' : '#f8fafc', border: `1px solid ${isAdmin ? '#bfdbfe' : '#e2e8f0'}`, borderRadius: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {user.name}
            <span className={`badge ${isAdmin ? 'badge-info' : 'badge-success'}`}>{user.role?.name || "—"}</span>
            {twoFactor ? (
              <span className="badge badge-success" title="Double authentification activée" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldCheck size={12} /> 2FA
              </span>
            ) : (
              <span className="badge" title="Double authentification non activée" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#f1f5f9', color: '#64748b' }}>
                <ShieldOff size={12} /> Sans 2FA
              </span>
            )}
          </div>

          {editing ? (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
              <input
                type="email"
                className="erp-input"
                value={draftEmail}
                onChange={e => setDraftEmail(e.target.value)}
                style={{ flex: 1 }}
                autoFocus
              />
              <button type="button" className="btn btn-primary" disabled={busy} onClick={handleSaveEmail} title="Enregistrer" style={{ padding: '0.4rem 0.6rem' }}>
                <Check size={16} />
              </button>
              <button type="button" className="btn" disabled={busy} onClick={() => { setEditing(false); setDraftEmail(email) }} title="Annuler" style={{ padding: '0.4rem 0.6rem', background: '#f1f5f9', color: '#475569' }}>
                <X size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <Mail size={14} />
              <span style={{ userSelect: 'all', wordBreak: 'break-all' }}>{email}</span>
              <button type="button" onClick={() => copy(email)} title="Copier l'email" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0 }}>
                <Copy size={14} />
              </button>
              <button type="button" onClick={() => setEditing(true)} title="Modifier l'email" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0 }}>
                <Pencil size={14} />
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {twoFactor && (
            <button type="button" className="btn btn-danger" disabled={busy} onClick={handleDisable2fa} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldOff size={16} />
              Désactiver la 2FA
            </button>
          )}
          <button type="button" className="btn btn-primary" disabled={busy} onClick={handleReset} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <KeyRound size={16} />
            Réinitialiser le mot de passe
          </button>
        </div>
      </div>

      {tempPassword && (
        <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', color: '#78350f', fontSize: '0.9rem' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            Nouveau mot de passe temporaire pour <strong>{email}</strong> (affiché une seule fois) :
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <code style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.05em', background: '#fff', padding: '0.25rem 0.75rem', borderRadius: '6px', border: '1px solid #fde68a', userSelect: 'all' }}>
              {tempPassword}
            </code>
            <button type="button" className="btn" onClick={() => copy(tempPassword)} style={{ padding: '0.3rem 0.75rem', background: '#fff', color: '#78350f', border: '1px solid #fde68a', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <Copy size={14} /> Copier
            </button>
          </div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
            Transmettez-le à l&apos;utilisateur et demandez-lui de le changer dans Paramètres après connexion.
          </div>
        </div>
      )}
    </div>
  )
}

export default function CompanyUsers({ company }: { company: CompanyDetails }) {
  // Les administrateurs d'abord, puis les autres comptes.
  const users = [...company.users].sort((a, b) => {
    const aAdmin = a.role?.name === "ADMIN" ? 0 : 1
    const bAdmin = b.role?.name === "ADMIN" ? 0 : 1
    return aAdmin - bAdmin
  })

  return (
    <div className="card" style={{ marginTop: '2rem' }}>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>
        Comptes et accès
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Emails de connexion des utilisateurs de {company.name}. Vous pouvez corriger un email ou générer un nouveau mot de passe si l&apos;accès est perdu.
      </p>
      {users.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)' }}>Aucun utilisateur pour cette entreprise.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {users.map(u => <UserRow key={u.id} companyId={company.id} user={u} />)}
        </div>
      )}
    </div>
  )
}
