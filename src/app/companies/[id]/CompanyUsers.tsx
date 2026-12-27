"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import { KeyRound, Mail, Copy, Pencil, X, Check, ShieldCheck, ShieldOff } from "lucide-react"
import { resetCompanyUserPassword, updateCompanyUserEmail, disableCompanyUserTwoFactor } from "@/app/admin-actions"
import type { getCompanyDetails } from "@/app/admin-actions"
import { Badge, Button, Card, ConfirmDialog, Input, IconButton } from "@/components/ui"
import { cn } from "@/lib/cn"

type CompanyDetails = NonNullable<Awaited<ReturnType<typeof getCompanyDetails>>>
type CompanyUser = CompanyDetails["users"][number]

function UserRow({ companyId, user }: { companyId: string; user: CompanyUser }) {
  const [email, setEmail] = useState(user.email)
  const [editing, setEditing] = useState(false)
  const [draftEmail, setDraftEmail] = useState(user.email)
  const [busy, setBusy] = useState(false)
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const [twoFactor, setTwoFactor] = useState(user.twoFactorEnabled)
  const [asking, setAsking] = useState<"reset" | "2fa" | null>(null)

  const isAdmin = user.role?.name === "ADMIN"

  const handleReset = async () => {
    setBusy(true)
    try {
      const res = await resetCompanyUserPassword(companyId, user.id)
      setTempPassword(res.temporaryPassword)
      toast.success("Mot de passe réinitialisé")
    } catch (e) {
      toast.error((e as Error).message || "Erreur lors de la réinitialisation")
    } finally {
      setBusy(false)
      setAsking(null)
    }
  }

  const handleDisable2fa = async () => {
    setBusy(true)
    try {
      await disableCompanyUserTwoFactor(companyId, user.id)
      setTwoFactor(false)
      toast.success("Double authentification désactivée")
    } catch (e) {
      toast.error((e as Error).message || "Erreur")
    } finally {
      setBusy(false)
      setAsking(null)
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
    <div className={cn("rounded-lg border p-4", isAdmin ? "border-blue-200 bg-blue-50" : "border-line bg-slate-50")}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-[min(100%,15rem)] flex-1">
          <div className="flex flex-wrap items-center gap-2 font-semibold wrap-break-word">
            {user.name}
            <Badge tone={isAdmin ? "info" : "success"}>{user.role?.name || "—"}</Badge>
            {twoFactor ? (
              <Badge tone="success" dot={false} title="Double authentification activée">
                <ShieldCheck size={12} /> 2FA
              </Badge>
            ) : (
              <Badge tone="neutral" dot={false} title="Double authentification non activée" className="text-muted">
                <ShieldOff size={12} /> Sans 2FA
              </Badge>
            )}
          </div>

          {editing ? (
            <div className="mt-2 flex items-center gap-2">
              <Input
                type="email"
                value={draftEmail}
                onChange={e => setDraftEmail(e.target.value)}
                className="flex-1 py-2"
                aria-label="Nouvel email"
                autoFocus
              />
              <Button size="icon" disabled={busy} onClick={handleSaveEmail} title="Enregistrer" aria-label="Enregistrer">
                <Check size={16} />
              </Button>
              <Button size="icon" variant="secondary" disabled={busy} onClick={() => { setEditing(false); setDraftEmail(email) }} title="Annuler" aria-label="Annuler">
                <X size={16} />
              </Button>
            </div>
          ) : (
            <div className="mt-1 flex items-center gap-2 text-[0.9rem] text-muted">
              <Mail size={14} className="shrink-0" />
              <span className="break-all select-all">{email}</span>
              <IconButton label="Copier l'email" size="sm" onClick={() => copy(email)}>
                <Copy size={14} />
              </IconButton>
              <IconButton label="Modifier l'email" size="sm" onClick={() => setEditing(true)}>
                <Pencil size={14} />
              </IconButton>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {twoFactor && (
            <Button size="sm" variant="danger" disabled={busy} onClick={() => setAsking("2fa")}>
              <ShieldOff size={16} />
              Désactiver la 2FA
            </Button>
          )}
          <Button size="sm" disabled={busy} onClick={() => setAsking("reset")}>
            <KeyRound size={16} />
            Réinitialiser le mot de passe
          </Button>
        </div>
      </div>

      {tempPassword && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[0.9rem] text-amber-900">
          <div className="mb-2">
            Nouveau mot de passe temporaire pour <strong>{email}</strong> (affiché une seule fois) :
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <code className="rounded-md border border-amber-200 bg-white px-3 py-1 text-[1.1rem] font-bold tracking-wide select-all">
              {tempPassword}
            </code>
            <Button size="sm" variant="outline" onClick={() => copy(tempPassword)} className="border-amber-200 text-amber-900">
              <Copy size={14} /> Copier
            </Button>
          </div>
          <div className="mt-2 text-[0.8rem]">
            Transmettez-le à l&apos;utilisateur et demandez-lui de le changer dans Paramètres après connexion.
          </div>
        </div>
      )}

      <ConfirmDialog open={asking === "reset"} onClose={() => setAsking(null)} onConfirm={handleReset} busy={busy}
        title="Réinitialiser le mot de passe" confirmLabel="Réinitialiser" variant="primary">
        <p>Le mot de passe de <strong className="wrap-break-word">{email}</strong> va être remplacé par un mot de passe temporaire. L&apos;ancien ne fonctionnera plus.</p>
      </ConfirmDialog>
      <ConfirmDialog open={asking === "2fa"} onClose={() => setAsking(null)} onConfirm={handleDisable2fa} busy={busy}
        title="Désactiver la double authentification" confirmLabel="Désactiver la 2FA">
        <p>La double authentification de <strong className="wrap-break-word">{email}</strong> va être désactivée.</p>
        <p>À utiliser seulement si l&apos;utilisateur a perdu son téléphone et ses codes de secours.</p>
      </ConfirmDialog>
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
    <Card className="mt-8">
      <h2 className="mb-2 text-[1.2rem] font-bold text-primary-dark">Comptes et accès</h2>
      <p className="mb-6 text-[0.9rem] text-muted">
        Emails de connexion des utilisateurs de {company.name}. Vous pouvez corriger un email ou générer un nouveau mot de passe si l&apos;accès est perdu.
      </p>
      {users.length === 0 ? (
        <p className="text-muted">Aucun utilisateur pour cette entreprise.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {users.map(u => <UserRow key={u.id} companyId={company.id} user={u} />)}
        </div>
      )}
    </Card>
  )
}
