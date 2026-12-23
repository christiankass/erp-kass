"use client"

import { useEffect, useState } from "react"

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
      { title: "Nouvelle facture payée", desc: "TechCorp a réglé 1 200€", time: "À l'instant" },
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

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        :root {
          --primary: #3157f6;
          --primary-dark: #1d3fd6;
          --secondary: #7c4dff;
          --accent: #18c58f;
          --dark: #101828;
          --text: #475467;
          --muted: #667085;
          --light: #f7f9fc;
          --white: #ffffff;
          --border: #e4e7ec;
          --shadow: 0 18px 50px rgba(16, 24, 40, 0.10);
          --radius: 18px;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          font-family: "Inter", sans-serif;
          color: var(--dark);
          background: var(--white);
          line-height: 1.6;
        }

        a {
          text-decoration: none;
          color: inherit;
        }

        button,
        input,
        textarea {
          font-family: inherit;
        }

        img {
          max-width: 100%;
          display: block;
        }

        .container {
          width: min(1160px, 92%);
          margin: auto;
        }

        .section {
          padding: 96px 0;
        }

        .section-light {
          background: var(--light);
        }

        .section-heading {
          max-width: 720px;
          margin: 0 auto 56px;
          text-align: center;
        }

        .section-heading span {
          display: inline-block;
          color: var(--primary);
          font-weight: 700;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 12px;
        }

        .section-heading h2 {
          font-size: clamp(2rem, 4vw, 3rem);
          line-height: 1.15;
          margin-bottom: 18px;
        }

        .section-heading p {
          color: var(--text);
          font-size: 1.05rem;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 22px;
          border-radius: 12px;
          font-weight: 700;
          border: 1px solid transparent;
          transition: 0.25s ease;
          cursor: pointer;
        }

        .btn-primary {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          color: var(--white);
          box-shadow: 0 12px 30px rgba(49, 87, 246, 0.28);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 36px rgba(49, 87, 246, 0.36);
        }

        .btn-outline {
          background: var(--white);
          border-color: var(--border);
          color: var(--dark);
        }

        .btn-outline:hover {
          border-color: var(--primary);
          color: var(--primary);
        }

        /* Navigation */
        .navbar {
          position: fixed;
          inset: 0 0 auto 0;
          z-index: 1000;
          background: rgba(255,255,255,.88);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(228,231,236,.8);
        }

        .nav-content {
          min-height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.25rem;
          font-weight: 800;
        }

        .logo-mark {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          color: white;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          box-shadow: 0 10px 25px rgba(49, 87, 246, 0.25);
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 28px;
          color: var(--text);
          font-weight: 600;
        }

        .nav-links a:hover {
          color: var(--primary);
        }

        .menu-btn {
          display: none;
          font-size: 1.5rem;
          background: none;
          border: none;
          cursor: pointer;
        }

        /* Hero */
        .hero {
          position: relative;
          overflow: hidden;
          padding: 160px 0 95px;
          background:
            radial-gradient(circle at 10% 20%, rgba(49,87,246,.12), transparent 32%),
            radial-gradient(circle at 90% 10%, rgba(124,77,255,.11), transparent 30%),
            linear-gradient(180deg, #ffffff, #f8faff);
        }

        .hero::after {
          content: "";
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          background: rgba(24,197,143,.08);
          right: -180px;
          bottom: -190px;
          filter: blur(2px);
        }

        .hero-grid {
          display: grid;
          grid-template-columns: 1.03fr .97fr;
          align-items: center;
          gap: 64px;
          position: relative;
          z-index: 1;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 8px 13px;
          border-radius: 99px;
          background: #eef2ff;
          color: var(--primary-dark);
          font-weight: 700;
          font-size: .9rem;
          margin-bottom: 22px;
        }

        .badge-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 0 5px rgba(24,197,143,.12);
        }

        .hero h1 {
          font-size: clamp(2.6rem, 5.5vw, 4.7rem);
          line-height: 1.04;
          letter-spacing: -0.045em;
          margin-bottom: 24px;
        }

        .hero h1 span {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          -webkit-background-clip: text;
          color: transparent;
        }

        .hero-text {
          color: var(--text);
          font-size: 1.12rem;
          max-width: 650px;
          margin-bottom: 30px;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 30px;
        }

        .hero-proof {
          display: flex;
          flex-wrap: wrap;
          gap: 24px;
          color: var(--muted);
          font-size: .93rem;
          font-weight: 600;
        }

        .hero-proof span::before {
          content: "✓";
          color: var(--accent);
          font-weight: 800;
          margin-right: 7px;
        }

        .dashboard {
          background: #101828;
          padding: 16px;
          border-radius: 24px;
          box-shadow: 0 32px 70px rgba(16,24,40,.24);
          transform: perspective(1200px) rotateY(-5deg) rotateX(2deg);
        }

        .dashboard-inner {
          background: #f5f7fb;
          border-radius: 17px;
          overflow: hidden;
        }

        .dashboard-top {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 13px 16px;
          background: var(--white);
          border-bottom: 1px solid var(--border);
        }

        .dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #d0d5dd;
        }

        .dashboard-body {
          display: grid;
          grid-template-columns: 72px 1fr;
          min-height: 420px;
        }

        .sidebar {
          background: #17213a;
          padding: 22px 14px;
        }

        .side-item {
          width: 38px;
          height: 38px;
          margin: 0 auto 16px;
          border-radius: 10px;
          background: rgba(255,255,255,.10);
        }

        .side-item.active {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
        }

        .dash-content {
          padding: 24px;
        }

        .dash-title {
          height: 18px;
          width: 42%;
          border-radius: 6px;
          background: #1d2939;
          margin-bottom: 22px;
        }

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 16px;
        }

        .metric {
          padding: 16px;
          border-radius: 13px;
          background: var(--white);
          border: 1px solid var(--border);
        }

        .metric small {
          color: var(--muted);
          font-size: .72rem;
        }

        .metric strong {
          display: block;
          font-size: 1.2rem;
          margin-top: 7px;
        }

        .chart-card {
          background: var(--white);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 18px;
          min-height: 190px;
        }

        .chart-bars {
          height: 125px;
          display: flex;
          align-items: end;
          gap: 9px;
          padding-top: 25px;
        }

        .bar {
          flex: 1;
          border-radius: 6px 6px 2px 2px;
          background: linear-gradient(180deg, var(--secondary), var(--primary));
          opacity: .9;
        }

        /* Logos */
        .trusted {
          padding: 32px 0;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }

        .trusted p {
          text-align: center;
          color: var(--muted);
          margin-bottom: 22px;
          font-weight: 600;
        }

        .logo-row {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 20px;
          text-align: center;
          color: #98a2b3;
          font-weight: 800;
          font-size: 1.05rem;
        }

        /* Features */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        @property --angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }

        .feature-card {
          background-color: var(--white); /* Fallback */
          background-image: 
            linear-gradient(white, white), 
            conic-gradient(from var(--angle), #e4e7ec, #e4e7ec);
          background-clip: padding-box, border-box;
          background-origin: padding-box, border-box;
          border: 2px solid transparent;
          border-radius: var(--radius);
          padding: 30px;
          transition: .4s cubic-bezier(0.2, 0.8, 0.2, 1);
          position: relative;
          z-index: 1;
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
          background-image: 
            linear-gradient(white, white), 
            conic-gradient(
              from var(--angle), 
              rgba(59, 130, 246, 0.5), 
              rgba(139, 92, 246, 0.5), 
              rgba(236, 72, 153, 0.5), 
              rgba(244, 63, 94, 0.5), 
              rgba(234, 179, 8, 0.5), 
              rgba(16, 185, 129, 0.5), 
              rgba(59, 130, 246, 0.5)
            );
          animation: spinBorder 3s linear infinite;
        }

        @keyframes spinBorder {
          to {
            --angle: 360deg;
          }
        }

        .icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #eef2ff;
          font-size: 1.45rem;
          margin-bottom: 20px;
        }

        .feature-card h3 {
          margin-bottom: 10px;
          font-size: 1.15rem;
        }

        .feature-card p {
          color: var(--text);
          font-size: .96rem;
        }

        /* About */
        .split {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 70px;
        }

        .visual-panel {
          position: relative;
          min-height: 500px;
          border-radius: 26px;
          background: linear-gradient(145deg, #17213a, #0f172a);
          overflow: hidden;
          padding: 35px;
          box-shadow: var(--shadow);
        }

        .floating-card {
          background: var(--white);
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 18px 45px rgba(0,0,0,.15);
        }

        .floating-card.one {
          width: 74%;
          margin-left: auto;
        }

        .floating-card.two {
          width: 68%;
          margin-top: 24px;
        }

        .floating-card.three {
          width: 58%;
          margin: 24px 0 0 auto;
        }

        .mini-line {
          height: 9px;
          border-radius: 99px;
          background: #e4e7ec;
          margin-top: 10px;
        }

        .mini-line.short { width: 52%; }
        .mini-line.medium { width: 74%; }
        .mini-line.primary { background: linear-gradient(90deg, var(--primary), var(--secondary)); }

        .content-copy h2 {
          font-size: clamp(2rem, 4vw, 3rem);
          line-height: 1.15;
          margin-bottom: 22px;
        }

        .content-copy > p {
          color: var(--text);
          margin-bottom: 28px;
        }

        .check-list {
          display: grid;
          gap: 17px;
          margin-bottom: 32px;
        }

        .check-item {
          display: flex;
          gap: 13px;
          align-items: flex-start;
        }

        .check-icon {
          flex: 0 0 28px;
          width: 28px;
          height: 28px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #e8fff6;
          color: var(--accent);
          font-weight: 900;
        }

        .check-item strong {
          display: block;
          margin-bottom: 3px;
        }

        .check-item span {
          color: var(--text);
          font-size: .94rem;
        }

        /* Stats */
        .stats {
          background: linear-gradient(135deg, #17213a, #101828);
          color: white;
          padding: 70px 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 26px;
          text-align: center;
        }

        .stat strong {
          display: block;
          font-size: clamp(2rem, 5vw, 3.2rem);
          margin-bottom: 6px;
        }

        .stat span {
          color: #d0d5dd;
        }

        /* Pricing */
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          align-items: stretch;
        }

        .price-card {
          position: relative;
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 34px;
          background: var(--white);
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }

        .price-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
          border-color: var(--primary);
        }

        .price-card.popular {
          border: 2px solid var(--primary);
          transform: scale(1.025);
          box-shadow: var(--shadow);
        }

        .price-card.popular:hover {
          transform: scale(1.025) translateY(-10px);
          box-shadow: 0 30px 60px rgba(49, 87, 246, 0.2);
        }

        .popular-label {
          position: absolute;
          right: 24px;
          top: -15px;
          background: var(--primary);
          color: white;
          padding: 7px 12px;
          border-radius: 99px;
          font-size: .78rem;
          font-weight: 800;
        }

        .price-card h3 {
          font-size: 1.25rem;
          margin-bottom: 8px;
        }

        .price-card > p {
          color: var(--text);
          min-height: 50px;
        }

        .price {
          font-size: 2.3rem;
          font-weight: 800;
          margin: 24px 0;
        }

        .price small {
          font-size: .9rem;
          color: var(--muted);
          font-weight: 500;
        }

        .price-features {
          list-style: none;
          display: grid;
          gap: 12px;
          margin: 24px 0 30px;
          color: var(--text);
        }

        .price-features li::before {
          content: "✓";
          color: var(--accent);
          font-weight: 800;
          margin-right: 10px;
        }

        .price-card .btn {
          width: 100%;
        }

        /* Testimonials */
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        .testimonial {
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 28px;
          background: var(--white);
        }

        .stars {
          color: #f5a623;
          margin-bottom: 16px;
          letter-spacing: 2px;
        }

        .testimonial p {
          color: var(--text);
          margin-bottom: 2rem;
        }

        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        @keyframes slideUp {
          from { transform: translateY(100px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .animate-on-scroll {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }
        
        .animate-on-scroll.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .author {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .avatar {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          color: white;
          font-weight: 800;
        }

        .author small {
          color: var(--muted);
        }

        /* CTA */
        .cta-box {
          position: relative;
          overflow: hidden;
          border-radius: 28px;
          padding: 65px;
          color: white;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;
          gap: 40px;
        }

        .cta-box::after {
          content: "";
          position: absolute;
          width: 260px;
          height: 260px;
          border: 40px solid rgba(255,255,255,.08);
          border-radius: 50%;
          right: -80px;
          top: -90px;
        }

        .cta-box h2 {
          font-size: clamp(2rem, 4vw, 3rem);
          margin-bottom: 14px;
        }

        .cta-box p {
          color: rgba(255,255,255,.85);
          max-width: 680px;
        }

        .cta-box .btn {
          position: relative;
          z-index: 1;
          background: var(--white);
          color: var(--primary-dark);
        }

        /* Contact */
        .contact-grid {
          display: grid;
          grid-template-columns: .8fr 1.2fr;
          gap: 70px;
          align-items: start;
        }

        .contact-info h2 {
          font-size: clamp(2rem, 4vw, 3rem);
          line-height: 1.15;
          margin-bottom: 18px;
        }

        .contact-info p {
          color: var(--text);
          margin-bottom: 30px;
        }

        .contact-detail {
          display: flex;
          gap: 14px;
          margin-bottom: 18px;
          align-items: center;
          color: var(--text);
        }

        .contact-form {
          background: var(--white);
          border: 1px solid var(--border);
          border-radius: 22px;
          padding: 34px;
          box-shadow: var(--shadow);
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .form-group {
          display: grid;
          gap: 8px;
          margin-bottom: 18px;
        }

        .form-group.full {
          grid-column: 1 / -1;
        }

        label {
          font-weight: 600;
          font-size: .92rem;
        }

        input,
        textarea {
          width: 100%;
          border: 1px solid var(--border);
          border-radius: 11px;
          padding: 14px 15px;
          outline: none;
          color: var(--dark);
          transition: .2s ease;
        }

        input:focus,
        textarea:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 4px rgba(49,87,246,.10);
        }

        textarea {
          min-height: 130px;
          resize: vertical;
        }

        /* Footer */
        footer {
          background: #101828;
          color: #d0d5dd;
          padding: 70px 0 25px;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 1.5fr repeat(3, 1fr);
          gap: 50px;
          margin-bottom: 50px;
        }

        .footer-brand p {
          margin-top: 18px;
          max-width: 360px;
          color: #98a2b3;
        }

        .footer-col h4 {
          color: white;
          margin-bottom: 18px;
        }

        .footer-col a {
          display: block;
          color: #98a2b3;
          margin-bottom: 11px;
        }

        .footer-col a:hover {
          color: white;
        }

        .copyright {
          padding-top: 25px;
          border-top: 1px solid #344054;
          text-align: center;
          color: #98a2b3;
          font-size: .9rem;
        }

        /* Responsive */
        @media (max-width: 980px) {
          .hero-grid,
          .split,
          .contact-grid,
          .cta-box {
            grid-template-columns: 1fr;
          }

          .dashboard {
            transform: none;
          }

          .features-grid,
          .pricing-grid,
          .testimonials-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .footer-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .nav-links {
            position: absolute;
            top: 76px;
            left: 0;
            right: 0;
            display: none;
            flex-direction: column;
            align-items: flex-start;
            background: var(--white);
            padding: 24px 4%;
            border-bottom: 1px solid var(--border);
          }

          .nav-links.active {
            display: flex;
          }

          .nav-cta {
            display: none;
          }

          .menu-btn {
            display: block;
          }
        }

        @media (max-width: 660px) {
          .section {
            padding: 72px 0;
          }

          .hero {
            padding-top: 125px;
          }

          .features-grid,
          .pricing-grid,
          .testimonials-grid,
          .logo-row,
          .form-grid,
          .footer-grid {
            grid-template-columns: 1fr;
          }

          .price-card.popular {
            transform: none;
          }

          .metric-grid {
            grid-template-columns: 1fr;
          }

          .dashboard-body {
            grid-template-columns: 54px 1fr;
          }

          .dash-content {
            padding: 16px;
          }

          .cta-box {
            padding: 38px 26px;
          }

          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }

          .visual-panel {
            min-height: 430px;
            padding: 22px;
          }

          .floating-card.one,
          .floating-card.two,
          .floating-card.three {
            width: 90%;
          }
        }

        /* Téléphone : textes à la taille habituelle des sites mobiles, moins de vide */
        @media (max-width: 660px) {
          html {
            -webkit-text-size-adjust: 100%;
            text-size-adjust: 100%;
          }

          body {
            line-height: 1.55;
          }

          .section {
            padding: 56px 0;
          }

          .hero {
            padding: 104px 0 56px;
          }

          .badge {
            font-size: .78rem;
            margin-bottom: 16px;
          }

          .hero h1 {
            font-size: 2rem;
            line-height: 1.12;
            letter-spacing: -0.03em;
            margin-bottom: 16px;
          }

          .hero-text {
            font-size: 1rem;
            margin-bottom: 24px;
          }

          .hero-actions .btn {
            flex: 1 1 100%;
          }

          .hero-proof {
            gap: 8px 18px;
            font-size: .86rem;
          }

          .section-heading {
            margin-bottom: 34px;
          }

          .section-heading span {
            font-size: .76rem;
          }

          .section-heading h2,
          .content-copy h2,
          .cta-box h2,
          .contact-info h2,
          .faq-section .section-header h2 {
            font-size: 1.6rem !important;
            line-height: 1.2;
          }

          .section-heading p,
          .faq-section .section-header p {
            font-size: .97rem !important;
          }

          .split,
          .contact-grid {
            gap: 36px;
          }

          .feature-card,
          .price-card,
          .testimonial,
          .contact-form {
            padding: 22px;
          }

          .feature-card h3 {
            font-size: 1.05rem;
          }

          .feature-card p,
          .check-item span {
            font-size: .92rem;
          }

          .stats {
            padding: 48px 0;
          }

          .stat strong {
            font-size: 1.8rem;
          }

          .stat span {
            font-size: .88rem;
          }

          .price {
            font-size: 1.8rem;
            margin: 16px 0;
          }

          .faq-section {
            padding: 56px 0 !important;
          }

          .faq-section button {
            padding: 16px !important;
            font-size: .97rem !important;
          }

          footer {
            padding: 48px 0 20px;
            font-size: .9rem;
          }

          .footer-grid {
            gap: 28px;
            margin-bottom: 32px;
          }

          .form-grid {
            gap: 0;
          }

          .form-group {
            margin-bottom: 14px;
          }
        }

        /* Chat Widget */
        .chat-widget {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 2000;
        }
        
        .chat-button {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          color: white;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          cursor: pointer;
          box-shadow: 0 10px 25px rgba(49, 87, 246, 0.4);
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s ease;
        }
        
        .chat-button:hover {
          transform: scale(1.1);
          box-shadow: 0 15px 35px rgba(49, 87, 246, 0.5);
        }

        .chat-window {
          position: absolute;
          bottom: 80px;
          right: 0;
          width: 350px;
          height: 450px;
          background: var(--white);
          border-radius: 20px;
          box-shadow: 0 15px 40px rgba(0,0,0,0.15);
          border: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          opacity: 0;
          pointer-events: none;
          transform: translateY(20px) scale(0.95);
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transform-origin: bottom right;
        }

        .chat-window.open {
          opacity: 1;
          pointer-events: auto;
          transform: translateY(0) scale(1);
        }

        .chat-header {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          color: white;
          padding: 18px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 600;
        }

        .chat-header span {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .chat-header-dot {
          width: 10px;
          height: 10px;
          background: #22c55e;
          border-radius: 50%;
          box-shadow: 0 0 0 2px rgba(255,255,255,0.2);
        }

        .chat-close {
          background: none;
          border: none;
          color: rgba(255,255,255,0.8);
          font-size: 20px;
          cursor: pointer;
          transition: color 0.2s;
        }
        
        .chat-close:hover {
          color: white;
        }

        .chat-body {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
          background: var(--light);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .chat-bubble {
          max-width: 80%;
          padding: 12px 16px;
          border-radius: 18px;
          font-size: 0.95rem;
          line-height: 1.4;
          animation: fadeInUp 0.3s ease;
        }

        .chat-bubble.bot {
          background: var(--white);
          color: var(--text);
          border: 1px solid var(--border);
          align-self: flex-start;
          border-bottom-left-radius: 4px;
        }

        .chat-bubble.user {
          background: var(--primary);
          color: white;
          align-self: flex-end;
          border-bottom-right-radius: 4px;
        }

        .chat-footer {
          padding: 16px;
          background: var(--white);
          border-top: 1px solid var(--border);
        }

        .chat-input-wrapper {
          display: flex;
          align-items: center;
          background: var(--light);
          border-radius: 99px;
          padding: 4px;
          border: 1px solid var(--border);
        }

        .chat-input-wrapper input {
          flex: 1;
          border: none;
          background: transparent;
          padding: 10px 16px;
          box-shadow: none;
          font-size: 0.95rem;
        }

        .chat-input-wrapper input:focus {
          box-shadow: none;
        }

        .chat-send {
          background: var(--primary);
          color: white;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.2s;
        }
        
        .chat-send:hover {
          transform: scale(1.05);
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @media (max-width: 660px) {
          .chat-window {
            width: calc(100vw - 48px);
          }
        }
      
        @keyframes scrollLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        
        .testimonials-marquee:hover .testimonials-track {
          animation-play-state: paused;
        }
        `}} />

      <header className="navbar">
        <div className="container nav-content">
          <a href="#accueil" className="logo">
            <img src="/logo_v2.png" alt="kassOne Logo" width={160} height={60} style={{ objectFit: 'contain' }} />
          </a>

          <nav className={`nav-links ${isMenuOpen ? "active" : ""}`} id="navLinks">
            <a href="#modules" onClick={handleLinkClick}>Modules</a>
            <a href="#avantages" onClick={handleLinkClick}>Avantages</a>
            <a href="#tarifs" onClick={handleLinkClick}>Tarifs</a>
            <a href="#temoignages" onClick={handleLinkClick}>Témoignages</a>
            <a href="#contact" onClick={handleLinkClick}>Contact</a>
          </nav>
          <a href="/login" className="btn btn-primary nav-cta">Se connecter</a>
          <button className="menu-btn" onClick={handleMenuClick} aria-label="Ouvrir le menu">☰</button>
        </div>
      </header>

      <main>
        <section className="hero animate-on-scroll" id="accueil" onMouseMove={(e) => { if(typeof window !== "undefined") { setMousePos({ x: (e.clientX / window.innerWidth - 0.5) * 20, y: (e.clientY / window.innerHeight - 0.5) * -20 }) } }}>
          <div className="container hero-grid">
            <div>
              <div className="badge">
                <span className="badge-dot"></span>
                ERP intelligent pour entreprises ambitieuses
              </div>

              <h1>
                Pilotez toute votre entreprise depuis <span>une seule plateforme</span>
              </h1>

              <p className="hero-text">
                Centralisez vos ventes, finances, stocks, ressources humaines, achats,
                projets et relations clients dans un ERP moderne, sécurisé et facile à utiliser.
              </p>

              <div className="hero-actions">
                <a href="/register" className="btn btn-primary">Essai gratuit de 7 jours →</a>
                <a href="#modules" className="btn btn-outline">Découvrir les modules</a>
              </div>

              <div className="hero-proof">
                <span>Installation rapide</span>
                <span>Support dédié</span>
                <span>Données sécurisées</span>
              </div>
            </div>

            <div style={{ perspective: '1000px', width: '100%' }}>
              <div 
                className="dashboard" 
                aria-label="Aperçu du tableau de bord ERP"
                style={{ 
                  transform: `rotateX(${mousePos.y}deg) rotateY(${mousePos.x}deg)`,
                  transition: 'transform 0.1s ease-out',
                  transformStyle: 'preserve-3d',
                  position: 'relative'
                }}
              >
              <div className="dashboard-inner">
                <div className="dashboard-top">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>

                <div className="dashboard-body">
                  <aside className="sidebar">
                    <div className="side-item active"></div>
                    <div className="side-item"></div>
                    <div className="side-item"></div>
                    <div className="side-item"></div>
                    <div className="side-item"></div>
                  </aside>

                  <div className="dash-content">
                    <div className="dash-title"></div>

                    <div className="metric-grid">
                      <div className="metric">
                        <small>Chiffre d&apos;affaires</small>
                        <strong>48 750 $</strong>
                      </div>
                      <div className="metric">
                        <small>Commandes</small>
                        <strong>1 284</strong>
                      </div>
                      <div className="metric">
                        <small>Clients actifs</small>
                        <strong>438</strong>
                      </div>
                    </div>

                    <div className="chart-card">
                      <strong>Performance mensuelle</strong>
                      <div className="chart-bars">
                        <div className="bar" style={{ height: "40%" }}></div>
                        <div className="bar" style={{ height: "58%" }}></div>
                        <div className="bar" style={{ height: "46%" }}></div>
                        <div className="bar" style={{ height: "72%" }}></div>
                        <div className="bar" style={{ height: "62%" }}></div>
                        <div className="bar" style={{ height: "88%" }}></div>
                        <div className="bar" style={{ height: "78%" }}></div>
                        <div className="bar" style={{ height: "96%" }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>

        
        <section className="cta-banner animate-on-scroll">
          <div className="container">
            <p style={{ textAlign: 'center', marginTop: '20px', marginBottom: '20px', fontWeight: 600, fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted)' }}>Une solution adaptée aux PME, grandes entreprises et institutions</p>
            <div className="logo-row">
              <span>INDUSTRIE</span>
              <span>SANTÉ</span>
              <span>COMMERCE</span>
              <span>SERVICES</span>
              <span>ADMINISTRATION</span>
            </div>
          </div>
        </section>

        {/* SECTION MARQUEE */}
        <section className="marquee-section animate-on-scroll" style={{ background: 'var(--light)', padding: '20px 0', borderBottom: '1px solid var(--border)' }}>
          <div className="marquee-container" style={{ overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <div className="marquee-content" style={{ display: 'inline-block', animation: 'marquee 25s linear infinite' }}>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Pharmacies Plus</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ TechCorp Solutions</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Supermarchés K</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ BTP Construction</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Agence Digitale PRO</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Pharmacies Plus</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ TechCorp Solutions</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Supermarchés K</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ BTP Construction</span>
              <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Agence Digitale PRO</span>
            </div>
          </div>
        </section>

        <section className="section animate-on-scroll" id="modules">
          <div className="container">
            <div className="section-heading">
              <span>Modules complets</span>
              <h2>Tout ce dont votre entreprise a besoin</h2>
              <p>
                Activez uniquement les modules utiles à votre organisation et ajoutez-en
                progressivement selon votre croissance.
              </p>
            </div>

            <div className="features-grid">
              <article className="feature-card">
                <div className="icon">📊</div>
                <h3>Finance & Comptabilité</h3>
                <p>Facturation, dépenses, trésorerie, budgets, journaux comptables et rapports financiers.</p>
              </article>

              <article className="feature-card">
                <div className="icon">🧾</div>
                <h3>Facturation & Abonnements</h3>
                <p>Abonnements clients, factures récurrentes générées à chaque échéance, relances et suivi des impayés.</p>
              </article>

              <article className="feature-card">
                <div className="icon">📦</div>
                <h3>Stocks & Entrepôts</h3>
                <p>Suivi des mouvements, inventaires, alertes de rupture, lots et gestion multi-entrepôts.</p>
              </article>

              <article className="feature-card">
                <div className="icon">🤝</div>
                <h3>CRM & Ventes</h3>
                <p>Prospects, clients, opportunités, devis, commandes et suivi complet du cycle commercial.</p>
              </article>

              <article className="feature-card">
                <div className="icon">👥</div>
                <h3>Ressources humaines</h3>
                <p>Dossiers employés, présence, congés, contrats, paie, évaluations et recrutement.</p>
              </article>

              <article className="feature-card">
                <div className="icon">🛒</div>
                <h3>Achats & Fournisseurs</h3>
                <p>Demandes d’achat, bons de commande, fournisseurs, réceptions et contrôle des coûts.</p>
              </article>

              <article className="feature-card">
                <div className="icon">📁</div>
                <h3>Projets & Opérations</h3>
                <p>Planification, tâches, équipes, budgets, échéances, documents et suivi de performance.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section benefits animate-on-scroll" id="avantages">
          <div className="container split">
            <div className="visual-panel">
              <div className="floating-card one">
                <strong>Ventes du mois</strong>
                <div className="mini-line primary"></div>
                <div className="mini-line medium"></div>
              </div>

              <div className="floating-card two">
                <strong>Stock disponible</strong>
                <div className="mini-line primary short"></div>
                <div className="mini-line"></div>
              </div>

              <div className="floating-card three">
                <strong>Productivité</strong>
                <div className="mini-line primary"></div>
                <div className="mini-line short"></div>
              </div>
            </div>

            <div className="content-copy">
              <h2>Des décisions plus rapides grâce aux données en temps réel</h2>
              <p>
                kassOne transforme vos données opérationnelles en tableaux de bord clairs,
                afin que vos responsables puissent anticiper, décider et agir rapidement.
              </p>

              <div className="check-list">
                <div className="check-item">
                  <span className="check-icon">✓</span>
                  <div>
                    <strong>Vue globale de l’entreprise</strong>
                    <span>Suivez les indicateurs essentiels depuis un tableau de bord unique.</span>
                  </div>
                </div>

                <div className="check-item">
                  <span className="check-icon">✓</span>
                  <div>
                    <strong>Automatisation des tâches</strong>
                    <span>Réduisez les saisies manuelles, les erreurs et les délais de traitement.</span>
                  </div>
                </div>

                <div className="check-item">
                  <span className="check-icon">✓</span>
                  <div>
                    <strong>Sécurité et traçabilité</strong>
                    <span>Gérez les rôles, permissions, historiques et validations internes.</span>
                  </div>
                </div>
              </div>

              <a href="/register" className="btn btn-primary">Créer mon compte</a>
            </div>
          </div>
        </section>

        <section className="stats">
          <div className="container stats-grid">
            <div className="stat">
              <strong>40%</strong>
              <span>de gain de productivité</span>
            </div>
            <div className="stat">
              <strong>60%</strong>
              <span>de tâches manuelles en moins</span>
            </div>
            <div className="stat">
              <strong>99,9%</strong>
              <span>de disponibilité</span>
            </div>
            <div className="stat">
              <strong>24/7</strong>
              <span>accès sécurisé</span>
            </div>
          </div>
        </section>

        <section className="section pricing animate-on-scroll" id="tarifs">
          <div className="container">
            <div className="section-heading">
              <span>Tarification flexible</span>
              <h2>Une offre adaptée à chaque organisation</h2>
              <p>Les prix peuvent être ajustés selon le nombre d’utilisateurs, les modules et le niveau de personnalisation.</p>
            </div>

            <div className="pricing-grid">
              <article className="price-card">
                <h3>Essentiel</h3>
                <p>Pour les petites entreprises qui souhaitent digitaliser leurs opérations.</p>
                <div className="price">49 $ <small>/ mois</small></div>
                <ul className="price-features">
                  <li>5 utilisateurs</li>
                  <li>Ventes et facturation</li>
                  <li>Gestion des stocks</li>
                  <li>Rapports standards</li>
                  <li>Support par email</li>
                </ul>
                <a href="/register" className="btn btn-outline">Essai gratuit de 7 jours</a>
              </article>

              <article className="price-card popular">
                <span className="popular-label">Le plus populaire</span>
                <h3>Business</h3>
                <p>Pour les PME qui veulent centraliser et automatiser leur gestion.</p>
                <div className="price">149 $ <small>/ mois</small></div>
                <ul className="price-features">
                  <li>25 utilisateurs</li>
                  <li>Tous les modules essentiels</li>
                  <li>CRM et ressources humaines</li>
                  <li>Tableaux de bord avancés</li>
                  <li>Support prioritaire</li>
                </ul>
                <a href="/register" className="btn btn-primary">Essai gratuit de 7 jours</a>
              </article>

              <article className="price-card">
                <h3>Entreprise</h3>
                <p>Pour les grandes structures avec des processus spécifiques et complexes.</p>
                <div className="price">Sur devis</div>
                <ul className="price-features">
                  <li>Utilisateurs illimités</li>
                  <li>Modules personnalisés</li>
                  <li>Intégrations API</li>
                  <li>Déploiement cloud ou local</li>
                  <li>Accompagnement dédié</li>
                </ul>
                <a href="#contact" className="btn btn-outline">Demander un devis</a>
              </article>
            </div>
          </div>
        </section>

        <section className="section testimonials animate-on-scroll" id="temoignages">
          <div className="container">
            <div className="section-heading">
              <span>Témoignages</span>
              <h2>Des entreprises mieux organisées</h2>
              <p>Quelques exemples de résultats obtenus après la centralisation des opérations.</p>
            </div>

            
            
            <div className="carousel-container" style={{ overflow: 'hidden', position: 'relative', width: '100%', padding: '20px 0' }}>
              <div className="carousel-track" style={{ 
                  display: 'flex', 
                  transition: 'transform 0.6s ease-in-out', 
                  transform: `translateX(-${testimonialIndex * (100 / 3)}%)` 
              }}>
                {testimonialsData.map((t, index) => (
                  <article key={index} className="testimonial" style={{ flex: '0 0 calc(33.333% - 20px)', margin: '0 10px', minWidth: '300px' }}>
                    <div className="stars">⭐⭐⭐⭐⭐</div>
                    <p>« {t.text} »</p>
                    <div className="author">
                      <div className="avatar">{t.initials}</div>
                      <div>
                        <strong>{t.name}</strong>
                        <small>{t.role}</small>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px', gap: '10px' }}>
                {Array.from({ length: testimonialsData.length - 2 }).map((_, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setTestimonialIndex(idx)}
                    style={{
                      width: '12px', height: '12px', borderRadius: '50%', border: 'none', cursor: 'pointer',
                      background: testimonialIndex === idx ? 'var(--primary)' : 'var(--border)',
                      transition: 'background 0.3s'
                    }}
                    aria-label={`Aller à la page ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ padding: 0 }}>
          <div className="cta-box" style={{ borderRadius: 0, padding: '40px 5%', display: 'flex', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', textAlign: 'left', gap: '60px' }}>
            <div style={{ maxWidth: '700px' }}>
              <h2 style={{ marginBottom: '15px' }}>Prêt à moderniser votre entreprise ?</h2>
              <p style={{ margin: 0 }}>Découvrez comment kassOne peut simplifier vos opérations, améliorer votre productivité et soutenir votre croissance.</p>
            </div>
            <a href="/register" className="btn btn-primary" style={{ background: 'var(--white)', color: 'var(--primary-dark)', border: 'none', whiteSpace: 'nowrap', padding: '16px 32px', fontSize: '1.1rem' }}>Créer un compte</a>
          </div>
        </section>

{/* SECTION FAQ */}
        <section className="faq-section animate-on-scroll" style={{ padding: '80px 0', background: 'var(--white)' }}>
          <div className="container">
            <div className="section-header" style={{ textAlign: 'center', marginBottom: '50px' }}>
              <span className="badge">FAQ</span>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--dark)' }}>Questions fréquentes</h2>
              <p style={{ color: 'var(--text)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>Tout ce que vous devez savoir sur kassOne.</p>
            </div>
            <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {[
                { q: "Combien de temps prend l'installation ?", a: "Moins de 2 minutes. Notre système est conçu pour être prêt à l'emploi immédiatement après la création de votre compte." },
                { q: "Mes données sont-elles en sécurité ?", a: "Absolument. Nous utilisons un chiffrement de bout en bout et des serveurs sécurisés certifiés ISO 27001." },
                { q: "Puis-je changer d'abonnement plus tard ?", a: "Oui, vous pouvez faire évoluer votre abonnement à tout moment depuis votre tableau de bord." },
                { q: "Une formation est-elle nécessaire ?", a: "Non, l'interface est intuitive. Nous fournissons cependant des tutoriels et un support technique réactif." }
              ].map((faq, index) => (
                <div key={index} style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', background: 'var(--light)' }}>
                  <button 
                    onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                    style={{ width: '100%', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: '1.1rem', fontWeight: 600, color: 'var(--dark)' }}
                  >
                    {faq.q}
                    <span style={{ fontSize: '1.5rem', transform: openFaqIndex === index ? 'rotate(45deg)' : 'none', transition: 'transform 0.3s ease' }}>+</span>
                  </button>
                  <div style={{ maxHeight: openFaqIndex === index ? '200px' : '0', overflow: 'hidden', transition: 'max-height 0.4s ease' }}>
                    <div style={{ padding: '0 20px 20px 20px', color: 'var(--text)' }}>
                      {faq.a}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-light" id="contact">
          <div className="container contact-grid">
            <div className="contact-info">
              <span style={{ color: "var(--primary)", fontWeight: 800, textTransform: "uppercase" }}>Contact</span>
              <h2>Parlons de votre projet ERP</h2>
              <p>
                Présentez-nous vos besoins. Notre équipe vous proposera une démonstration
                et une configuration adaptée à votre entreprise.
              </p>

              <div className="contact-detail">
                <span className="icon" style={{ margin:0, width:42, height:42 }}>✉</span>
                <span>support@kassbusiness.com</span>
              </div>

              <div className="contact-detail">
                <span className="icon" style={{ margin:0, width:42, height:42 }}>☎</span>
                <span>+243 832 103 454 / +243 852 177 034</span>
              </div>

              <div className="contact-detail">
                <span className="icon" style={{ margin:0, width:42, height:42 }}>📍</span>
                <span>Kinshasa, République Démocratique du Congo</span>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleFormSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Nom complet</label>
                  <input id="name" type="text" placeholder="Votre nom" required />
                </div>

                <div className="form-group">
                  <label htmlFor="company">Entreprise</label>
                  <input id="company" type="text" placeholder="Nom de l’entreprise" required />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Adresse email</label>
                  <input id="email" type="email" placeholder="vous@entreprise.com" required />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Téléphone</label>
                  <input id="phone" type="tel" placeholder="+243 ..." />
                </div>

                <div className="form-group full">
                  <label htmlFor="message">Votre besoin</label>
                  <textarea id="message" placeholder="Décrivez brièvement votre entreprise et les modules recherchés..." required></textarea>
                </div>
              </div>

              <button type="submit" className="btn btn-primary">Envoyer la demande</button>
              {formMessage && <p style={{ marginTop: 15, color: "var(--accent)", fontWeight: 600 }}>{formMessage}</p>}
            </form>
          </div>
        </section>
      </main>

      <footer>
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#accueil" className="logo" style={{ color: "white" }}>
                <img src="/logo_v2.png" alt="kassOne Logo" width={160} height={60} style={{ objectFit: 'contain' }} />
              </a>
              <p>La plateforme de gestion tout-en-un conçue pour accompagner la transformation numérique des entreprises.</p>
            </div>

            <div className="footer-col">
              <h4>Solution</h4>
              <a href="#modules">Modules</a>
              <a href="#avantages">Avantages</a>
              <a href="#tarifs">Tarifs</a>
            </div>

            <div className="footer-col">
              <h4>Entreprise</h4>
              <a href="/about">À propos</a>
              <a href="/partners">Partenaires</a>
              <a href="/careers">Carrières</a>
            </div>

            <div className="footer-col">
              <h4>Support</h4>
              <a href="#contact">Contact</a>
              <a href="/documentation">Documentation</a>
              <a href="/privacy">Confidentialité</a>
            </div>
          </div>

          <div className="copyright">
            © {new Date().getFullYear()} kassOne. Tous droits réservés.
          </div>
        </div>
      </footer>

      {/* Chat Widget */}
      {/* LIVE NOTIFICATIONS */}
      {notification && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          left: '30px',
          background: 'var(--white)',
          padding: '15px 20px',
          borderRadius: '12px',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)',
          display: 'flex',
          gap: '15px',
          alignItems: 'center',
          zIndex: 9999,
          animation: 'slideUp 0.5s ease-out',
        }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
            🔔
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--dark)', fontSize: '0.95rem' }}>{notification.title}</div>
            <div style={{ color: 'var(--text)', fontSize: '0.85rem' }}>{notification.desc}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.75rem', marginTop: '4px' }}>{notification.time}</div>
          </div>
        </div>
      )}

      <div className="chat-widget">
        <div className={"chat-window " + (isChatOpen ? 'open' : '')}>
          <div className="chat-header">
            <span>
              <div className="chat-header-dot"></div>
              Support en ligne
            </span>
            <button className="chat-close" onClick={() => setIsChatOpen(false)}>✕</button>
          </div>
          <div className="chat-body" id="chat-body">
            {chatMessages.map((msg, i) => (
              <div key={i} className={"chat-bubble " + msg.sender}>
                {msg.text}
              </div>
            ))}
          </div>
          <div className="chat-footer">
            <form className="chat-input-wrapper" onSubmit={async (e) => {
              e.preventDefault();
              if (!chatInput.trim()) return;
              
              const currentText = chatInput;
              setChatInput("");
              
              // Optimistic UI update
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
                  
                  // Refetch to ensure sync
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
                placeholder="Écrivez votre message..." 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button type="submit" className="chat-send">➤</button>
            </form>
          </div>
        </div>
        
        <button 
          className="chat-button"
          onClick={() => setIsChatOpen(!isChatOpen)}
          aria-label="Ouvrir le chat"
        >
          {isChatOpen ? '✕' : '💬'}
        </button>
      </div>
    </>
  )
}
