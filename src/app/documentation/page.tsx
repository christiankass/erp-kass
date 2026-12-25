"use client"

import { useEffect, useState } from "react"
import { PublicShell } from "@/components/public/PublicShell"
import { cn } from "@/lib/cn"

const docsData = [
  {
    id: 'premiers-pas',
    icon: '🚀',
    color: 'text-indigo-600',
    title: 'Premiers pas',
    desc: 'Apprenez à configurer votre entreprise, inviter vos collaborateurs et personnaliser votre tableau de bord.',
    content: `
      <h3>1. Création du compte</h3>
      <p>Commencez par créer le profil de votre entreprise. Remplissez les informations légales (SIRET, Adresse) qui apparaîtront sur vos futures factures.</p>
      <h3>2. Invitation de l'équipe</h3>
      <p>Rendez-vous dans la section <strong>Ressources Humaines</strong> pour ajouter vos collaborateurs. Vous pourrez définir des rôles précis pour limiter leur accès (ex: le commercial ne voit pas la trésorerie).</p>
      <h3>3. Personnalisation</h3>
      <p>Dans les paramètres, ajoutez votre logo et choisissez vos couleurs pour que l'interface et vos documents pdf soient à l'image de votre marque.</p>
    `
  },
  {
    id: 'stocks',
    icon: '📦',
    color: 'text-cyan-500',
    title: 'Gestion des stocks',
    desc: 'Gérez vos inventaires, configurez les alertes de réapprovisionnement et suivez vos mouvements.',
    content: `
      <h3>1. Ajout de produits</h3>
      <p>Dans la section Ventes > Produits, vous pouvez importer vos articles en masse via Excel ou les créer manuellement.</p>
      <h3>2. Mouvements de stock</h3>
      <p>Chaque vente déduit automatiquement la quantité en stock. Vous pouvez également faire des ajustements manuels en cas de perte ou d'inventaire physique.</p>
      <h3>3. Alertes</h3>
      <p>Définissez un "Seuil d'alerte" pour chaque produit. kassOne vous enverra une notification lorsque le stock sera bas pour anticiper vos achats.</p>
    `
  },
  {
    id: 'finance',
    icon: '💳',
    color: 'text-indigo-700',
    title: 'Finance & Facturation',
    desc: 'Découvrez comment créer des devis, facturer vos clients et suivre vos indicateurs financiers.',
    content: `
      <h3>1. Devis vers Facture</h3>
      <p>Créez un devis en quelques clics. Une fois accepté par le client, transformez-le en facture en 1 clic sans rien resaisir.</p>
      <h3>2. Suivi des paiements</h3>
      <p>Enregistrez les encaissements partiels ou totaux. Le tableau de bord financier vous alertera sur les factures en retard de paiement.</p>
      <h3>3. Rapprochement bancaire</h3>
      <p>Le module de journal de caisse vous permet de suivre précisément les entrées et sorties pour préparer votre comptabilité.</p>
    `
  },
  {
    id: 'api',
    icon: '⚙️',
    color: 'text-violet-500',
    title: 'API & Intégrations',
    desc: 'Documentation technique pour connecter kassOne à vos propres outils (Webhooks, API REST).',
    content: `
      <h3>1. Générer une clé API</h3>
      <p>Rendez-vous dans Paramètres > Développeurs pour générer votre token de sécurité.</p>
      <h3>2. Endpoints principaux</h3>
      <p>Nous proposons des endpoints RESTful pour créer des clients, récupérer l'état des stocks ou injecter des commandes issues de votre site E-commerce.</p>
      <h3>3. Webhooks</h3>
      <p>Abonnez-vous aux événements clés (ex: <code>invoice.paid</code> ou <code>stock.low</code>) pour déclencher des actions automatisées dans votre système d'information.</p>
    `
  }
];

export default function DocumentationPage() {
  const [selectedDoc, setSelectedDoc] = useState<(typeof docsData)[number] | null>(null);

  useEffect(() => {
    if (!selectedDoc) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelectedDoc(null)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [selectedDoc])

  return (
    <PublicShell
      title="Centre de Documentation"
      subtitle={<>Retrouvez tous les guides, tutoriels et références d&apos;API pour maîtriser la plateforme kassOne.</>}
      hero="indigo"
    >
      {/* Fenêtre de lecture */}
      {selectedDoc && (
        <div className="fixed inset-0 z-[1000] flex animate-fade-in items-center justify-center bg-slate-900/70 p-4 backdrop-blur-[5px] sm:p-5" onClick={() => setSelectedDoc(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="doc-title"
            className="flex max-h-[85vh] w-full max-w-[700px] animate-slide-up flex-col overflow-y-auto rounded-[20px] bg-white shadow-[0_25px_50px_-12px_rgb(0_0_0/0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 rounded-t-[20px] border-b border-slate-200 bg-white p-6 sm:p-[30px]">
              <div className="flex items-center gap-4">
                <div className={cn("flex size-[45px] shrink-0 items-center justify-center rounded-[10px] bg-slate-50 text-xl", selectedDoc.color)}>{selectedDoc.icon}</div>
                <h2 id="doc-title" className="text-2xl font-bold text-slate-900">{selectedDoc.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setSelectedDoc(null)}
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-50 text-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                ✕
              </button>
            </div>
            <div
              className="px-6 py-8 leading-[1.8] text-slate-700 sm:px-[30px] sm:py-10 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_h3]:mb-4 [&_h3]:text-[1.2rem] [&_h3]:font-bold [&_h3]:text-slate-900 [&_p]:mb-8"
              dangerouslySetInnerHTML={{ __html: selectedDoc.content }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-[30px]">
        {docsData.map((doc) => (
          <button
            type="button"
            key={doc.id}
            onClick={() => setSelectedDoc(doc)}
            className="cursor-pointer rounded-card border border-slate-200 bg-white p-[30px] text-left shadow-[0_4px_6px_-1px_rgb(0_0_0/0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-600/30 hover:shadow-[0_20px_25px_-5px_rgb(0_0_0/0.1)]"
          >
            <div className={cn("mb-5 flex size-[50px] items-center justify-center rounded-xl bg-slate-50 text-2xl", doc.color)}>{doc.icon}</div>
            <h3 className="mb-2.5 text-[1.3rem] font-bold text-slate-900">{doc.title}</h3>
            <p className="leading-relaxed">{doc.desc}</p>
            <div className="mt-5 flex items-center gap-1 text-[0.9rem] font-semibold text-indigo-600">
              Lire la suite <span className="text-[1.2rem]">→</span>
            </div>
          </button>
        ))}
      </div>
    </PublicShell>
  )
}
