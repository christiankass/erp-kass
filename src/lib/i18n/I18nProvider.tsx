'use client'

import { createContext, useContext, ReactNode } from 'react'
import type { Dictionary } from './getDictionary'

const I18nContext = createContext<Dictionary | null>(null)

export function I18nProvider({ children, dict }: { children: ReactNode, dict: Dictionary }) {
  return <I18nContext.Provider value={dict}>{children}</I18nContext.Provider>
}

export function useTranslation() {
  const dict = useContext(I18nContext)
  if (!dict) {
    throw new Error('useTranslation must be used within an I18nProvider')
  }
  return dict
}
