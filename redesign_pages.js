const fs = require('fs');
const path = require('path');

const cssStyles = `
<style>
  :root {
    --primary: #4f46e5;
    --primary-dark: #4338ca;
    --accent: #06b6d4;
    --dark: #0f172a;
    --darker: #020617;
    --light: #f8fafc;
    --white: #ffffff;
    --text: #334155;
    --muted: #64748b;
    --border: #e2e8f0;
  }
  
  body { margin: 0; font-family: 'Inter', sans-serif; background: var(--bg, var(--white)); color: var(--text); }
  
  .navbar {
    padding: 20px 5%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    position: sticky;
    top: 0;
    z-index: 100;
    border-bottom: 1px solid rgba(226, 232, 240, 0.5);
  }
  
  .hero-banner {
    padding: 100px 5% 80px;
    background: linear-gradient(135deg, var(--darker) 0%, var(--dark) 100%);
    color: white;
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  
  .hero-banner::before {
    content: '';
    position: absolute;
    top: -50%; left: -50%; width: 200%; height: 200%;
    background: radial-gradient(circle at center, rgba(79, 70, 229, 0.15) 0%, transparent 50%);
    pointer-events: none;
  }
  
  .hero-title { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 800; margin-bottom: 20px; letter-spacing: -0.02em; }
  .hero-subtitle { font-size: 1.2rem; color: #cbd5e1; max-width: 700px; margin: 0 auto; line-height: 1.6; }
  
  .page-container { max-width: 1000px; margin: 0 auto; padding: 80px 5%; }
  
  .premium-card {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 30px;
    transition: all 0.3s ease;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  }
  .premium-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    border-color: rgba(79, 70, 229, 0.3);
  }
  
  .btn-primary {
    display: inline-block;
    background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
    color: white;
    padding: 14px 28px;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    transition: all 0.3s ease;
    border: none;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);
  }
  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(79, 70, 229, 0.5);
  }
  
  /* Footer */
  .footer { background: var(--light); padding: 80px 5% 40px; border-top: 1px solid var(--border); }
  .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 40px; max-width: 1200px; margin: 0 auto; }
  .footer h4 { color: var(--dark); font-size: 1.1rem; margin-bottom: 20px; }
  .footer a { display: block; color: var(--muted); text-decoration: none; margin-bottom: 12px; transition: color 0.2s; }
  .footer a:hover { color: var(--primary); }
</style>
`;

