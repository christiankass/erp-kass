"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Mail, Lock, ArrowRight } from "lucide-react"
import { useTranslation } from "@/lib/i18n/I18nProvider"

export default function LoginPage() {
  const router = useRouter()
  const dict = useTranslation()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      })

      if (res?.error) {
        setError("Identifiants incorrects. Veuillez réessayer.")
      } else {
        router.push("/")
        router.refresh()
      }
    } catch (err) {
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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
        <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <p>{dict.auth.noAccount} <Link href="/register" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>{dict.auth.registerLink}</Link></p>
        </div>
      </div>
    </div>
  )
}
