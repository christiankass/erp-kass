"use client"

import { useEffect, useState, type ReactNode } from "react"
import {
  ArrowRight, Bell, Boxes, Briefcase, ChartColumn, CircleCheck, Factory, FolderKanban, Handshake, HeartPulse,
  Landmark, Mail, MapPin, Menu, MessageCircle, Phone, Plus, ReceiptText, Send, ShoppingCart, Star,
  Store, Users, X, type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/cn"

export default function LandingPage() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const testimonialsData = [{"text":"Nous avons enfin une vision claire de nos ventes, de nos stocks et de notre trésorerie en temps réel.","initials":"JM","name":"Jean M.","role":"Directeur général"},{"text":"La mise en place a été rapide et nos équipes ont réduit considérablement les tâches manuelles.","initials":"SN","name":"Sarah N.","role":"Responsable administrative"},{"text":"Les tableaux de bord nous permettent de prendre de meilleures décisions et de mieux contrôler les coûts.","initials":"PK","name":"Patrick K.","role":"Directeur financier"},{"text":"Grâce à kassOne, notre gestion de paie est devenue un jeu d'enfant. Fini les erreurs de calcul.","initials":"LV","name":"Lucie V.","role":"DRH"},{"text":"Le module d'achat nous a permis de réduire nos coûts d'approvisionnement de 15%.","initials":"MT","name":"Marc T.","role":"Responsable Achats"},{"text":"L'interface est d'une fluidité incroyable. Nos équipes l'ont adoptée en seulement deux jours.","initials":"SL","name":"Sophie L.","role":"Chef de projet"},{"text":"Un service client au top ! À chaque question, nous avons une réponse rapide et précise.","initials":"AB","name":"Amadou B.","role":"Gérant"},{"text":"Nous gérons maintenant nos 5 boutiques depuis une seule interface centrale. Gain de temps monumental.","initials":"ED","name":"Elodie D.","role":"Directrice Réseau"}];
  const [notification, setNotification] = useState<{ title: string; desc: string; time: string } | null>(null);

  // Notifications live
  
  useEffect(() => {
    const interval = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % (testimonialsData.length - 2));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const events = [
      { title: "Nouvelle facture payée", desc: "TechCorp a réglé 1 200 000 FC", time: "À l'instant" },
      { title: "Alerte de Stock", desc: "Produit A réapprovisionné", time: "Il y a 2 min" },
      { title: "Nouveau devis signé", desc: "Devis #DEV-2024 validé", time: "Il y a 5 min" },
      { title: "Nouveau client", desc: "Pharmacie Plus s'est inscrite", time: "Il y a 10 min" }
    ];
    let i = 0;
    const interval = setInterval(() => {
      setNotification(events[i % events.length]);
      i++;
      setTimeout(() => setNotification(null), 4000);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Animations au scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.animate-on-scroll').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const [formMessage, setFormMessage] = useState("")
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState("")
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [chatMessages, setChatMessages] = useState([{ sender: 'bot', text: "Bonjour ! Comment puis-je vous aider aujourd'hui ?" }])

  const fetchChatMessages = async (sid: string) => {
    try {
      const res = await fetch('/api/chat?sessionId=' + sid)
      if (res.ok) {
        const data = await res.json()
        if (data && data.length > 0) {
          setChatMessages([
            { sender: 'bot', text: "Bonjour ! Comment puis-je vous aider aujourd'hui ?" },
            ...data.map((m: { sender: string, text: string }) => ({
              sender: m.sender === 'VISITOR' ? 'user' : 'bot',
              text: m.text
            }))
          ])
          
          setTimeout(() => {
            const chatBody = document.getElementById('chat-body')
            if (chatBody) chatBody.scrollTop = chatBody.scrollHeight
          }, 50)
        }
      }
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    // Restaurer la session existante si présente dans le localStorage
    if (typeof window !== 'undefined') {
      const savedSession = localStorage.getItem('chatSessionId')
      if (savedSession) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage n'existe qu'après le montage
        setSessionId(savedSession)
        fetchChatMessages(savedSession)
      }
    }
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (sessionId && isChatOpen) {
      interval = setInterval(() => {
        fetchChatMessages(sessionId)
      }, 3000)
    }
    return () => clearInterval(interval)
  }, [sessionId, isChatOpen])

  const handleMenuClick = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const handleLinkClick = () => {
    setIsMenuOpen(false)
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormMessage("Merci ! Votre demande a bien été enregistrée.")
    const form = e.target as HTMLFormElement
    form.reset()
  }

  const faqs = [
    { q: "Combien de temps prend l'installation ?", a: "Moins de 2 minutes. Notre système est conçu pour être prêt à l'emploi immédiatement après la création de votre compte." },
    { q: "Mes données sont-elles en sécurité ?", a: "Absolument. Nous utilisons un chiffrement de bout en bout et des serveurs sécurisés certifiés ISO 27001." },
    { q: "Puis-je changer d'abonnement plus tard ?", a: "Oui, vous pouvez faire évoluer votre abonnement à tout moment depuis votre tableau de bord." },
    { q: "Une formation est-elle nécessaire ?", a: "Non, l'interface est intuitive. Nous fournissons cependant des tutoriels et un support technique réactif." }
  ]

  return (
    <div className="bg-white font-sans leading-[1.55] text-site-ink sm:leading-[1.6] [html:has(&)]:scroll-smooth">
      <header className="fixed inset-x-0 top-0 z-[1000] pt-[env(safe-area-inset-top)] border-b border-site-line/70 bg-white/85 backdrop-blur-xl">
        <div className={cn(container, "flex h-[68px] items-center justify-between gap-6")}>
          <a href="#accueil" className="flex shrink-0 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo_v2.png" alt="kassOne Logo" width={160} height={60} className="block h-14 w-auto max-w-[160px] object-contain" />
          </a>

          <nav
            id="navLinks"
            className={cn(
              "absolute inset-x-0 top-[68px] flex-col items-stretch gap-1 border-b border-site-line bg-white px-[4%] py-4 text-[15px] font-medium text-site-text shadow-site",
              "lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none",
              isMenuOpen ? "flex" : "hidden",
            )}
          >
            {[["#modules", "Modules"], ["#avantages", "Avantages"], ["#tarifs", "Tarifs"], ["#temoignages", "Témoignages"], ["#contact", "Contact"]].map(([href, label]) => (
              <a key={href} href={href} onClick={handleLinkClick} className="rounded-full px-4 py-2.5 text-site-text transition-colors hover:bg-site-light hover:text-site-ink lg:py-2">{label}</a>
            ))}
            <div className="mt-3 grid gap-2 border-t border-site-line pt-4 lg:hidden">
              <a href="/login" className={cn(btn, btnOutline)}>Se connecter</a>
              <a href="/register" className={cn(btn, btnPrimary)}>Essai gratuit</a>
            </div>
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <a href="/login" className="rounded-full px-4 py-2 text-[15px] font-medium text-site-ink transition-colors hover:bg-site-light">Se connecter</a>
            <a href="/register" className={cn(btn, btnPrimary, "px-5 py-2.5 text-sm")}>Essai gratuit</a>
          </div>
          <button type="button" className="grid size-11 cursor-pointer place-items-center rounded-full text-site-ink transition-colors hover:bg-site-light lg:hidden" onClick={handleMenuClick} aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={isMenuOpen}>
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <main>
        <section
          id="accueil"
          className={cn(reveal, "relative overflow-hidden pt-[100px] pb-14 sm:pt-[120px] sm:pb-20 lg:pt-[136px] lg:pb-24", "bg-[radial-gradient(circle_at_10%_20%,rgb(49_87_246/0.12),transparent_32%),radial-gradient(circle_at_90%_10%,rgb(124_77_255/0.11),transparent_30%),linear-gradient(180deg,#ffffff,#f8faff)]")}
          onMouseMove={(e) => { if (typeof window !== "undefined") { setMousePos({ x: (e.clientX / window.innerWidth - 0.5) * 20, y: (e.clientY / window.innerHeight - 0.5) * -20 }) } }}
        >
          <div aria-hidden className="absolute -right-[180px] -bottom-[190px] size-[420px] rounded-full bg-site-accent/8 blur-[2px]" />
          <div className={cn(container, "relative z-[1] grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16")}>
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-site-primary/15 bg-white/80 px-3.5 py-1.5 text-[.78rem] font-semibold text-site-primary-dark shadow-sm sm:mb-6 sm:text-sm">
                <span className="size-2 rounded-full bg-site-accent shadow-[0_0_0_5px_rgb(24_197_143/0.12)]"></span>
                ERP intelligent pour entreprises ambitieuses
              </div>

              <h1 className="mb-5 text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-balance sm:mb-6 sm:text-5xl sm:leading-[1.08] lg:text-[3.4rem] xl:text-[3.6rem]">
                Pilotez toute votre entreprise depuis <span className={gradientText}>une seule plateforme</span>
              </h1>

              <p className="mb-8 max-w-[560px] text-base leading-relaxed text-site-text sm:text-lg">
                Centralisez vos ventes, finances, stocks, ressources humaines, achats,
                projets et relations clients dans un ERP moderne, sécurisé et facile à utiliser.
              </p>

              <div className="mb-8 flex flex-wrap gap-3">
                <a href="/register" className={cn(btn, btnPrimary, btnLg, "group max-sm:flex-[1_1_100%]")}>
                  Essai gratuit de 7 jours
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
                </a>
                <a href="#modules" className={cn(btn, btnOutline, btnLg, "max-sm:flex-[1_1_100%]")}>Découvrir les modules</a>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-site-muted sm:gap-x-6">
                {["Installation rapide", "Support dédié", "Données sécurisées"].map(t => (
                  <span key={t} className="inline-flex items-center gap-1.5"><CircleCheck size={17} className="text-site-accent" />{t}</span>
                ))}
              </div>
            </div>

            <div className="w-full perspective-[1000px]">
              <div
                className="relative rounded-[22px] bg-site-ink/95 p-2.5 shadow-[0_40px_80px_-20px_rgb(16_24_40/0.35)] ring-1 ring-white/10 transition-transform duration-100 ease-out transform-3d sm:p-3"
                aria-label="Aperçu du tableau de bord ERP"
                style={{ transform: `rotateX(${mousePos.y}deg) rotateY(${mousePos.x}deg)` }}
              >
                <div className="overflow-hidden rounded-[15px] bg-[#f5f7fb]">
                  <div className="flex items-center gap-[7px] border-b border-site-line bg-white px-4 py-[13px]">
                    <span className="size-[9px] rounded-full bg-[#d0d5dd]"></span>
                    <span className="size-[9px] rounded-full bg-[#d0d5dd]"></span>
                    <span className="size-[9px] rounded-full bg-[#d0d5dd]"></span>
                  </div>

                  <div className="grid min-h-[420px] grid-cols-[54px_1fr] sm:grid-cols-[72px_1fr]">
                    <aside className="bg-[#17213a] px-3.5 py-[22px]">
                      {[true, false, false, false, false].map((active, k) => (
                        <div key={k} className={cn("mx-auto mb-4 size-[38px] max-w-full rounded-[10px]", active ? gradientBg : "bg-white/10")}></div>
                      ))}
                    </aside>

                    <div className="p-4 sm:p-6">
                      <div className="mb-[22px] h-[18px] w-[42%] rounded-md bg-[#1d2939]"></div>

                      <div className="mb-4 grid gap-3 sm:grid-cols-3">
                        {[["Chiffre d'affaires", "48 750 $"], ["Commandes", "1 284"], ["Clients actifs", "438"]].map(([label, value]) => (
                          <div key={label} className="rounded-[13px] border border-site-line bg-white p-4">
                            <small className="block text-[.72rem] leading-tight font-medium text-site-muted">{label}</small>
                            <strong className="mt-1.5 block text-lg tracking-tight">{value}</strong>
                          </div>
                        ))}
                      </div>

                      <div className="min-h-[190px] rounded-[14px] border border-site-line bg-white p-[18px]">
                        <strong>Performance mensuelle</strong>
                        <div className="flex h-[125px] items-end gap-[9px] pt-[25px]">
                          {["h-[40%]", "h-[58%]", "h-[46%]", "h-[72%]", "h-[62%]", "h-[88%]", "h-[78%]", "h-[96%]"].map((h, k) => (
                            <div key={k} className={cn("flex-1 rounded-[6px_6px_2px_2px] bg-linear-to-b from-site-secondary to-site-primary opacity-90", h)}></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={reveal}>
          <div className={container}>
            <p className="mt-4 mb-6 text-center text-xs font-semibold tracking-[0.12em] text-site-muted uppercase sm:text-sm">Une solution adaptée aux PME, grandes entreprises et institutions</p>
            <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
              {sectors.map(({ label, icon: Icon }) => (
                <span key={label} className="flex items-center justify-center gap-2 rounded-full border border-site-line bg-white px-4 py-2.5 text-sm font-semibold text-site-text last:col-span-2 sm:last:col-span-1">
                  <Icon size={17} className="text-site-primary" />{label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Bandeau défilant */}
        <section className={cn(reveal, "border-b border-site-line bg-site-light py-5")}>
          <div className="flex items-center overflow-hidden whitespace-nowrap">
            <div className="inline-block animate-marquee">
              {[...clients, ...clients].map((name, k) => (
                <span key={k} className="mx-10 inline-flex items-center gap-2 text-lg font-semibold text-site-muted/70"><Star size={16} className="fill-current" /> {name}</span>
              ))}
            </div>
          </div>
        </section>

        <section className={cn(reveal, section)} id="modules">
          <div className={container}>
            <SectionHeading eyebrow="Modules complets" title="Tout ce dont votre entreprise a besoin">
              Activez uniquement les modules utiles à votre organisation et ajoutez-en
              progressivement selon votre croissance.
            </SectionHeading>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {modules.map(m => (
                <article
                  key={m.title}
                  className={cn(
                    "group relative rounded-2xl border border-site-line bg-white p-6 transition-all duration-300 ease-out sm:p-7 sm:last:col-span-2 lg:last:col-span-3",
                    "hover:-translate-y-1 hover:border-site-primary/30 hover:shadow-[0_20px_40px_-16px_rgb(49_87_246/0.25)]",
                  )}
                >
                  <div className={cn(iconBox, "mb-5 transition-colors group-hover:bg-site-primary group-hover:text-white")}><m.icon size={24} strokeWidth={1.8} /></div>
                  <h3 className="mb-2 text-lg font-semibold tracking-tight">{m.title}</h3>
                  <p className="text-[.95rem] leading-relaxed text-site-text">{m.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={cn(reveal, section)} id="avantages">
          <div className={cn(container, "grid items-center gap-9 lg:grid-cols-2 lg:gap-[70px]")}>
            <div className="relative min-h-[430px] overflow-hidden rounded-[26px] bg-linear-145 from-[#17213a] to-[#0f172a] p-[22px] shadow-site sm:min-h-[500px] sm:p-[35px]">
              <FloatingCard title="Ventes du mois" className="ml-auto w-[90%] sm:w-[74%]" lines={["primary", "w-[74%]"]} />
              <FloatingCard title="Stock disponible" className="mt-6 w-[90%] sm:w-[68%]" lines={["primary w-[52%]", ""]} />
              <FloatingCard title="Productivité" className="mt-6 ml-auto w-[90%] sm:w-[58%]" lines={["primary", "w-[52%]"]} />
            </div>

            <div>
              <h2 className={cn(sectionTitle, "mb-[22px]")}>Des décisions plus rapides grâce aux données en temps réel</h2>
              <p className="mb-8 text-base leading-relaxed text-site-text sm:text-lg">
                kassOne transforme vos données opérationnelles en tableaux de bord clairs,
                afin que vos responsables puissent anticiper, décider et agir rapidement.
              </p>

              <div className="mb-8 grid gap-[17px]">
                {benefits.map(b => (
                  <div key={b.title} className="flex items-start gap-[13px]">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-site-accent/10 text-site-accent"><CircleCheck size={18} /></span>
                    <div>
                      <strong className="mb-[3px] block">{b.title}</strong>
                      <span className="text-[.92rem] text-site-text sm:text-[.94rem]">{b.text}</span>
                    </div>
                  </div>
                ))}
              </div>

              <a href="/register" className={cn(btn, btnPrimary, btnLg, "group")}>Créer mon compte <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" /></a>
            </div>
          </div>
        </section>

        <section className="bg-linear-135 from-[#17213a] to-site-ink py-12 text-white sm:py-[70px]">
          <div className={cn(container, "grid grid-cols-2 gap-[26px] text-center lg:grid-cols-4")}>
            {stats.map(([value, label]) => (
              <div key={label}>
                <strong className="mb-1.5 block text-[1.8rem] font-bold tracking-tight sm:text-4xl lg:text-5xl">{value}</strong>
                <span className="text-[.88rem] text-[#d0d5dd] sm:text-base">{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={cn(reveal, section)} id="tarifs">
          <div className={container}>
            <SectionHeading eyebrow="Tarification flexible" title="Une offre adaptée à chaque organisation">
              Les prix peuvent être ajustés selon le nombre d’utilisateurs, les modules et le niveau de personnalisation.
            </SectionHeading>

            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map(plan => (
                <article
                  key={plan.name}
                  className={cn(
                    "relative flex flex-col rounded-2xl border border-site-line bg-white p-6 transition-[transform,box-shadow,border-color,translate,scale] duration-300 hover:-translate-y-1 hover:border-site-primary/40 hover:shadow-[0_24px_48px_-16px_rgb(16_24_40/0.2)] sm:p-8",
                    plan.popular && "border-2 border-site-primary shadow-site sm:scale-[1.025] hover:shadow-[0_30px_60px_rgb(49_87_246/0.2)]",
                  )}
                >
                  {plan.popular && <span className={cn("absolute -top-3.5 right-6 rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-sm", gradientBg)}>Le plus populaire</span>}
                  <h3 className="mb-2 text-lg font-semibold">{plan.name}</h3>
                  <p className="min-h-[50px] text-[.95rem] text-site-text">{plan.text}</p>
                  <div className="my-5 text-[2rem] font-bold tracking-tight sm:my-6 sm:text-[2.5rem]">
                    {plan.price}{plan.monthly && <small className="text-[.9rem] font-medium text-site-muted"> / mois</small>}
                  </div>
                  <ul className="mb-8 grid flex-1 list-none content-start gap-3 border-t border-site-line pt-6 text-[.95rem] text-site-text">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-2.5"><CircleCheck size={18} className="shrink-0 text-site-accent" />{f}</li>
                    ))}
                  </ul>
                  <a href={plan.href} className={cn(btn, plan.popular ? btnPrimary : btnOutline, "w-full")}>{plan.cta}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={cn(reveal, section)} id="temoignages">
          <div className={container}>
            <SectionHeading eyebrow="Témoignages" title="Des entreprises mieux organisées">
              Quelques exemples de résultats obtenus après la centralisation des opérations.
            </SectionHeading>

            <div className="relative w-full overflow-hidden py-5">
              <div
                className="flex transition-transform duration-600 ease-in-out"
                style={{ transform: `translateX(-${testimonialIndex * (100 / 3)}%)` }}
              >
                {testimonialsData.map((t, index) => (
                  <article key={index} className="mx-2.5 flex min-w-[300px] flex-[0_0_calc(33.333%-20px)] flex-col rounded-2xl border border-site-line bg-white p-6 sm:p-7">
                    <div className="mb-4 flex gap-0.5 text-amber-400">{Array.from({ length: 5 }).map((_, s) => <Star key={s} size={17} className="fill-current" />)}</div>
                    <p className="mb-8 flex-1 leading-relaxed text-site-text">« {t.text} »</p>
                    <div className="flex items-center gap-3">
                      <div className={cn("grid size-11 shrink-0 place-items-center rounded-full font-extrabold text-white", gradientBg)}>{t.initials}</div>
                      <div>
                        <strong className="block">{t.name}</strong>
                        <small className="text-site-muted">{t.role}</small>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="mt-[30px] flex justify-center">
                {Array.from({ length: testimonialsData.length - 2 }).map((_, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setTestimonialIndex(idx)}
                    className="group flex h-11 min-w-11 cursor-pointer items-center justify-center"
                    aria-label={`Aller à la page ${idx + 1}`}
                    aria-current={testimonialIndex === idx ? "true" : undefined}
                  >
                    <span className={cn("h-2.5 rounded-full transition-all duration-300", testimonialIndex === idx ? "w-7 bg-site-primary" : "w-2.5 bg-site-line group-hover:bg-site-muted/40")} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className={cn("relative flex flex-wrap items-center justify-center gap-8 overflow-hidden px-[5%] py-12 text-left text-white md:gap-[60px] lg:py-16", gradientBg)}>
            <div aria-hidden className="absolute -top-[90px] -right-20 size-[260px] rounded-full border-[40px] border-white/8" />
            <div className="max-w-[700px]">
              <h2 className="mb-3 text-[1.6rem] leading-[1.2] font-bold tracking-tight sm:text-4xl lg:text-[2.6rem]">Prêt à moderniser votre entreprise ?</h2>
              <p className="text-white/85">Découvrez comment kassOne peut simplifier vos opérations, améliorer votre productivité et soutenir votre croissance.</p>
            </div>
            <a href="/register" className={cn(btn, btnLg, "group relative z-[1] bg-white whitespace-nowrap text-site-primary-dark shadow-lg hover:-translate-y-0.5")}>Créer un compte <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" /></a>
          </div>
        </section>

        {/* FAQ */}
        <section className={cn(reveal, "bg-white py-14 sm:py-20")}>
          <div className={container}>
            <div className="mb-[50px] text-center">
              <span className={eyebrowPill}>FAQ</span>
              <h2 className={cn(sectionTitle, "mb-4")}>Questions fréquentes</h2>
              <p className="mx-auto max-w-[600px] text-base text-site-text sm:text-lg">Tout ce que vous devez savoir sur kassOne.</p>
            </div>
            <div className="mx-auto flex max-w-[800px] flex-col gap-[15px]">
              {faqs.map((faq, index) => {
                const open = openFaqIndex === index
                return (
                  <div key={index} className={cn("overflow-hidden rounded-2xl border bg-white transition-colors", open ? "border-site-primary/30 shadow-sm" : "border-site-line")}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaqIndex(open ? null : index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left text-base font-semibold text-site-ink sm:px-6 sm:py-5"
                    >
                      {faq.q}
                      <span className={cn("grid size-8 shrink-0 place-items-center rounded-full bg-site-light text-site-text transition-transform duration-300", open && "rotate-45 bg-site-primary text-white")}><Plus size={18} /></span>
                    </button>
                    <div className={cn("grid transition-[grid-template-rows] duration-400 ease-in-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                      <div className="overflow-hidden">
                        <div className="px-4 pb-4 leading-relaxed text-site-text sm:px-6 sm:pb-5">{faq.a}</div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className={cn(section, "bg-site-light")} id="contact">
          <div className={cn(container, "grid items-start gap-9 lg:grid-cols-[.8fr_1.2fr] lg:gap-[70px]")}>
            <div>
              <span className={eyebrowPill}>Contact</span>
              <h2 className={cn(sectionTitle, "mb-[18px]")}>Parlons de votre projet ERP</h2>
              <p className="mb-[30px] text-site-text">
                Présentez-nous vos besoins. Notre équipe vous proposera une démonstration
                et une configuration adaptée à votre entreprise.
              </p>

              {contactInfos.map(({ icon: Icon, text }) => (
                <div key={text} className="mb-[18px] flex items-center gap-3.5 text-site-text">
                  <span className={cn(iconBox, "size-[42px] shrink-0 rounded-xl")}><Icon size={19} /></span>
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <form className="rounded-2xl border border-site-line bg-white p-6 shadow-site sm:p-8" onSubmit={handleFormSubmit}>
              <div className="grid sm:grid-cols-2 sm:gap-x-[18px]">
                <FormRow id="name" label="Nom complet"><input id="name" type="text" placeholder="Votre nom" required className={siteInput} /></FormRow>
                <FormRow id="company" label="Entreprise"><input id="company" type="text" placeholder="Nom de l’entreprise" required className={siteInput} /></FormRow>
                <FormRow id="email" label="Adresse email"><input id="email" type="email" placeholder="vous@entreprise.com" required className={siteInput} /></FormRow>
                <FormRow id="phone" label="Téléphone"><input id="phone" type="tel" placeholder="+243 ..." className={siteInput} /></FormRow>
                <FormRow id="message" label="Votre besoin" className="sm:col-span-2">
                  <textarea id="message" placeholder="Décrivez brièvement votre entreprise et les modules recherchés..." required className={cn(siteInput, "min-h-[130px] resize-y")}></textarea>
                </FormRow>
              </div>

              <button type="submit" className={cn(btn, btnPrimary, "max-sm:w-full")}>Envoyer la demande <Send size={16} /></button>
              {formMessage && <p className="mt-[15px] font-semibold text-site-accent">{formMessage}</p>}
            </form>
          </div>
        </section>
      </main>

      <footer className="bg-site-ink pt-12 pb-5 text-[.9rem] text-[#d0d5dd] sm:pt-[70px] sm:pb-[25px] sm:text-base">
        <div className={container}>
          <div className="mb-8 grid gap-7 sm:grid-cols-2 sm:gap-[50px] lg:mb-[50px] lg:grid-cols-[1.5fr_repeat(3,1fr)]">
            <div>
              <a href="#accueil" className="flex items-center text-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo_v2.png" alt="kassOne Logo" width={160} height={60} className="block h-[60px] w-[160px] max-w-full object-contain" />
              </a>
              <p className="mt-[18px] max-w-[360px] text-[#98a2b3]">La plateforme de gestion tout-en-un conçue pour accompagner la transformation numérique des entreprises.</p>
            </div>

            {footerColumns.map(col => (
              <div key={col.title}>
                <h4 className="mb-[18px] font-bold text-white">{col.title}</h4>
                {col.links.map(([href, label]) => (
                  <a key={href} href={href} className="mb-[11px] block text-[#98a2b3] transition-colors hover:text-white">{label}</a>
                ))}
              </div>
            ))}
          </div>

          <div className="border-t border-[#344054] pt-[25px] text-center text-[.9rem] text-[#98a2b3]">
            © {new Date().getFullYear()} kassOne. Tous droits réservés.
          </div>
        </div>
      </footer>

      {/* Notifications en direct */}
      {notification && (
        <div className="fixed bottom-[30px] left-4 z-[9999] flex max-w-[calc(100vw-110px)] animate-toast-in items-center gap-[15px] rounded-xl border border-site-line bg-white px-5 py-[15px] shadow-site sm:left-[30px]">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-site-primary/10 text-site-primary"><Bell size={19} /></div>
          <div>
            <div className="text-[0.95rem] font-bold text-site-ink">{notification.title}</div>
            <div className="text-[0.85rem] text-site-text">{notification.desc}</div>
            <div className="mt-1 text-xs text-site-muted">{notification.time}</div>
          </div>
        </div>
      )}

      {/* Fenêtre de discussion */}
      <div className="fixed right-[max(1.5rem,env(safe-area-inset-right))] bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-[2000]">
        <div
          className={cn(
            "absolute right-0 bottom-20 flex h-[450px] w-[calc(100vw-48px)] origin-bottom-right flex-col overflow-hidden rounded-[20px] border border-site-line bg-white shadow-[0_15px_40px_rgb(0_0_0/0.15)] transition-all duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] sm:w-[350px]",
            // fermé : invisible aussi pour le clavier et les lecteurs d'écran
            isChatOpen ? "visible pointer-events-auto translate-y-0 scale-100 opacity-100" : "invisible pointer-events-none translate-y-5 scale-95 opacity-0",
          )}
        >
          <div className={cn("flex items-center justify-between px-5 py-[18px] font-semibold text-white", gradientBg)}>
            <span className="flex items-center gap-2.5">
              <span className="size-2.5 rounded-full bg-green-500 shadow-[0_0_0_2px_rgb(255_255_255/0.2)]"></span>
              Support en ligne
            </span>
            <button type="button" aria-label="Fermer le chat" className="-mr-2 flex size-11 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white" onClick={() => setIsChatOpen(false)}><X size={20} /></button>
          </div>
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-site-light p-5" id="chat-body">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[80%] animate-fade-in-up rounded-[18px] px-4 py-3 text-[0.95rem] leading-[1.4]",
                  msg.sender === 'user'
                    ? "self-end rounded-br-[4px] bg-site-primary text-white"
                    : "self-start rounded-bl-[4px] border border-site-line bg-white text-site-text",
                )}
              >
                {msg.text}
              </div>
            ))}
          </div>
          <div className="border-t border-site-line bg-white p-4">
            <form className="flex items-center rounded-full border border-site-line bg-site-light p-1" onSubmit={async (e) => {
              e.preventDefault();
              if (!chatInput.trim()) return;

              const currentText = chatInput;
              setChatInput("");

              // Affichage immédiat du message
              const newMsgs = [...chatMessages, { sender: 'user', text: currentText }];
              setChatMessages(newMsgs);

              setTimeout(() => {
                const chatBody = document.getElementById('chat-body');
                if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
              }, 50);

              try {
                const res = await fetch('/api/chat', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ sessionId, text: currentText })
                });

                if (res.ok) {
                  const data = await res.json();
                  if (data.sessionId && !sessionId) {
                    setSessionId(data.sessionId);
                    localStorage.setItem('chatSessionId', data.sessionId);
                  }

                  // Relecture pour rester synchronisé
                  if (data.sessionId || sessionId) {
                     fetchChatMessages(data.sessionId || sessionId);
                  }
                }
              } catch (error) {
                console.error(error);
              }
            }}>
              <input
                type="text"
                aria-label="Votre message"
                placeholder="Écrivez votre message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="min-h-11 min-w-0 flex-1 bg-transparent px-4 py-2.5 text-base text-site-ink outline-none sm:text-[0.95rem]"
              />
              <button type="submit" aria-label="Envoyer" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-site-primary text-white transition-transform hover:scale-105"><Send size={16} /></button>
            </form>
          </div>
        </div>

        <button
          type="button"
          className={cn("flex size-[60px] cursor-pointer items-center justify-center rounded-full text-2xl text-white shadow-[0_10px_25px_rgb(49_87_246/0.4)] transition-[transform,scale,box-shadow] duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:scale-110 hover:shadow-[0_15px_35px_rgb(49_87_246/0.5)]", gradientBg)}
          onClick={() => setIsChatOpen(!isChatOpen)}
          aria-label="Ouvrir le chat"
        >
          {isChatOpen ? <X size={24} /> : <MessageCircle size={26} />}
        </button>
      </div>
    </div>
  )
}

/* ---------- Styles partagés du site vitrine (classes Tailwind) ---------- */

const container = "mx-auto w-[min(1200px,92%)]"
const section = "py-14 sm:py-20 lg:py-28"
/** Apparition au défilement : la classe animate-on-scroll sert de repère à l'IntersectionObserver, qui ajoute « visible ». */
const reveal = "animate-on-scroll translate-y-[30px] opacity-0 transition-all duration-800 ease-out [&.visible]:translate-y-0 [&.visible]:opacity-100"
const gradientBg = "bg-linear-135 from-site-primary to-site-secondary"
const gradientText = "bg-linear-135 from-site-primary to-site-secondary bg-clip-text text-transparent"
const sectionTitle = "text-[1.6rem] leading-[1.2] font-bold tracking-tight text-balance sm:text-4xl sm:leading-[1.15] lg:text-[2.6rem]"
const eyebrowPill = "mb-4 inline-flex items-center gap-2 rounded-full border border-site-primary/15 bg-site-primary/5 px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] text-site-primary-dark uppercase sm:text-[.8rem]"
const iconBox = "grid size-12 place-items-center rounded-2xl bg-site-primary/8 text-site-primary"
/** Boutons du site vitrine : forme « pilule », taille normale (en-tête, cartes) ou grande (btnLg, appels principaux). */
const btn = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent px-6 py-3 text-[15px] font-semibold transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary"
const btnLg = "px-7 py-3.5 text-base"
const btnPrimary = cn(gradientBg, "text-white shadow-[0_8px_24px_-6px_rgb(49_87_246/0.5)] hover:-translate-y-0.5 hover:text-white hover:shadow-[0_14px_30px_-8px_rgb(49_87_246/0.6)]")
const btnOutline = "border-site-line bg-white text-site-ink shadow-sm hover:border-site-primary/40 hover:bg-site-light"
const siteInput = "w-full rounded-[11px] border border-site-line px-[15px] py-3.5 text-site-ink outline-none transition-all duration-200 focus:border-site-primary focus:shadow-[0_0_0_4px_rgb(49_87_246/0.1)]"

function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-14">
      <span className={eyebrowPill}>{eyebrow}</span>
      <h2 className={cn(sectionTitle, "mb-4")}>{title}</h2>
      <p className="text-base leading-relaxed text-site-text sm:text-lg">{children}</p>
    </div>
  )
}

function FloatingCard({ title, className, lines }: { title: string; className?: string; lines: string[] }) {
  return (
    <div className={cn("rounded-card bg-white p-5 shadow-[0_18px_45px_rgb(0_0_0/0.15)]", className)}>
      <strong>{title}</strong>
      {lines.map((l, k) => (
        <div
          key={k}
          className={cn("mt-2.5 h-[9px] rounded-full bg-site-line", l.replace("primary", ""), l.includes("primary") && "bg-linear-to-r from-site-primary to-site-secondary")}
        />
      ))}
    </div>
  )
}

function FormRow({ id, label, className, children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("mb-3.5 grid gap-2 sm:mb-[18px]", className)}>
      <label htmlFor={id} className="text-[.92rem] font-semibold">{label}</label>
      {children}
    </div>
  )
}

const clients = ["Pharmacies Plus", "TechCorp Solutions", "Supermarchés K", "BTP Construction", "Agence Digitale PRO"]

const sectors: { label: string; icon: LucideIcon }[] = [
  { label: "Industrie", icon: Factory },
  { label: "Santé", icon: HeartPulse },
  { label: "Commerce", icon: Store },
  { label: "Services", icon: Briefcase },
  { label: "Administration", icon: Landmark },
]

const contactInfos: { icon: LucideIcon; text: string }[] = [
  { icon: Mail, text: "support@kassbusiness.com" },
  { icon: Phone, text: "+243 832 103 454 / +243 852 177 034" },
  { icon: MapPin, text: "Kinshasa, République Démocratique du Congo" },
]

const modules: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ChartColumn, title: "Finance & Comptabilité", text: "Facturation, dépenses, trésorerie, budgets, journaux comptables et rapports financiers." },
  { icon: ReceiptText, title: "Facturation & Abonnements", text: "Abonnements clients, factures récurrentes générées à chaque échéance, relances et suivi des impayés." },
  { icon: Boxes, title: "Stocks & Entrepôts", text: "Suivi des mouvements, inventaires, alertes de rupture, lots et gestion multi-entrepôts." },
  { icon: Handshake, title: "CRM & Ventes", text: "Prospects, clients, opportunités, devis, commandes et suivi complet du cycle commercial." },
  { icon: Users, title: "Ressources humaines", text: "Dossiers employés, présence, congés, contrats, paie, évaluations et recrutement." },
  { icon: ShoppingCart, title: "Achats & Fournisseurs", text: "Demandes d’achat, bons de commande, fournisseurs, réceptions et contrôle des coûts." },
  { icon: FolderKanban, title: "Projets & Opérations", text: "Planification, tâches, équipes, budgets, échéances, documents et suivi de performance." },
]

const benefits = [
  { title: "Vue globale de l’entreprise", text: "Suivez les indicateurs essentiels depuis un tableau de bord unique." },
  { title: "Automatisation des tâches", text: "Réduisez les saisies manuelles, les erreurs et les délais de traitement." },
  { title: "Sécurité et traçabilité", text: "Gérez les rôles, permissions, historiques et validations internes." },
]

const stats: [string, string][] = [
  ["40%", "de gain de productivité"],
  ["60%", "de tâches manuelles en moins"],
  ["99,9%", "de disponibilité"],
  ["24/7", "accès sécurisé"],
]

const plans = [
  {
    name: "Essentiel", text: "Pour les petites entreprises qui souhaitent digitaliser leurs opérations.", price: "49 $", monthly: true, popular: false,
    features: ["5 utilisateurs", "Ventes et facturation", "Gestion des stocks", "Rapports standards", "Support par email"],
    href: "/register", cta: "Essai gratuit de 7 jours",
  },
  {
    name: "Business", text: "Pour les PME qui veulent centraliser et automatiser leur gestion.", price: "149 $", monthly: true, popular: true,
    features: ["25 utilisateurs", "Tous les modules essentiels", "CRM et ressources humaines", "Tableaux de bord avancés", "Support prioritaire"],
    href: "/register", cta: "Essai gratuit de 7 jours",
  },
  {
    name: "Entreprise", text: "Pour les grandes structures avec des processus spécifiques et complexes.", price: "Sur devis", monthly: false, popular: false,
    features: ["Utilisateurs illimités", "Modules personnalisés", "Intégrations API", "Déploiement cloud ou local", "Accompagnement dédié"],
    href: "#contact", cta: "Demander un devis",
  },
]

const footerColumns = [
  { title: "Solution", links: [["#modules", "Modules"], ["#avantages", "Avantages"], ["#tarifs", "Tarifs"]] },
  { title: "Entreprise", links: [["/about", "À propos"], ["/partners", "Partenaires"], ["/careers", "Carrières"]] },
  { title: "Support", links: [["#contact", "Contact"], ["/documentation", "Documentation"], ["/privacy", "Confidentialité"]] },
]
