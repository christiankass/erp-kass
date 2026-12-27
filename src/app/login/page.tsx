"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Mail, Lock, ArrowRight, ShieldCheck } from "lucide-react"
import { useTranslation } from "@/lib/i18n/I18nProvider"
import { AuthShell } from "@/components/auth/AuthShell"
import { Alert, Button, Input, Label } from "@/components/ui"

export default function LoginPage() {
  const router = useRouter()
  const dict = useTranslation()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  // Étape 2 de la connexion quand le compte a la double authentification
  const [needsCode, setNeedsCode] = useState(false)
  const [credentials, setCredentials] = useState({ email: "", password: "" })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const email = needsCode ? credentials.email : (formData.get("email") as string)
    const password = needsCode ? credentials.password : (formData.get("password") as string)
    const code = needsCode ? ((formData.get("code") as string) || "").trim() : ""

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        code,
      })

      if (res?.error === "2FA_REQUIRED") {
        setCredentials({ email, password })
        setNeedsCode(true)
      } else if (res?.error === "2FA_INVALID") {
        setError("Code de vérification incorrect ou expiré.")
      } else if (res?.error) {
        setError("Identifiants incorrects. Veuillez réessayer.")
      } else {
        // Retour à la page demandée avant la connexion (chemin interne uniquement)
        const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl")
        const safe = callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") && !callbackUrl.startsWith("/\\")
        router.push(safe ? callbackUrl : "/")
        router.refresh()
      }
    } catch {
      setError("Une erreur est survenue lors de la connexion.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title={dict.auth.loginTitle}
      subtitle={dict.auth.loginSubtitle}
      footer={<p>{dict.auth.noAccount} <Link href="/register" className="font-semibold text-primary no-underline">{dict.auth.registerLink}</Link></p>}
    >
      {error && <Alert tone="danger" className="mb-4 text-center">{error}</Alert>}

      {needsCode ? (
        <form key="code" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="code" className="flex items-center gap-2">
              <ShieldCheck size={16} /> Code de vérification
            </Label>
            <p className="mb-3 text-[0.9rem] text-muted">
              Entrez le code à 6 chiffres de votre application d&apos;authentification, ou un code de secours.
            </p>
            <Input
              id="code"
              type="text"
              name="code"
              required
              autoFocus
              autoComplete="one-time-code"
              inputMode="numeric"
              placeholder="123456"
              className="text-center text-xl tracking-[0.2em] md:text-xl"
            />
          </div>
          <Button type="submit" disabled={loading} size="lg" className="w-full">
            {loading ? dict.auth.signingIn : <>Vérifier <ArrowRight size={18} /></>}
          </Button>
          <Button variant="secondary" className="w-full" onClick={() => { setNeedsCode(false); setError(""); setCredentials({ email: "", password: "" }) }}>
            Retour
          </Button>
        </form>
      ) : (
        <form key="password" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail size={16} /> {dict.auth.emailLabel}
            </Label>
            <Input id="email" type="email" name="email" required autoComplete="email" placeholder={dict.auth.emailPlaceholder} />
          </div>
          <div>
            <Label htmlFor="password" className="flex items-center gap-2">
              <Lock size={16} /> {dict.auth.passwordLabel}
            </Label>
            <Input id="password" type="password" name="password" required autoComplete="current-password" placeholder={dict.auth.passwordPlaceholder} />
          </div>

          <Button type="submit" disabled={loading} size="lg" className="mt-1 w-full">
            {loading ? dict.auth.signingIn : <>{dict.auth.loginBtn} <ArrowRight size={18} /></>}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
