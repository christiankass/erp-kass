import type { Dictionary } from "@/lib/i18n/getDictionary"
import {
  type LucideIcon,
  Store,
  ReceiptText,
  ShieldCheck,
  Home,
  LayoutDashboard, 
  Users, 
  Building2, 
  Package, 
  ShoppingCart, 
  Box,
  Truck, 
  Receipt,
  Pill, 
  ArrowLeftRight, 
  Landmark, 
  BookOpenCheck, 
  UserCircle, 
  CalendarDays, 
  Briefcase, 
  CheckSquare, 
  MonitorSmartphone,
  Settings,
  ShieldAlert,
  FileText,
  Banknote,
  Clock,
  HandCoins,
  MessageSquare,
  Server,
  Repeat,
  Layers
} from "lucide-react"

/*
 * Plan de navigation de l'ERP : une seule source pour le menu latéral et le fil d'Ariane.
 * Ajouter une page ici la fait apparaître aux deux endroits.
 */

export type NavLink = { href: string; label: string; icon: LucideIcon }
/** `bare` : section sans titre ni repli (lien d'accueil) */
export type NavSection = { title: string; icon?: LucideIcon; moduleId?: string; bare?: boolean; links: NavLink[] }

export function getNavSections(dict: Dictionary, isMainCompany = false, activeModules?: string[]): NavSection[] {
  const sections: NavSection[] = [
    {
      title: dict.sidebar.general,
      bare: true,
      links: [
        { href: "/", label: dict.sidebar.home, icon: Home },
      ]
    },
    {
      title: dict.sidebar.pharmacyApp,
      icon: Pill,
      moduleId: "PHARMACY",
      links: [
        { href: "/pharmacy/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/pharmacy/pos", label: dict.sidebar.posAndSales, icon: ShoppingCart },
        { href: "/pharmacy/patients", label: dict.sidebar.patientsAndPrescriptions, icon: Users },
        { href: "/pharmacy/products", label: dict.sidebar.medicines, icon: Pill },
        { href: "/pharmacy/stocks", label: dict.sidebar.pharmacyStock, icon: Box },
        { href: "/pharmacy/transfers", label: dict.sidebar.stockReceipt, icon: ArrowLeftRight },
        { href: "/pharmacy/locations", label: dict.sidebar.pharmaciesAndDepots, icon: Building2 },
      ]
    },
    {
      title: dict.sidebar.retailApp,
      icon: Store,
      moduleId: "RETAIL",
      links: [
        { href: "/retail/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/retail/pos", label: dict.sidebar.pos, icon: ShoppingCart },
        { href: "/retail/customers", label: dict.sidebar.customers, icon: Users },
        { href: "/retail/products", label: dict.sidebar.articles, icon: Package },
        { href: "/retail/stocks", label: dict.sidebar.retailStock, icon: Box },
        { href: "/retail/locations", label: dict.sidebar.shopsAndDepots, icon: Building2 },
      ]
    },
    {
      title: dict.sidebar.inventoryApp,
      icon: Package,
      moduleId: "INVENTORY",
      links: [
        { href: "/warehouse/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/warehouse/stocks", label: dict.sidebar.stockStatus, icon: Box },
        { href: "/warehouse/transfers", label: dict.sidebar.internalTransfers, icon: ArrowLeftRight },
        { href: "/inventory/locations", label: dict.sidebar.depotsAndShelves, icon: Building2 },
        { href: "/purchases/suppliers", label: dict.sidebar.suppliers, icon: Truck },
        { href: "/purchases/orders", label: dict.sidebar.ordersPO, icon: Receipt },
        { href: "/inventory/transactions", label: dict.sidebar.movementHistory, icon: ArrowLeftRight },
      ]
    },
    {
      title: dict.sidebar.salesApp,
      icon: ShoppingCart,
      moduleId: "SALES",
      links: [
        { href: "/sales/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/crm/leads", label: dict.sidebar.leads, icon: Users },
        { href: "/crm/customers", label: dict.sidebar.b2bCustomers, icon: Building2 },
        { href: "/sales/quotes", label: dict.sidebar.quotesAndSales, icon: ShoppingCart },
        { href: "/sales/invoices", label: dict.sidebar.invoicesAndPayments, icon: FileText },
        { href: "/crm/support", label: dict.sidebar.customerSupport, icon: MessageSquare },
      ]
    },
    {
      title: dict.sidebar.financeApp,
      icon: Landmark,
      moduleId: "FINANCE",
      links: [
        { href: "/finance/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/finance/invoices", label: dict.sidebar.invoices, icon: FileText },
        { href: "/finance/accounts", label: dict.sidebar.chartOfAccounts, icon: Landmark },
        { href: "/finance/journal", label: dict.sidebar.journal, icon: BookOpenCheck },
      ]
    },
    {
      title: dict.sidebar.billingApp,
      icon: ReceiptText,
      moduleId: "BILLING",
      links: [
        { href: "/billing/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/billing/subscriptions", label: dict.sidebar.customerSubscriptions, icon: Repeat },
        { href: "/billing/invoices", label: dict.sidebar.invoices, icon: FileText },
        { href: "/billing/payments", label: dict.sidebar.billingPayments, icon: Banknote },
        { href: "/billing/customers", label: dict.sidebar.customers, icon: Users },
        { href: "/billing/plans", label: dict.sidebar.billingPlans, icon: Layers },
      ]
    },
    {
      title: dict.sidebar.hrApp,
      icon: UserCircle,
      moduleId: "HR",
      links: [
        { href: "/hr/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/hr/employees", label: dict.sidebar.employees, icon: UserCircle },
        { href: "/hr/attendance", label: dict.sidebar.attendance, icon: Clock },
        { href: "/hr/leaves", label: dict.sidebar.leaves, icon: CalendarDays },
        { href: "/hr/advances", label: dict.sidebar.salaryAdvances, icon: HandCoins },
        { href: "/hr/payroll", label: dict.sidebar.payroll, icon: Banknote },
      ]
    },
    {
      title: dict.sidebar.opsApp,
      icon: Briefcase,
      moduleId: "OPS",
      links: [
        { href: "/ops/dashboard", label: dict.sidebar.dashboard, icon: LayoutDashboard },
        { href: "/ops/projects", label: dict.sidebar.projects, icon: Briefcase },
        { href: "/ops/tasks", label: dict.sidebar.tasks, icon: CheckSquare },
        { href: "/ops/assets", label: dict.sidebar.assets, icon: MonitorSmartphone },
      ]
    },
    {
      title: dict.sidebar.administration,
      icon: Settings,
      links: [
        { href: "/users", label: dict.sidebar.users, icon: ShieldAlert },
        { href: "/settings", label: dict.sidebar.globalSettings, icon: Settings },
        { href: "/settings/audit", label: dict.sidebar.auditLogs, icon: FileText },
      ]
    }
  ]

  if (isMainCompany) {
    sections.splice(1, 0, {
      title: dict.sidebar.superAdmin,
      icon: ShieldCheck,
      links: [
        { href: "/admin/licenses", label: dict.sidebar.licenseManagement, icon: Server },
        { href: "/companies", label: dict.sidebar.subscriptions, icon: Building2 },
      ]
    })
  }


  // Sections des applications non activées : masquées
  return activeModules ? sections.filter(s => !s.moduleId || activeModules.includes(s.moduleId)) : sections
}

/** Nom court d'une application pour le menu et le fil d'Ariane : « Application Pharmacie » → « Pharmacie ». */
export function shortTitle(title: string) {
  return title.replace(/^Application\s+/i, "").replace(/\s+App$/i, "")
}

/** Lien actif : le plus long chemin du plan qui contient la page affichée. */
export function isLinkActive(href: string, pathname: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/")
}

export function findActiveLink(sections: NavSection[], pathname: string) {
  let best: { section: NavSection; link: NavLink } | null = null
  for (const section of sections)
    for (const link of section.links)
      if (isLinkActive(link.href, pathname) && (!best || link.href.length > best.link.href.length)) best = { section, link }
  return best
}