const NavAndFooter = (content) => \`
      <header className="navbar">
        <a href="/">
          <img src="/logo_v2.png" alt="kassOne Logo" width={140} height={45} style={{ objectFit: 'contain' }} />
        </a>
        <a href="/" style={{ color: 'var(--dark)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>Retour à l'accueil</a>
      </header>
      
      \${content}
      
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <img src="/logo_v2.png" alt="kassOne Logo" width={140} height={45} style={{ objectFit: 'contain', marginBottom: '20px' }} />
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>La plateforme de gestion tout-en-un conçue pour accompagner la transformation numérique des entreprises.</p>
          </div>
          <div>
            <h4>Solution</h4>
            <a href="/#modules">Modules</a>
            <a href="/#tarifs">Tarifs</a>
          </div>
          <div>
            <h4>Entreprise</h4>
            <a href="/about">À propos</a>
            <a href="/partners">Partenaires</a>
            <a href="/careers">Carrières</a>
          </div>
          <div>
            <h4>Support</h4>
            <a href="/#contact">Contact</a>
            <a href="/privacy">Confidentialité</a>
          </div>
        </div>
      </footer>
\`;

// 1. ABOUT
const aboutCode = \`export default function AboutPage() {
  return (
    <>
      \${cssStyles}
      \${NavAndFooter(\`
      <div className="hero-banner">
        <h1 className="hero-title">Notre Histoire</h1>
        <p className="hero-subtitle">Découvrez la vision et l'équipe derrière kassOne, l'ERP nouvelle génération pour les entreprises ambitieuses.</p>
      </div>
      
      <main className="page-container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '60px', alignItems: 'center', marginBottom: '80px' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--dark)', marginBottom: '20px' }}>Notre mission</h2>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text)' }}>
              Nous croyons que chaque entreprise mérite des outils puissants, intuitifs et unifiés. Notre mission est d'éliminer la complexité technologique pour vous permettre de vous concentrer sur ce qui compte vraiment : votre croissance.
            </p>
          </div>
          <div style={{ background: 'var(--light)', padding: '40px', borderRadius: '24px', border: '1px solid var(--border)', position: 'relative' }}>
             <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, background: 'var(--accent)', borderRadius: '50%', filter: 'blur(30px)', opacity: 0.5 }}></div>
             <h3 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '15px' }}>Vision 2030</h3>
             <p style={{ color: 'var(--dark)' }}>Devenir la plateforme de référence pour la gestion d'entreprise en Afrique et en Europe, en connectant des millions d'utilisateurs.</p>
          </div>
        </div>
      </main>
      \`)}
    </>
  )
}\`;
fs.writeFileSync(path.join(__dirname, 'src/app/about/page.tsx'), aboutCode);

// 2. PARTNERS
const partnersCode = \`export default function PartnersPage() {
  return (
    <>
      \${cssStyles}
      \${NavAndFooter(\`
      <div className="hero-banner" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)' }}>
        <h1 className="hero-title">Programme Partenaires</h1>
        <p className="hero-subtitle">Rejoignez l'écosystème kassOne. Devenez revendeur ou intégrateur et générez de nouveaux revenus récurrents.</p>
      </div>
      
      <main className="page-container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
          
          <div className="premium-card">
            <div style={{ width: 60, height: 60, background: 'var(--light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '20px', color: 'var(--primary)' }}>💼</div>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--dark)', marginBottom: '15px' }}>Revendeurs (Value Added)</h3>
            <p style={{ lineHeight: 1.6, marginBottom: '25px' }}>Distribuez nos solutions à vos clients et gagnez des marges importantes (jusqu'à 30%) sur les abonnements récurrents.</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '30px', color: 'var(--muted)' }}>
              <li>Support dédié</li>
              <li>Outils marketing fournis</li>
              <li>Formation gratuite</li>
            </ul>
            <a href="/#contact" className="btn-primary" style={{ width: '100%', textAlign: 'center' }}>Devenir Revendeur</a>
          </div>

          <div className="premium-card">
            <div style={{ width: 60, height: 60, background: 'var(--light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '20px', color: 'var(--accent)' }}>🛠️</div>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--dark)', marginBottom: '15px' }}>Intégrateurs & Agences</h3>
            <p style={{ lineHeight: 1.6, marginBottom: '25px' }}>Accompagnez les entreprises dans le déploiement de kassOne et facturez vos propres services d'intégration.</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '30px', color: 'var(--muted)' }}>
              <li>Accès API exclusif</li>
              <li>Mise en relation clients</li>
              <li>Certification kassOne</li>
            </ul>
            <a href="/#contact" className="btn-primary" style={{ width: '100%', textAlign: 'center', background: 'var(--dark)' }}>Devenir Intégrateur</a>
          </div>

        </div>
      </main>
      \`)}
    </>
  )
}\`;
fs.writeFileSync(path.join(__dirname, 'src/app/partners/page.tsx'), partnersCode);

// 3. CAREERS
const careersCode = \`export default function CareersPage() {
  return (
    <>
      \${cssStyles}
      <style>
        {\`
        .job-card {
          display: flex; justify-content: space-between; align-items: center;
          padding: 25px 30px; border: 1px solid var(--border); border-radius: 12px;
          margin-bottom: 20px; transition: all 0.2s; background: var(--white);
        }
        .job-card:hover { border-color: var(--primary); transform: translateX(5px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        \`}
      </style>
      \${NavAndFooter(\`
      <div className="hero-banner" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)' }}>
        <h1 className="hero-title">Rejoignez l'Aventure</h1>
        <p className="hero-subtitle">Nous construisons le futur de la gestion d'entreprise. Venez nous aider à créer des outils qui ont un impact réel.</p>
      </div>
      
      <main className="page-container" style={{ maxWidth: '800px' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--dark)', marginBottom: '30px' }}>Postes ouverts</h2>
        
        <div className="job-card">
          <div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--dark)', margin: '0 0 5px 0' }}>Développeur Full Stack (React / Node.js)</h3>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>CDI • Temps plein • Télétravail possible</span>
          </div>
          <button className="btn-primary" style={{ padding: '10px 20px' }}>Postuler</button>
        </div>

        <div className="job-card">
          <div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--dark)', margin: '0 0 5px 0' }}>Product Designer (UI/UX)</h3>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>CDI • Temps plein • Hybride</span>
          </div>
          <button className="btn-primary" style={{ padding: '10px 20px' }}>Postuler</button>
        </div>

        <div className="job-card">
          <div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--dark)', margin: '0 0 5px 0' }}>Commercial / Account Executive</h3>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>CDI • Temps plein • Paris / Remote</span>
          </div>
          <button className="btn-primary" style={{ padding: '10px 20px' }}>Postuler</button>
        </div>
      </main>
      \`)}
    </>
  )
}\`;
fs.writeFileSync(path.join(__dirname, 'src/app/careers/page.tsx'), careersCode);

// 4. PRIVACY
const privacyCode = \`export default function PrivacyPage() {
  return (
    <>
      \${cssStyles}
      \${NavAndFooter(\`
      <div className="hero-banner" style={{ padding: '80px 5% 60px' }}>
        <h1 className="hero-title" style={{ fontSize: '3rem' }}>Politique de Confidentialité</h1>
        <p className="hero-subtitle">Dernière mise à jour : Juillet 2026</p>
      </div>
      
      <main className="page-container" style={{ maxWidth: '800px' }}>
        <div className="premium-card" style={{ padding: '50px' }}>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--dark)', marginBottom: '20px' }}>1. Collecte des informations</h2>
          <p style={{ lineHeight: 1.8, marginBottom: '40px' }}>
            Nous recueillons des informations lorsque vous vous inscrivez sur notre site, lorsque vous vous connectez à votre compte, faites un achat, participez à un concours, et / ou lorsque vous vous déconnectez. Les informations recueillies incluent votre nom, votre adresse e-mail, numéro de téléphone, et / ou carte de crédit.
          </p>

          <h2 style={{ fontSize: '1.8rem', color: 'var(--dark)', marginBottom: '20px' }}>2. Utilisation des informations</h2>
          <p style={{ lineHeight: 1.8, marginBottom: '20px' }}>
            Toutes les informations que nous recueillons auprès de vous peuvent être utilisées pour :
          </p>
          <ul style={{ paddingLeft: '20px', marginBottom: '40px', lineHeight: 1.8, color: 'var(--muted)' }}>
            <li>Personnaliser votre expérience et répondre à vos besoins individuels</li>
            <li>Fournir un contenu publicitaire personnalisé</li>
            <li>Améliorer notre site Web et le service client</li>
            <li>Vous contacter par e-mail</li>
          </ul>

          <h2 style={{ fontSize: '1.8rem', color: 'var(--dark)', marginBottom: '20px' }}>3. Protection des données</h2>
          <p style={{ lineHeight: 1.8 }}>
            Nous mettons en œuvre une variété de mesures de sécurité pour préserver la sécurité de vos informations personnelles. Nous utilisons un cryptage à la pointe de la technologie pour protéger les informations sensibles transmises en ligne. Nous protégeons également vos informations hors ligne. Seuls les employés qui ont besoin d'effectuer un travail spécifique ont accès aux informations personnelles identifiables.
          </p>
        </div>
      </main>
      \`)}
    </>
  )
}\`;
fs.writeFileSync(path.join(__dirname, 'src/app/privacy/page.tsx'), privacyCode);

console.log('Pages generated!');
