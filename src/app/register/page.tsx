"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Building2, User, Mail, Lock, ArrowRight, AppWindow } from "lucide-react"
import { signIn } from "next-auth/react"
import { useTranslation } from "@/lib/i18n/I18nProvider"

export default function RegisterPage() {
  const router = useRouter()
  const dict = useTranslation()
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModules, setSelectedModules] = useState<string[]>([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const AVAILABLE_MODULES = [
    { id: "PHARMACY", label: dict.sidebar.pharmacyApp },
    { id: "RETAIL", label: dict.sidebar.retailApp },
    { id: "INVENTORY", label: dict.sidebar.inventoryApp },
    { id: "SALES", label: dict.sidebar.salesApp },
    { id: "FINANCE", label: dict.sidebar.financeApp },
    { id: "BILLING", label: dict.sidebar.billingApp },
    { id: "HR", label: dict.sidebar.hrApp },
    { id: "OPS", label: dict.sidebar.opsApp },
  ]

  const toggleModule = (id: string) => {
    setSelectedModules(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    
    const formData = new FormData(e.currentTarget)
    const companyName = formData.get("companyName")
    const companyType = formData.get("companyType")
    const rccm = formData.get("rccm")
    const idNat = formData.get("idNat")
    const nif = formData.get("nif")
    const cnss = formData.get("cnss")
    const userName = formData.get("userName")
    const phone = formData.get("phone")
    const email = formData.get("email")
    const password = formData.get("password")

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, companyType, rccm, idNat, nif, cnss, userName, phone, email, password, activeModules: selectedModules }),
      })

      if (res.ok) {
        const signInRes = await signIn("credentials", {
          redirect: false,
          email,
          password
        })

        if (signInRes?.ok) {
          router.push("/")
        } else {
          router.push("/login?registered=true")
        }
      } else {
        const data = await res.json()
        setError(data.message || "Une erreur est survenue.")
      }
    } catch {
      setError("Une erreur est survenue lors de l'inscription.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="erp-auth-container">
      <div className="erp-auth-card" style={{ maxWidth: '850px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Image src="/logo_v2.png" alt="kassOne Logo" width={200} height={75} style={{ margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{dict.auth.registerTitle}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.auth.registerSubtitle}</p>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>{dict.auth.companyInfo}</h3>
              
              <div>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Building2 size={16} /> {dict.auth.companyName}
                </label>
                <input type="text" name="companyName" required className="form-input" placeholder={dict.auth.companyNamePlaceholder} />
              </div>

              <div>
                <label className="form-label">{dict.auth.companyType}</label>
                <select name="companyType" required className="form-input" defaultValue="">
                  <option value="" disabled>{dict.auth.companyTypePlaceholder}</option>
                  <option value="EURL">{dict.auth.typeEURL}</option>
                  <option value="SARL">{dict.auth.typeSARL}</option>
                  <option value="SA">{dict.auth.typeSA}</option>
                  <option value="SAS">{dict.auth.typeSAS}</option>
                  <option value="IND">{dict.auth.typeIND}</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">{dict.auth.rccm}</label>
                  <input type="text" name="rccm" className="form-input" placeholder={dict.auth.rccmPlaceholder} />
                </div>
                <div>
                  <label className="form-label">{dict.auth.idnat}</label>
                  <input type="text" name="idNat" className="form-input" placeholder={dict.auth.idnatPlaceholder} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">{dict.auth.nif}</label>
                  <input type="text" name="nif" className="form-input" placeholder={dict.auth.nifPlaceholder} />
                </div>
                <div>
                  <label className="form-label">{dict.auth.cnss}</label>
                  <input type="text" name="cnss" className="form-input" placeholder={dict.auth.cnssPlaceholder} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>{dict.auth.adminAccess}</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={16} /> {dict.auth.adminName}
                  </label>
                  <input type="text" name="userName" required className="form-input" placeholder={dict.auth.adminNamePlaceholder} />
                </div>
                <div>
                  <label className="form-label">{dict.auth.phone}</label>
                  <input type="tel" name="phone" required className="form-input" placeholder={dict.auth.phonePlaceholder} />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={16} /> {dict.auth.emailLabel}
                </label>
                <input type="email" name="email" required className="form-input" placeholder={dict.auth.emailPlaceholder} />
              </div>

              <div>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Lock size={16} /> {dict.auth.passwordLabel}
                </label>
                <input type="password" name="password" required className="form-input" placeholder={dict.auth.passwordPlaceholder} />
              </div>

              <div style={{ marginTop: '0.5rem' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AppWindow size={16} /> {dict.auth.appsLabel}
                </label>
                <div style={{ position: 'relative' }}>
                  <div 
                    className="form-input" 
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span style={{ color: selectedModules.length ? 'inherit' : '#94a3b8' }}>
                      {selectedModules.length > 0 
                        ? `${selectedModules.length} application(s) sélectionnée(s)` 
                        : dict.auth.appsPlaceholder}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginLeft: '0.5rem' }}>▼</span>
                  </div>
                  {isDropdownOpen && (
                    <div 
                      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <div 
                        style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', width: '90%', maxWidth: '550px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}
                        onClick={e => e.stopPropagation()}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                          <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary-dark)', fontWeight: 600 }}>{dict.auth.selectApps}</h3>
                          <button type="button" onClick={() => setIsDropdownOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b', padding: '0 0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>&times;</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                          {AVAILABLE_MODULES.map(mod => {
                            const isSelected = selectedModules.includes(mod.id);
                            return (
                              <div 
                                key={mod.id} 
                                onClick={() => toggleModule(mod.id)}
                                style={{ 
                                  padding: '0.75rem 1rem', 
                                  cursor: 'pointer', 
                                  borderRadius: '8px',
                                  backgroundColor: isSelected ? 'var(--primary-light)' : '#f8fafc',
                                  color: isSelected ? 'var(--primary-dark)' : 'var(--text-primary)',
                                  fontWeight: isSelected ? 600 : 400,
                                  border: isSelected ? '1px solid var(--primary-color)' : '1px solid transparent',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  fontSize: '0.9rem',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <AppWindow size={16} style={{ color: isSelected ? 'var(--primary-color)' : '#94a3b8', flexShrink: 0 }} />
                                  <span style={{ lineHeight: 1.2 }}>{mod.label}</span>
                                </div>
                                {isSelected && <span style={{ color: 'var(--primary-color)' }}>✓</span>}
                              </div>
                            )
                          })}
                        </div>
                        <button type="button" className="btn btn-primary" onClick={() => setIsDropdownOpen(false)} style={{ width: '100%', marginTop: '1.5rem', padding: '0.875rem', fontWeight: 600, display: 'flex', justifyContent: 'center' }}>
                          {dict.auth.validateSelection}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button type="submit" disabled={isLoading} className="btn btn-primary" style={{ width: '100%', padding: '0.875rem', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
              {isLoading ? dict.auth.creating : <>{dict.auth.createAccount} <ArrowRight size={18} /></>}
            </button>
          </div>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <p>{dict.auth.alreadyHaveAccount} <Link href="/login" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>{dict.auth.loginHere}</Link></p>
        </div>
      </div>
    </div>
  )
}
