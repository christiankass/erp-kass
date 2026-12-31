import type { ReactNode } from "react"
import { Building2, FileText, Plug, ShieldCheck, Smartphone, User, Users } from "lucide-react"
import { Tabs } from "@/components/ui"

// Onglets communs à toutes les pages des Paramètres
const tabs = [
  { href: "/settings", label: "Entreprise", icon: <Building2 size={16} /> },
  { href: "/settings/users", label: "Utilisateurs", icon: <Users size={16} /> },
  { href: "/settings/roles", label: "Rôles", icon: <ShieldCheck size={16} />, matchPrefix: true },
  { href: "/settings/paiement-en-ligne", label: "Paiement en ligne", icon: <Smartphone size={16} /> },
  { href: "/settings/api", label: "API", icon: <Plug size={16} /> },
  { href: "/settings/audit", label: "Journal d'audit", icon: <FileText size={16} /> },
  { href: "/settings/profile", label: "Mon profil", icon: <User size={16} /> },
]

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Tabs items={tabs} label="Sections des paramètres" />
      {children}
    </>
  )
}
