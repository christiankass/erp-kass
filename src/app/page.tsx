import { prisma } from "@/lib/db"
import { modulesActifs } from "@/lib/modules"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getDictionary } from "@/lib/i18n/getDictionary"
import Link from "next/link"
import LandingPage from "@/components/LandingPage"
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
      icon: <Pill size={32} className="text-blue-500" style={{ color: '#3b82f6' }}/>,
      href: "/pharmacy/dashboard",
      color: "#eff6ff",
      borderColor: "#bfdbfe"
    },
    {
      id: "RETAIL",
      title: dict.sidebar.retailApp,
      description: "Gérez votre boutique, votre caisse et vos articles.",
      icon: <Store size={32} className="text-emerald-500" style={{ color: '#10b981' }}/>,
      href: "/retail/dashboard",
      color: "#ecfdf5",
      borderColor: "#a7f3d0"
    },
    {
      id: "INVENTORY",
      title: dict.sidebar.inventoryApp,
      description: "Contrôlez vos stocks, entrepôts et transferts.",
      icon: <Package size={32} className="text-amber-500" style={{ color: '#f59e0b' }}/>,
      href: "/warehouse/dashboard",
      color: "#fffbeb",
      borderColor: "#fde68a"
    },
    {
      id: "SALES",
      title: dict.sidebar.salesApp,
      description: "Suivez vos clients, vos devis et votre support.",
      icon: <ShoppingCart size={32} className="text-purple-500" style={{ color: '#8b5cf6' }}/>,
      href: "/sales/dashboard",
      color: "#f5f3ff",
      borderColor: "#ddd6fe"
    },
    {
      id: "FINANCE",
      title: dict.sidebar.financeApp,
      description: "Gérez vos factures, comptes et flux financiers.",
      icon: <Landmark size={32} className="text-rose-500" style={{ color: '#f43f5e' }}/>,
      href: "/finance/dashboard",
      color: "#fff1f2",
      borderColor: "#fecdd3"
    },
    {
      id: "BILLING",
      title: dict.sidebar.billingApp,
      description: "Gérez vos abonnements clients et vos factures récurrentes.",
      icon: <ReceiptText size={32} style={{ color: '#0d9488' }}/>,
      href: "/billing/dashboard",
      color: "#f0fdfa",
      borderColor: "#99f6e4"
    },
    {
      id: "HR",
      title: dict.sidebar.hrApp,
      description: "Gérez vos employés, pointages et paies.",
      icon: <UserCircle size={32} className="text-cyan-500" style={{ color: '#06b6d4' }}/>,
      href: "/hr/dashboard",
      color: "#ecfeff",
      borderColor: "#a5f3fc"
    },
    {
      id: "OPS",
      title: dict.sidebar.opsApp,
      description: "Pilotez vos projets, tâches et équipements.",
      icon: <Briefcase size={32} className="text-indigo-500" style={{ color: '#6366f1' }}/>,
      href: "/ops/dashboard",
      color: "#eef2ff",
      borderColor: "#c7d2fe"
    }
  ]

  const activeApps = availableApps.filter(app => activeModules.includes(app.id))

  return (
    <div style={{ paddingBottom: '2rem' }}>
      <div className="dashboard-header" style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {dict.dashboard.welcomeTitle}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.5rem' }}>
          Sélectionnez une application pour commencer votre travail.
        </p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
        gap: '1.5rem',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {activeApps.map(app => (
          <Link href={app.href} key={app.id} style={{ textDecoration: 'none' }}>
            <div 
              className="card app-card" 
              style={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                textAlign: 'center',
                padding: '2rem',
                backgroundColor: app.color,
                border: `1px solid ${app.borderColor}`,
                borderRadius: '12px',
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'pointer'
              }}
            >
              <div style={{ 
                backgroundColor: 'white', 
                padding: '1rem', 
                borderRadius: '50%', 
                marginBottom: '1.5rem',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}>
                {app.icon}
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem' }}>
                {app.title}
              </h2>
              <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {app.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
      
      {activeApps.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          <p>Aucune application n&apos;est activée pour votre entreprise.</p>
        </div>
      )}
    </div>
  )
}
