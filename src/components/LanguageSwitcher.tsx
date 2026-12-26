'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/cn'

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
      type="button"
      onClick={toggleLanguage}
      disabled={isPending}
      aria-label={currentLocale === 'fr' ? 'Switch to English' : 'Passer en français'}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-2 border-r border-line pr-3 text-[0.9rem] font-semibold text-muted lg:pr-6",
        isPending && "cursor-wait opacity-50",
      )}
    >
      <span className={currentLocale === 'fr' ? 'text-primary' : undefined}>FR</span>
      <span className="text-line">|</span>
      <span className={currentLocale === 'en' ? 'text-primary' : undefined}>EN</span>
    </button>
  )
}
