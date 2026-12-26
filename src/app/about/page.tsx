import { PublicShell } from "@/components/public/PublicShell"

export default function AboutPage() {
  return (
    <PublicShell
      title="Notre Histoire"
      subtitle={<>Découvrez la vision et l&apos;équipe derrière kassOne, l&apos;ERP nouvelle génération pour les entreprises ambitieuses.</>}
      hero="dark"
      width="wide"
    >
        <div className="mb-20 grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] items-center gap-10 md:gap-[60px]">
          <div>
            <h2 className="mb-5 text-[2rem] font-bold text-slate-900 md:text-[2.5rem]">Notre mission</h2>
            <p className="text-[1.1rem] leading-[1.8]">
              Nous croyons que chaque entreprise mérite des outils puissants, intuitifs et unifiés. Notre mission est d&apos;éliminer la complexité technologique pour vous permettre de vous concentrer sur ce qui compte vraiment : votre croissance.
            </p>
          </div>
          <div className="relative rounded-3xl border border-slate-200 bg-slate-50 p-8 md:p-10">
            <div aria-hidden className="absolute -top-5 right-0 sm:-right-5 size-20 rounded-full bg-cyan-500 opacity-50 blur-[30px]" />
            <h3 className="mb-4 text-2xl font-bold text-indigo-600">Vision 2030</h3>
            <p className="leading-relaxed text-slate-900">Devenir la plateforme de référence pour la gestion d&apos;entreprise en Afrique et en Europe, en connectant des millions d&apos;utilisateurs.</p>
          </div>
        </div>
    </PublicShell>
  )
}
