const fs = require('fs');
const path = require('path');

let content = fs.readFileSync(path.join(__dirname, 'src/components/LandingPageEnhanced.tsx'), 'utf-8');

// 1. Add new state variables for Dark Mode, FAQ, Live Notifications
content = content.replace(
  'const [chatMessages, setChatMessages] = useState',
  `const [isDarkMode, setIsDarkMode] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [notification, setNotification] = useState<{ title: string; desc: string; time: string } | null>(null);

  // Hook pour les notifications live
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
      setTimeout(() => setNotification(null), 4000); // Hide after 4 seconds
    }, 8000); // Show every 8 seconds
    return () => clearInterval(interval);
  }, []);

  const [chatMessages, setChatMessages] = useState`
);

// 2. Add Dark Mode Toggle to Header
content = content.replace(
  '<a href="/login" className="btn btn-primary nav-cta">Se connecter</a>',
  `<button 
    onClick={() => setIsDarkMode(!isDarkMode)} 
    className="theme-toggle" 
    aria-label="Basculer le thème"
    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.25rem', marginRight: '1rem', color: 'var(--text)' }}
  >
    {isDarkMode ? '☀️' : '🌙'}
  </button>
  <a href="/login" className="btn btn-primary nav-cta">Se connecter</a>`
);

// 3. Add .dark class logic and CSS variables override
content = content.replace(
  '<div className="landing-wrapper">',
  '<div className={`landing-wrapper ${isDarkMode ? "dark" : ""}`}>'
);

content = content.replace(
  '--radius: 18px;',
  `--radius: 18px;
        }

        .landing-wrapper.dark {
          --primary: #4f73fc;
          --primary-dark: #8ba2ff;
          --dark: #f7f9fc;
          --text: #a0aec0;
          --muted: #718096;
          --light: #0f172a;
          --white: #1e293b;
          --border: #334155;
          --shadow: 0 18px 50px rgba(0, 0, 0, 0.40);
        `
);

// 4. Marquee (Scrolling Logos) below the header/hero
const marqueeHtml = `
      {/* SECTION MARQUEE */}
      <section className="marquee-section" style={{ background: 'var(--light)', padding: '20px 0', borderBottom: '1px solid var(--border)' }}>
        <div className="marquee-container" style={{ overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
          <div className="marquee-content" style={{ display: 'inline-block', animation: 'marquee 25s linear infinite' }}>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Pharmacies Plus</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ TechCorp Solutions</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Supermarchés K</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ BTP Construction</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Agence Digitale PRO</span>
            {/* Repeat for seamless scrolling */}
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Pharmacies Plus</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ TechCorp Solutions</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Supermarchés K</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ BTP Construction</span>
            <span style={{ margin: '0 40px', fontSize: '1.2rem', fontWeight: 600, color: 'var(--muted)', opacity: 0.6 }}>⭐ Agence Digitale PRO</span>
          </div>
        </div>
      </section>
`;

content = content.replace(
  '</section>\n\n        <section className="features" id="modules">',
  `</section>\n${marqueeHtml}\n        <section className="features" id="modules">`
);

// 5. 3D Hero Mockup & onMouseMove logic
content = content.replace(
  'const [isMenuOpen, setIsMenuOpen] = useState(false)',
  `const [mousePos, setMousePos] = useState({ x: 0, y: 0 });\n  const [isMenuOpen, setIsMenuOpen] = useState(false)`
);

content = content.replace(
  '<section className="hero" id="accueil">',
  '<section className="hero" id="accueil" onMouseMove={(e) => { if(typeof window !== "undefined") { setMousePos({ x: (e.clientX / window.innerWidth - 0.5) * 20, y: (e.clientY / window.innerHeight - 0.5) * -20 }) } }}>'
);

