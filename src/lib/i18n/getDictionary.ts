import { cookies } from 'next/headers'
import { fr } from './dictionaries/fr'
import { en } from './dictionaries/en'

export type Locale = 'fr' | 'en'
export type Dictionary = typeof fr

const dictionaries: Record<Locale, Dictionary> = {
  fr,
  en,
}

export const getDictionary = async () => {
  const cookieStore = await cookies()
  const locale = (cookieStore.get('NEXT_LOCALE')?.value as Locale) || 'fr'
  return { dict: dictionaries[locale] || dictionaries.fr, locale }
}
