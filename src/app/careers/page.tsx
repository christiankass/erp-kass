import { PublicShell, publicButton } from "@/components/public/PublicShell"
import { cn } from "@/lib/cn"

const jobs = [
  { title: "Développeur Full Stack (React / Node.js)", meta: "CDI • Temps plein • Télétravail possible" },
  { title: "Product Designer (UI/UX)", meta: "CDI • Temps plein • Hybride / Paris" },
  { title: "Commercial / Account Executive", meta: "CDI • Temps plein • Remote" },
]

export default function CareersPage() {
  return (
    <PublicShell
      title="Rejoignez l'Aventure"
      subtitle={<>Nous construisons le futur de la gestion d&apos;entreprise. Venez nous aider à créer des outils qui ont un impact réel.</>}
      hero="slate"
      width="narrow"
    >
        <h2 className="mb-10 text-[2rem] font-bold text-slate-900">Postes ouverts</h2>

        {jobs.map(job => (
          <div key={job.title} className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-6 transition-all duration-300 hover:border-indigo-600 hover:shadow-[0_10px_25px_-5px_rgb(0_0_0/0.05)] md:px-[30px] md:hover:translate-x-2.5">
            <div>
              <h3 className="mb-2 text-xl font-bold text-slate-900">{job.title}</h3>
              <span className="text-[0.9rem] text-slate-500">{job.meta}</span>
            </div>
            <button type="button" className={cn(publicButton, "px-6 py-2.5")}>Postuler</button>
          </div>
        ))}
    </PublicShell>
  )
}
