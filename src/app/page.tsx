import { prisma } from "@/lib/db"
import { modulesActifs } from "@/lib/modules"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getDictionary } from "@/lib/i18n/getDictionary"
import Link from "next/link"
import LandingPage from "@/components/LandingPage"
import { EmptyState } from "@/components/ui"
import { cn } from "@/lib/cn"
import { 
  ShoppingCart, 
  Landmark, 
  Briefcase, 
  Pill, 
  Store, 
  Package, 
  UserCircle,
  ReceiptText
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
      icon: <Pill size={32} className="text-blue-500" />,
      href: "/pharmacy/dashboard",
      tone: "bg-blue-50 border-blue-200"
    },
    {
      id: "RETAIL",
      title: dict.sidebar.retailApp,
      description: "Gérez votre boutique, votre caisse et vos articles.",
      icon: <Store size={32} className="text-emerald-500" />,
      href: "/retail/dashboard",
      tone: "bg-emerald-50 border-emerald-200"
    },
    {
      id: "INVENTORY",
      title: dict.sidebar.inventoryApp,
      description: "Contrôlez vos stocks, entrepôts et transferts.",
      icon: <Package size={32} className="text-amber-500" />,
      href: "/warehouse/dashboard",
      tone: "bg-amber-50 border-amber-200"
    },
    {
      id: "SALES",
      title: dict.sidebar.salesApp,
      description: "Suivez vos clients, vos devis et votre support.",
      icon: <ShoppingCart size={32} className="text-violet-500" />,
      href: "/sales/dashboard",
      tone: "bg-violet-50 border-violet-200"
    },
    {
      id: "FINANCE",
      title: dict.sidebar.financeApp,
      description: "Gérez vos factures, comptes et flux financiers.",
      icon: <Landmark size={32} className="text-rose-500" />,
      href: "/finance/dashboard",
      tone: "bg-rose-50 border-rose-200"
    },
    {
      id: "BILLING",
      title: dict.sidebar.billingApp,
      description: "Gérez vos abonnements clients et vos factures récurrentes.",
      icon: <ReceiptText size={32} className="text-teal-600" />,
      href: "/billing/dashboard",
      tone: "bg-teal-50 border-teal-200"
    },
    {
      id: "HR",
      title: dict.sidebar.hrApp,
      description: "Gérez vos employés, pointages et paies.",
      icon: <UserCircle size={32} className="text-cyan-500" />,
      href: "/hr/dashboard",
      tone: "bg-cyan-50 border-cyan-200"
    },
    {
      id: "OPS",
      title: dict.sidebar.opsApp,
      description: "Pilotez vos projets, tâches et équipements.",
      icon: <Briefcase size={32} className="text-indigo-500" />,
      href: "/ops/dashboard",
      tone: "bg-indigo-50 border-indigo-200"
    }
  ]

  const activeApps = availableApps.filter(app => activeModules.includes(app.id))

  return (
    <div className="pb-8">
      <div className="mb-8 text-center md:mb-12">
        <h1 className="text-2xl leading-tight font-extrabold text-ink md:text-[2rem]">
          {dict.dashboard.welcomeTitle}
        </h1>
        <p className="mt-2 text-muted">
          Sélectionnez une application pour commencer votre travail.
        </p>
      </div>

      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-3">
        {activeApps.map(app => (
          <Link
            href={app.href}
            key={app.id}
            className={cn(
              "flex h-full flex-col items-center rounded-xl border p-6 text-center no-underline shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover md:p-8",
              app.tone,
            )}
          >
            <div className="mb-4 rounded-full bg-white p-4 shadow-md md:mb-6">
              {app.icon}
            </div>
            <h2 className="mb-3 text-xl font-bold text-slate-800">{app.title}</h2>
            <p className="text-[0.9rem] leading-normal text-slate-600">{app.description}</p>
          </Link>
        ))}
      </div>

      {activeApps.length === 0 && (
        <EmptyState title="Aucune application n'est activée pour votre entreprise." />
      )}
    </div>
  )
}