const hero3DMockup = `
            <div className="hero-image animate-fade-in-up" style={{ animationDelay: '.2s', perspective: '1000px' }}>
              <div 
                className="mockup-container" 
                style={{ 
                  transform: \`rotateX(\${mousePos.y}deg) rotateY(\${mousePos.x}deg)\`,
                  transition: 'transform 0.1s ease-out',
                  transformStyle: 'preserve-3d',
                  position: 'relative'
                }}
              >
                <div className="floating-card" style={{ top: '-10%', left: '-10%', transform: 'translateZ(50px)' }}>
                  <span className="icon">📈</span>
                  <div className="info">
                    <strong>+24%</strong>
                    <span>Croissance ce mois</span>
                  </div>
                </div>
                
                <div style={{ background: 'var(--white)', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow)', border: '1px solid var(--border)', transform: 'translateZ(20px)' }}>
                  <div style={{ height: '40px', background: 'var(--light)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 15px', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff5f56' }}></div>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ffbd2e' }}></div>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#27c93f' }}></div>
                    <div style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--muted)', fontWeight: 600 }}>kassOne Dashboard</div>
                  </div>
                  <div style={{ padding: '20px', display: 'flex', gap: '20px' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                       <div style={{ height: '80px', background: 'var(--light)', borderRadius: '8px', padding: '15px' }}>
                         <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Revenus Totaux</div>
                         <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--dark)' }}>12 450 €</div>
                       </div>
                       <div style={{ height: '150px', background: 'var(--light)', borderRadius: '8px' }}></div>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                       <div style={{ height: '110px', background: 'var(--light)', borderRadius: '8px' }}></div>
                       <div style={{ height: '120px', background: 'var(--light)', borderRadius: '8px' }}></div>
                    </div>
                  </div>
                </div>

                <div className="floating-card" style={{ bottom: '-5%', right: '-5%', animationDelay: '.5s', transform: 'translateZ(70px)' }}>
                  <span className="icon">🛡️</span>
                  <div className="info">
                    <strong>Sécurisé</strong>
                    <span>Chiffrement AES-256</span>
                  </div>
                </div>
              </div>
            </div>
`;

// Use a simple replacement for the hero image section
const split1 = content.split('<div className="hero-image animate-fade-in-up"');
if (split1.length > 1) {
    const split2 = split1[1].split('</div>\n          </div>\n        </div>\n      </section>');
    if(split2.length > 1) {
        content = split1[0] + hero3DMockup + '\n          </div>\n        </div>\n      </section>' + split2[1];
    }
}


// 6. Interactive FAQ Accordion
const faqHtml = `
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
              { q: "Mes données sont-elles en sécurité ?", a: "Absolument. Nous utilisons un chiffrement de bout en bout et des serveurs sécurisés certifiés ISO 27001 pour garantir la confidentialité absolue de vos données." },
              { q: "Puis-je changer d'abonnement plus tard ?", a: "Oui, vous pouvez faire évoluer votre abonnement à tout moment depuis votre tableau de bord sans aucune interruption de service." },
              { q: "Une formation est-elle nécessaire ?", a: "Non, l'interface est conçue pour être extrêmement intuitive. Cependant, nous fournissons des tutoriels vidéos et un support technique réactif." }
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
`;

content = content.replace(
  '        <section className="cta-banner">',
  `${faqHtml}\n        <section className="cta-banner">`
);

// 7. Live Notifications Component
const notificationHtml = `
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
`;

content = content.replace(
  '      <div className="chat-widget">',
  `${notificationHtml}\n      <div className="chat-widget">`
);

// 8. Add Animations CSS (Marquee, SlideUp)
const animationsCss = `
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
`;

content = content.replace(
  '        @keyframes pulse {',
  `${animationsCss}\n        @keyframes pulse {`
);

// 9. Add IntersectionObserver logic for .animate-on-scroll
content = content.replace(
  '// Un simple observer pour animer les barres de stats',
  `// Observer pour les animations au scroll globales
    const mainObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.animate-on-scroll').forEach((el) => mainObserver.observe(el));

    // Un simple observer pour animer les barres de stats`
);

// 10. Add .animate-on-scroll class to major sections
content = content.replace(/className="features"/g, 'className="features animate-on-scroll"');
content = content.replace(/className="benefits"/g, 'className="benefits animate-on-scroll"');
content = content.replace(/className="pricing"/g, 'className="pricing animate-on-scroll"');
content = content.replace(/className="testimonials"/g, 'className="testimonials animate-on-scroll"');

fs.writeFileSync(path.join(__dirname, 'src/components/LandingPageEnhanced.tsx'), content);
console.log('Script executed successfully!');
