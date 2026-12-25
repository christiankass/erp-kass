'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LanguageSwitcher({ currentLocale }: { currentLocale: string }) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)

  const toggleLanguage = () => {
    setIsPending(true)
    const newLocale = currentLocale === 'fr' ? 'en' : 'fr'
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`
    
    // Refresh to trigger server-side re-render
    router.refresh()
    setTimeout(() => setIsPending(false), 500) // fake pending state
  }

  return (
    <button 
      className="language-switcher"
      onClick={toggleLanguage}
      disabled={isPending}
      style={{ 
        background: 'none', 
        border: 'none', 
        color: 'var(--text-secondary)', 
        fontSize: '0.9rem', 
        fontWeight: 600, 
        cursor: isPending ? 'wait' : 'pointer',
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.5rem', 
        borderRight: '1px solid var(--border-color)', 
        paddingRight: '1.5rem',
        opacity: isPending ? 0.5 : 1
      }}
    >
      <span style={{ color: currentLocale === 'fr' ? 'var(--primary-color)' : 'var(--text-secondary)' }}>FR</span>
      <span style={{ color: 'var(--border-color)' }}>|</span>
      <span style={{ color: currentLocale === 'en' ? 'var(--primary-color)' : 'var(--text-secondary)' }}>EN</span>
    </button>
  )
}
