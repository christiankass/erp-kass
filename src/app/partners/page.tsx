import Link from "next/link"
import { PublicShell, publicButton } from "@/components/public/PublicShell"
import { cn } from "@/lib/cn"

const offers = [
  {
    icon: "💼",
    title: "Revendeurs",
    text: "Distribuez nos solutions à vos clients et gagnez des marges importantes (jusqu'à 30%) sur les abonnements récurrents.",
    perks: ["Support dédié VIP", "Outils marketing fournis", "Formation gratuite de vos équipes"],
    cta: "Devenir Revendeur",
    dark: false,
  },
  {
    icon: "🛠️",
    title: "Intégrateurs & Agences",
    text: "Accompagnez les entreprises dans le déploiement de kassOne et facturez vos propres services d'intégration experte.",
    perks: ["Accès API & Webhooks exclusif", "Mise en relation clients", "Programme de certification kassOne"],
    cta: "Devenir Intégrateur",
    dark: true,
  },
]

export default function PartnersPage() {
  return (
    <PublicShell
      title="Programme Partenaires"
      subtitle={<>Rejoignez l&apos;écosystème kassOne. Devenez revendeur ou intégrateur et générez de nouveaux revenus récurrents.</>}
      hero="indigo"
      width="wide"
    >
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-10">
          {offers.map(offer => (
            <div key={offer.title} className="rounded-card border border-slate-200 bg-white p-8 shadow-[0_4px_6px_-1px_rgb(0_0_0/0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-600/30 hover:shadow-[0_20px_25px_-5px_rgb(0_0_0/0.1)] md:p-10">
              <div className="mb-5 flex size-[60px] items-center justify-center rounded-xl bg-slate-50 text-2xl">{offer.icon}</div>
              <h3 className="mb-4 text-2xl font-bold text-slate-900">{offer.title}</h3>
              <p className="mb-6 leading-relaxed">{offer.text}</p>
              <ul className="mb-8 list-disc pl-5 leading-[1.8] text-slate-500">
                {offer.perks.map(p => <li key={p}>{p}</li>)}
              </ul>
              <Link href="/#contact" className={cn(publicButton, "w-full px-7 py-3.5 text-center", offer.dark && "bg-none bg-slate-900")}>{offer.cta}</Link>
            </div>
          ))}
        </div>
    </PublicShell>
  )
}
