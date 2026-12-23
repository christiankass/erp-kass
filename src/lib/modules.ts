// Fichier central de configuration des applications/modules
// Ajoutez de nouvelles applications ici pour qu'elles apparaissent automatiquement partout.

export const APPS_CONFIG = [
  { id: "PHARMACY", title: "Pharmacie" },
  { id: "RETAIL", title: "Boutique (POS)" },
  { id: "INVENTORY", title: "Entrepôt & Stocks" },
  { id: "FINANCE", title: "Finance & Comptabilité" },
  { id: "HR", title: "Ressources Humaines" },
  { id: "SALES", title: "Commercial & Ventes" },
  { id: "OPS", title: "Opérations & Projets" },
  { id: "BILLING", title: "Facturation & Abonnements" },
]

// L'entreprise principale (Super-Admin) a toujours accès à toutes les applications
export function modulesActifs(company: { isMainCompany: boolean; activeModules: string[] } | null | undefined): string[] {
  if (!company) return []
  return company.isMainCompany ? APPS_CONFIG.map(app => app.id) : company.activeModules
}
