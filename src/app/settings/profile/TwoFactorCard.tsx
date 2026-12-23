"use client"

import { useState } from "react"
import Image from "next/image"
import toast from "react-hot-toast"
import { ShieldCheck, ShieldOff, Copy, Download } from "lucide-react"
import {
  startTwoFactorSetup,
  confirmTwoFactorSetup,
  disableTwoFactor,
  regenerateRecoveryCodes,
} from "@/app/two-factor-actions"

type Props = { enabled: boolean; recoveryCodesLeft: number; email: string }

function RecoveryCodes({ codes, email, onDone }: { codes: string[]; email: string; onDone: () => void }) {
  const text = `Codes de secours kassOne ERP pour ${email}\nChaque code ne sert qu'une fois.\n\n${codes.join("\n")}\n`
  const download = () => {
    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "kassone-codes-de-secours.txt"
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div style={{ padding: '1rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', color: '#78350f' }}>
      <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Vos codes de secours (affichés une seule fois)</div>
      <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
        Si vous perdez votre téléphone, chacun de ces codes remplace une fois le code à 6 chiffres. Gardez-les en lieu sûr, hors de ce compte.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', fontFamily: 'monospace', fontSize: '1rem', marginBottom: '1rem', userSelect: 'all' }}>
        {codes.map(c => <span key={c}>{c}</span>)}
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn" onClick={() => navigator.clipboard.writeText(codes.join("\n")).then(() => toast.success("Copié"))} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <Copy size={14} /> Copier
        </button>
        <button type="button" className="btn" onClick={download} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <Download size={14} /> Télécharger
        </button>
        <button type="button" className="btn btn-primary" onClick={onDone}>J&apos;ai enregistré mes codes</button>
      </div>
    </div>
  )
}

export default function TwoFactorCard({ enabled: initialEnabled, recoveryCodesLeft, email }: Props) {
  const [enabled, setEnabled] = useState(initialEnabled)
  const [setup, setSetup] = useState<{ secret: string; qrDataUrl: string } | null>(null)
  const [codes, setCodes] = useState<string[] | null>(null)
  const [mode, setMode] = useState<"none" | "disable" | "regenerate">("none")
  const [busy, setBusy] = useState(false)

  const begin = async () => {
    setBusy(true)
    const res = await startTwoFactorSetup()
    setBusy(false)
    if ("error" in res && res.error) return toast.error(res.error)
    if ("secret" in res && res.secret && res.qrDataUrl) setSetup({ secret: res.secret, qrDataUrl: res.qrDataUrl })
  }

  const confirm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const code = new FormData(e.currentTarget).get("code") as string
    setBusy(true)
    const res = await confirmTwoFactorSetup(code)
    setBusy(false)
    if ("error" in res && res.error) return toast.error(res.error)
    if ("recoveryCodes" in res && res.recoveryCodes) {
      setEnabled(true)
      setSetup(null)
      setCodes(res.recoveryCodes)
      toast.success("Double authentification activée")
    }
  }

  const submitProtected = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const password = fd.get("password") as string
    const code = fd.get("code") as string
    setBusy(true)
    if (mode === "disable") {
      const res = await disableTwoFactor(password, code)
      setBusy(false)
      if ("error" in res && res.error) return toast.error(res.error)
      setEnabled(false)
      setMode("none")
      toast.success("Double authentification désactivée")
    } else {
      const res = await regenerateRecoveryCodes(password, code)
      setBusy(false)
      if ("error" in res && res.error) return toast.error(res.error)
      if ("recoveryCodes" in res && res.recoveryCodes) setCodes(res.recoveryCodes)
      setMode("none")
    }
  }

  return (
    <div className="card" id="2fa" style={{ maxWidth: '800px', marginTop: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {enabled ? <ShieldCheck size={20} color="#16a34a" /> : <ShieldOff size={20} color="#64748b" />}
        Double authentification
        <span className={`badge ${enabled ? 'badge-success' : 'badge-warning'}`}>{enabled ? 'Activée' : 'Désactivée'}</span>
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        En plus du mot de passe, un code à 6 chiffres de votre téléphone sera demandé à chaque connexion (Google Authenticator, Microsoft Authenticator, Authy…).
      </p>

      {codes && <RecoveryCodes codes={codes} email={email} onDone={() => setCodes(null)} />}

      {!enabled && !setup && (
        <button type="button" className="btn btn-primary" disabled={busy} onClick={begin}>
          Activer la double authentification
        </button>
      )}

      {!enabled && setup && (
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <Image src={setup.qrDataUrl} alt="QR code à scanner" width={220} height={220} unoptimized style={{ border: '1px solid var(--border-color)', borderRadius: '8px' }} />
          <div style={{ flex: 1, minWidth: '240px' }}>
            <ol style={{ paddingLeft: '1.2rem', marginBottom: '1rem', lineHeight: 1.6 }}>
              <li>Ouvrez votre application d&apos;authentification et scannez ce QR code.</li>
              <li>Ou saisissez cette clé à la main : <code style={{ userSelect: 'all', wordBreak: 'break-all' }}>{setup.secret}</code></li>
              <li>Entrez le code à 6 chiffres affiché pour confirmer.</li>
            </ol>
            <form onSubmit={confirm} style={{ display: 'flex', gap: '0.5rem' }}>
              <input name="code" className="form-input" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} placeholder="123456" required style={{ maxWidth: '140px', letterSpacing: '0.2em' }} />
              <button type="submit" className="btn btn-primary" disabled={busy}>Confirmer</button>
              <button type="button" className="btn" disabled={busy} onClick={() => setSetup(null)}>Annuler</button>
            </form>
          </div>
        </div>
      )}

      {enabled && !codes && (
        <div>
          <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
            Codes de secours restants : <strong>{recoveryCodesLeft}</strong>
          </p>
          {mode === "none" ? (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn" onClick={() => setMode("regenerate")}>Générer de nouveaux codes de secours</button>
              <button type="button" className="btn btn-danger" onClick={() => setMode("disable")}>Désactiver</button>
            </div>
          ) : (
            <form onSubmit={submitProtected} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '400px' }}>
              <div>
                <label className="form-label">Mot de passe actuel</label>
                <input type="password" name="password" className="form-input" required />
              </div>
              <div>
                <label className="form-label">Code de l&apos;application ou code de secours</label>
                <input name="code" className="form-input" autoComplete="one-time-code" required />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className={`btn ${mode === 'disable' ? 'btn-danger' : 'btn-primary'}`} disabled={busy}>
                  {mode === 'disable' ? 'Désactiver la double authentification' : 'Générer les codes'}
                </button>
                <button type="button" className="btn" onClick={() => setMode("none")}>Annuler</button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
