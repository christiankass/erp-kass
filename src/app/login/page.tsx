"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Mail, Lock, ArrowRight, ShieldCheck } from "lucide-react"
import { useTranslation } from "@/lib/i18n/I18nProvider"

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
        router.push("/")
        router.refresh()
      }
    } catch {
      setError("Une erreur est survenue lors de la connexion.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="erp-auth-container">
      <div className="erp-auth-card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Image src="/logo_v2.png" alt="kassOne Logo" width={200} height={75} style={{ margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{dict.auth.loginTitle}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.auth.loginSubtitle}</p>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {needsCode ? (
          <form key="code" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={16} /> Code de vérification
              </label>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                Entrez le code à 6 chiffres de votre application d&apos;authentification, ou un code de secours.
              </p>
              <input
                type="text"
                name="code"
                required
                autoFocus
                autoComplete="one-time-code"
                className="form-input"
                placeholder="123456"
                style={{ letterSpacing: '0.2em', textAlign: 'center', fontSize: '1.2rem' }}
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.875rem', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
              {loading ? dict.auth.signingIn : <>Vérifier <ArrowRight size={18} /></>}
            </button>
            <button type="button" className="btn" onClick={() => { setNeedsCode(false); setError(""); setCredentials({ email: "", password: "" }) }} style={{ width: '100%', justifyContent: 'center' }}>
              Retour
            </button>
          </form>
        ) : (
        <form key="password" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} /> {dict.auth.emailLabel}
            </label>
            <input 
              type="email" 
              name="email" 
              required 
              className="form-input" 
              placeholder={dict.auth.emailPlaceholder} 
            />
          </div>
          <div>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={16} /> {dict.auth.passwordLabel}
            </label>
            <input 
              type="password" 
              name="password" 
              required 
              className="form-input" 
              placeholder={dict.auth.passwordPlaceholder} 
            />
          </div>
          
          <div style={{ marginTop: '0.5rem' }}>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.875rem', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
              {loading ? dict.auth.signingIn : <>{dict.auth.loginBtn} <ArrowRight size={18} /></>}
            </button>
          </div>
        </form>
        )}
        <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <p>{dict.auth.noAccount} <Link href="/register" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>{dict.auth.registerLink}</Link></p>
        </div>
      </div>
    </div>
  )
}
