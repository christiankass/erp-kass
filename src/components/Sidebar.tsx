"use client"

import type { Dictionary } from "@/lib/i18n/getDictionary"

import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { 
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

export default function Sidebar({ activeModules = [], isMainCompany = false, dict }: { activeModules?: string[], isMainCompany?: boolean, dict: Dictionary }) {
  const pathname = usePathname()

  const sections = [
    {
      title: dict.sidebar.general,
      links: [
        { href: "/", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
      ]
    },
    {
      title: dict.sidebar.pharmacyApp,
      moduleId: "PHARMACY",
      links: [
        { href: "/pharmacy/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/pharmacy/pos", label: dict.sidebar.posAndSales, icon: <ShoppingCart size={18} /> },
        { href: "/pharmacy/patients", label: dict.sidebar.patientsAndPrescriptions, icon: <Users size={18} /> },
        { href: "/pharmacy/products", label: dict.sidebar.medicines, icon: <Pill size={18} /> },
        { href: "/pharmacy/stocks", label: dict.sidebar.pharmacyStock, icon: <Box size={18} /> },
        { href: "/pharmacy/transfers", label: dict.sidebar.stockReceipt, icon: <ArrowLeftRight size={18} /> },
        { href: "/pharmacy/locations", label: dict.sidebar.pharmaciesAndDepots, icon: <Building2 size={18} /> },
      ]
    },
    {
      title: dict.sidebar.retailApp,
      moduleId: "RETAIL",
      links: [
        { href: "/retail/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/retail/pos", label: dict.sidebar.pos, icon: <ShoppingCart size={18} /> },
        { href: "/retail/customers", label: dict.sidebar.customers, icon: <Users size={18} /> },
        { href: "/retail/products", label: dict.sidebar.articles, icon: <Package size={18} /> },
        { href: "/retail/stocks", label: dict.sidebar.retailStock, icon: <Box size={18} /> },
        { href: "/retail/locations", label: dict.sidebar.shopsAndDepots, icon: <Building2 size={18} /> },
      ]
    },
    {
      title: dict.sidebar.inventoryApp,
      moduleId: "INVENTORY",
      links: [
        { href: "/warehouse/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/warehouse/stocks", label: dict.sidebar.stockStatus, icon: <Box size={18} /> },
        { href: "/warehouse/transfers", label: dict.sidebar.internalTransfers, icon: <ArrowLeftRight size={18} /> },
        { href: "/inventory/locations", label: dict.sidebar.depotsAndShelves, icon: <Building2 size={18} /> },
        { href: "/purchases/suppliers", label: dict.sidebar.suppliers, icon: <Truck size={18} /> },
        { href: "/purchases/orders", label: dict.sidebar.ordersPO, icon: <Receipt size={18} /> },
        { href: "/inventory/transactions", label: dict.sidebar.movementHistory, icon: <ArrowLeftRight size={18} /> },
      ]
    },
    {
      title: dict.sidebar.salesApp,
      moduleId: "SALES",
      links: [
        { href: "/sales/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/crm/leads", label: dict.sidebar.leads, icon: <Users size={18} /> },
        { href: "/crm/customers", label: dict.sidebar.b2bCustomers, icon: <Building2 size={18} /> },
        { href: "/sales/quotes", label: dict.sidebar.quotesAndSales, icon: <ShoppingCart size={18} /> },
        { href: "/crm/support", label: dict.sidebar.customerSupport, icon: <MessageSquare size={18} /> },
      ]
    },
    {
      title: dict.sidebar.financeApp,
      moduleId: "FINANCE",
      links: [
        { href: "/finance/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/finance/invoices", label: dict.sidebar.invoices, icon: <FileText size={18} /> },
        { href: "/finance/accounts", label: dict.sidebar.chartOfAccounts, icon: <Landmark size={18} /> },
        { href: "/finance/journal", label: dict.sidebar.journal, icon: <BookOpenCheck size={18} /> },
      ]
    },
    {
      title: dict.sidebar.billingApp,
      moduleId: "BILLING",
      links: [
        { href: "/billing/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/billing/subscriptions", label: dict.sidebar.customerSubscriptions, icon: <Repeat size={18} /> },
        { href: "/billing/invoices", label: dict.sidebar.invoices, icon: <FileText size={18} /> },
        { href: "/billing/customers", label: dict.sidebar.customers, icon: <Users size={18} /> },
        { href: "/billing/plans", label: dict.sidebar.billingPlans, icon: <Layers size={18} /> },
      ]
    },
    {
      title: dict.sidebar.hrApp,
      moduleId: "HR",
      links: [
        { href: "/hr/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/hr/employees", label: dict.sidebar.employees, icon: <UserCircle size={18} /> },
        { href: "/hr/attendance", label: dict.sidebar.attendance, icon: <Clock size={18} /> },
        { href: "/hr/leaves", label: dict.sidebar.leaves, icon: <CalendarDays size={18} /> },
        { href: "/hr/advances", label: dict.sidebar.salaryAdvances, icon: <HandCoins size={18} /> },
        { href: "/hr/payroll", label: dict.sidebar.payroll, icon: <Banknote size={18} /> },
      ]
    },
    {
      title: dict.sidebar.opsApp,
      moduleId: "OPS",
      links: [
        { href: "/ops/dashboard", label: dict.sidebar.dashboard, icon: <LayoutDashboard size={18} /> },
        { href: "/ops/projects", label: dict.sidebar.projects, icon: <Briefcase size={18} /> },
        { href: "/ops/tasks", label: dict.sidebar.tasks, icon: <CheckSquare size={18} /> },
        { href: "/ops/assets", label: dict.sidebar.assets, icon: <MonitorSmartphone size={18} /> },
      ]
    },
    {
      title: dict.sidebar.administration,
      links: [
        { href: "/users", label: dict.sidebar.users, icon: <ShieldAlert size={18} /> },
        { href: "/settings", label: dict.sidebar.globalSettings, icon: <Settings size={18} /> },
        { href: "/settings/audit", label: dict.sidebar.auditLogs, icon: <FileText size={18} /> },
      ]
    }
  ]

  if (isMainCompany) {
    sections.splice(1, 0, {
      title: dict.sidebar.superAdmin,
      links: [
        { href: "/admin/licenses", label: dict.sidebar.licenseManagement, icon: <Server size={18} /> },
        { href: "/companies", label: dict.sidebar.subscriptions, icon: <Building2 size={18} /> },
      ]
    })
  }

  return (
    <aside className="erp-sidebar">
      <div className="erp-sidebar-header" style={{ backgroundColor: 'white', borderBottom: '1px solid #e2e8f0', padding: '1rem 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
          <Image src="/logo_v2.png" alt="kassOne Logo" width={160} height={60} style={{ objectFit: 'contain' }} />
        </div>
      </div>
      <nav className="erp-sidebar-nav">
        {sections.map(section => {
          if (section.moduleId && !activeModules.includes(section.moduleId)) {
            return null; // Cacher la section si le module n'est pas actif
          }
          return (
            <div key={section.title || 'general'}>
              {section.title && section.title !== "Général" && (
                <div className="erp-sidebar-section">{section.title}</div>
              )}
            {section.links.map(link => {
              const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link 
                  key={link.href} 
                  href={link.href} 
                  className={`erp-sidebar-link ${isActive ? 'active' : ''}`}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </Link>
              )
            })}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
