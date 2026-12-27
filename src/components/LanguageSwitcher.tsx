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
        "flex min-h-11 cursor-pointer items-center rounded-control p-0.5 text-xs font-semibold text-muted outline-none focus-visible:ring-3 focus-visible:ring-primary/35 lg:min-h-0",
        isPending && "cursor-wait opacity-50",
      )}
    >
      {/* Sélecteur à deux positions : la langue active est mise en relief */}
      <span className="flex items-center rounded-control border border-line bg-subtle p-0.5">
        <span className={cn("rounded-md px-2 py-1", currentLocale === 'fr' ? 'bg-surface text-ink shadow-control' : 'hover:text-ink')}>FR</span>
        <span className={cn("rounded-md px-2 py-1", currentLocale === 'en' ? 'bg-surface text-ink shadow-control' : 'hover:text-ink')}>EN</span>
      </span>
    </button>
  )
}
