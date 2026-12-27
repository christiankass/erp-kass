import { prisma } from "@/lib/db"
import { modulesActifs } from "@/lib/modules"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getDictionary } from "@/lib/i18n/getDictionary"
import Link from "next/link"
import LandingPage from "@/components/LandingPage"
import { EmptyState, PageHeader } from "@/components/ui"
import { cn } from "@/lib/cn"
import { shortTitle } from "@/components/navigation"
import { 
  ShoppingCart, 
  Landmark, 
  Briefcase, 
  Pill, 
  Store, 
  Package, 
  UserCircle,
  ReceiptText,
  ArrowRight
} from "lucide-react"

export const dynamic = "force-dynamic"

export default async function AppHub() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  // Visiteur non connecté : page de présentation de kassOne
  if (!companyId) return <LandingPage />

  const { dict } = await getDictionary()

  const company = await prisma.company.findUnique({ where: { id: companyId } })
  const activeModules = modulesActifs(company)

  const availableApps = [
    {
      id: "PHARMACY",
      title: dict.sidebar.pharmacyApp,
      description: "Gérez votre officine, vos patients et vos ordonnances.",
      icon: <Pill size={20} strokeWidth={1.75} />,
      href: "/pharmacy/dashboard",
      tone: "bg-blue-50 text-blue-600 ring-blue-600/15"
    },
    {
      id: "RETAIL",
      title: dict.sidebar.retailApp,
      description: "Gérez votre boutique, votre caisse et vos articles.",
      icon: <Store size={20} strokeWidth={1.75} />,
      href: "/retail/dashboard",
      tone: "bg-emerald-50 text-emerald-600 ring-emerald-600/15"
    },
    {
      id: "INVENTORY",
      title: dict.sidebar.inventoryApp,
      description: "Contrôlez vos stocks, entrepôts et transferts.",
      icon: <Package size={20} strokeWidth={1.75} />,
      href: "/warehouse/dashboard",
      tone: "bg-amber-50 text-amber-600 ring-amber-600/15"
    },
    {
      id: "SALES",
      title: dict.sidebar.salesApp,
      description: "Suivez vos clients, vos devis et votre support.",
      icon: <ShoppingCart size={20} strokeWidth={1.75} />,
      href: "/sales/dashboard",
      tone: "bg-violet-50 text-violet-600 ring-violet-600/15"
    },
    {
      id: "FINANCE",
      title: dict.sidebar.financeApp,
      description: "Gérez vos factures, comptes et flux financiers.",
      icon: <Landmark size={20} strokeWidth={1.75} />,
      href: "/finance/dashboard",
      tone: "bg-rose-50 text-rose-600 ring-rose-600/15"
    },
    {
      id: "BILLING",
      title: dict.sidebar.billingApp,
      description: "Gérez vos abonnements clients et vos factures récurrentes.",
      icon: <ReceiptText size={20} strokeWidth={1.75} />,
      href: "/billing/dashboard",
      tone: "bg-teal-50 text-teal-600 ring-teal-600/15"
    },
    {
      id: "HR",
      title: dict.sidebar.hrApp,
      description: "Gérez vos employés, pointages et paies.",
      icon: <UserCircle size={20} strokeWidth={1.75} />,
      href: "/hr/dashboard",
      tone: "bg-cyan-50 text-cyan-600 ring-cyan-600/15"
    },
    {
      id: "OPS",
      title: dict.sidebar.opsApp,
      description: "Pilotez vos projets, tâches et équipements.",
      icon: <Briefcase size={20} strokeWidth={1.75} />,
      href: "/ops/dashboard",
      tone: "bg-indigo-50 text-indigo-600 ring-indigo-600/15"
    }
  ]

  const activeApps = availableApps.filter(app => activeModules.includes(app.id))

  return (
    <div className="pb-8">
      <PageHeader
        title={dict.dashboard.welcomeTitle}
        subtitle="Sélectionnez une application pour commencer votre travail."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
        {activeApps.map(app => (
          <Link
            href={app.href}
            key={app.id}
            className="group flex h-full items-start gap-4 rounded-card border border-line bg-surface p-4 no-underline shadow-card transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-card-hover md:p-5"
          >
            <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-control ring-1 ring-inset", app.tone)}>
              {app.icon}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="flex items-center justify-between gap-2 text-[0.9375rem] font-semibold tracking-tight text-ink">
                {shortTitle(app.title)}
                <ArrowRight size={16} className="shrink-0 text-slate-300 transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
              </h2>
              <p className="mt-1 text-sm leading-normal text-muted">{app.description}</p>
            </div>
          </Link>
        ))}
      </div>

      {activeApps.length === 0 && (
        <EmptyState title="Aucune application n'est activée pour votre entreprise." />
      )}
    </div>
  )
}
