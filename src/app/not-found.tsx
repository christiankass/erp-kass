"use client"

import { usePathname } from "next/navigation"
import { FileQuestion, Home } from "lucide-react"
import { useTranslation } from "@/lib/i18n/I18nProvider"
import { findActiveLink, getNavSections } from "@/components/navigation"
import { ButtonLink, EmptyState } from "@/components/ui"

/**
 * Page affichée quand une fiche (facture, devis, client, abonnement…) n'existe pas
 * ou appartient à une autre entreprise que celle du compte connecté.
 * Propose de revenir à la liste de la rubrique ouverte, tirée du plan de navigation.
 */
export default function NotFound() {
  const pathname = usePathname()
  const dict = useTranslation()
  const active = findActiveLink(getNavSections(dict, true), pathname)
  const list = active && active.link.href !== "/" && active.link.href !== pathname ? active.link : null

  return (
    <EmptyState
      className="min-h-[60vh]"
      icon={<FileQuestion size={22} />}
      title="Page introuvable"
      description="Cette fiche n'existe plus, ou elle appartient à une autre entreprise que celle de votre compte."
      action={
        <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
          <ButtonLink href="/" variant={list ? "secondary" : "primary"}><Home size={16} /> Accueil</ButtonLink>
          {list && <ButtonLink href={list.href}><list.icon size={16} /> Retour à : {list.label}</ButtonLink>}
        </div>
      }
    />
  )
}
