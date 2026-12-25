"use client"

import { useState } from "react"
import Image from "next/image"
import toast from "react-hot-toast"
import { ShieldCheck, ShieldOff, Copy, Download } from "lucide-react"
import { Badge, Button, Card, Input, Label } from "@/components/ui"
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
    <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
      <div className="mb-2 font-semibold">Vos codes de secours (affichés une seule fois)</div>
      <p className="mb-4 text-[0.9rem]">
        Si vous perdez votre téléphone, chacun de ces codes remplace une fois le code à 6 chiffres. Gardez-les en lieu sûr, hors de ce compte.
      </p>
      <div className="mb-4 grid grid-cols-2 gap-2 font-mono select-all">
        {codes.map(c => <span key={c}>{c}</span>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => navigator.clipboard.writeText(codes.join("\n")).then(() => toast.success("Copié"))}>
          <Copy size={14} /> Copier
        </Button>
        <Button variant="outline" onClick={download}>
          <Download size={14} /> Télécharger
        </Button>
        <Button onClick={onDone}>J&apos;ai enregistré mes codes</Button>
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
    <Card id="2fa" className="mt-8 max-w-[800px] scroll-mt-6">
      <h2 className="mb-2 flex flex-wrap items-center gap-2 text-xl font-semibold">
        {enabled ? <ShieldCheck size={20} className="text-green-600" /> : <ShieldOff size={20} className="text-muted" />}
        Double authentification
        <Badge tone={enabled ? "success" : "warning"}>{enabled ? 'Activée' : 'Désactivée'}</Badge>
      </h2>
      <p className="mb-6 text-[0.9rem] text-muted">
        En plus du mot de passe, un code à 6 chiffres de votre téléphone sera demandé à chaque connexion (Google Authenticator, Microsoft Authenticator, Authy…).
      </p>

      {codes && <RecoveryCodes codes={codes} email={email} onDone={() => setCodes(null)} />}

      {!enabled && !setup && (
        <Button disabled={busy} onClick={begin}>Activer la double authentification</Button>
      )}

      {!enabled && setup && (
        <div className="flex flex-wrap items-start gap-6">
          <Image src={setup.qrDataUrl} alt="QR code à scanner" width={220} height={220} unoptimized className="rounded-lg border border-line" />
          <div className="min-w-60 flex-1">
            <ol className="mb-4 list-decimal pl-5 leading-relaxed">
              <li>Ouvrez votre application d&apos;authentification et scannez ce QR code.</li>
              <li>Ou saisissez cette clé à la main : <code className="break-all select-all">{setup.secret}</code></li>
              <li>Entrez le code à 6 chiffres affiché pour confirmer.</li>
            </ol>
            <form onSubmit={confirm} className="flex flex-wrap gap-2">
              <Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} placeholder="123456" required aria-label="Code à 6 chiffres" className="max-w-[140px] tracking-[0.2em]" />
              <Button type="submit" disabled={busy}>Confirmer</Button>
              <Button variant="secondary" disabled={busy} onClick={() => setSetup(null)}>Annuler</Button>
            </form>
          </div>
        </div>
      )}

      {enabled && !codes && (
        <div>
          <p className="mb-4 text-[0.9rem]">
            Codes de secours restants : <strong>{recoveryCodesLeft}</strong>
          </p>
          {mode === "none" ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setMode("regenerate")}>Générer de nouveaux codes de secours</Button>
              <Button variant="danger" onClick={() => setMode("disable")}>Désactiver</Button>
            </div>
          ) : (
            <form onSubmit={submitProtected} className="flex max-w-[400px] flex-col gap-3">
              <div>
                <Label htmlFor="tf-password">Mot de passe actuel</Label>
                <Input id="tf-password" type="password" name="password" required autoComplete="current-password" />
              </div>
              <div>
                <Label htmlFor="tf-code">Code de l&apos;application ou code de secours</Label>
                <Input id="tf-code" name="code" autoComplete="one-time-code" required />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant={mode === 'disable' ? 'danger' : 'primary'} disabled={busy}>
                  {mode === 'disable' ? 'Désactiver la double authentification' : 'Générer les codes'}
                </Button>
                <Button variant="secondary" onClick={() => setMode("none")}>Annuler</Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Card>
  )
}
