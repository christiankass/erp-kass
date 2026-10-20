import Link from "next/link";
export default function PrivacyPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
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
        .navbar { padding: 20px 5%; display: flex; justify-content: space-between; align-items: center; background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(10px); position: sticky; top: 0; z-index: 100; border-bottom: 1px solid rgba(226, 232, 240, 0.5); }
        .hero-banner { padding: 80px 5% 60px; background: var(--light); color: var(--dark); text-align: center; border-bottom: 1px solid var(--border); }
        .hero-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 800; margin-bottom: 15px; letter-spacing: -0.02em; }
        .hero-subtitle { font-size: 1.1rem; color: var(--muted); max-width: 700px; margin: 0 auto; }
        .page-container { max-width: 800px; margin: 0 auto; padding: 60px 5% 100px; }
        
        .premium-card { background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 50px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03); }
        
        .footer { background: var(--light); padding: 80px 5% 40px; border-top: 1px solid var(--border); }
        .footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 40px; max-width: 1200px; margin: 0 auto; }
        .footer h4 { color: var(--dark); font-size: 1.1rem; margin-bottom: 20px; }
        .footer a { display: block; color: var(--muted); text-decoration: none; margin-bottom: 12px; transition: color 0.2s; }
        .footer a:hover { color: var(--primary); }
      `}} />
      
      <header className="navbar">
        <Link href="/"><img src="/logo_v2.png" alt="kassOne Logo" width={140} height={45} style={{ objectFit: 'contain' }} /></Link>
        <Link href="/" style={{ color: 'var(--dark)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>Retour à l&apos;accueil</Link>
      </header>
      
      <div className="hero-banner">
        <h1 className="hero-title">Politique de Confidentialité</h1>
        <p className="hero-subtitle">Dernière mise à jour : Juillet 2026</p>
      </div>
      
      <main className="page-container">
        <div className="premium-card">
          <h2 style={{ fontSize: '1.6rem', color: 'var(--dark)', marginBottom: '15px' }}>1. Collecte des informations</h2>
          <p style={{ lineHeight: 1.8, marginBottom: '35px', color: 'var(--text)' }}>
            Nous recueillons des informations lorsque vous vous inscrivez sur notre site, lorsque vous vous connectez à votre compte, faites un achat, participez à un concours, et / ou lorsque vous vous déconnectez. Les informations recueillies incluent votre nom, votre adresse e-mail, numéro de téléphone, et / ou carte de crédit.
          </p>

          <h2 style={{ fontSize: '1.6rem', color: 'var(--dark)', marginBottom: '15px' }}>2. Utilisation des informations</h2>
          <p style={{ lineHeight: 1.8, marginBottom: '15px', color: 'var(--text)' }}>
            Toutes les informations que nous recueillons auprès de vous peuvent être utilisées pour :
          </p>
          <ul style={{ paddingLeft: '20px', marginBottom: '35px', lineHeight: 1.8, color: 'var(--muted)' }}>
            <li>Personnaliser votre expérience et répondre à vos besoins individuels</li>
            <li>Fournir un contenu publicitaire personnalisé</li>
            <li>Améliorer notre site Web et le service client</li>
            <li>Vous contacter par e-mail</li>
          </ul>

          <h2 style={{ fontSize: '1.6rem', color: 'var(--dark)', marginBottom: '15px' }}>3. Protection des données</h2>
          <p style={{ lineHeight: 1.8, color: 'var(--text)' }}>
            Nous mettons en œuvre une variété de mesures de sécurité pour préserver la sécurité de vos informations personnelles. Nous utilisons un cryptage à la pointe de la technologie pour protéger les informations sensibles transmises en ligne. Nous protégeons également vos informations hors ligne. Seuls les employés qui ont besoin d&apos;effectuer un travail spécifique ont accès aux informations personnelles identifiables.
          </p>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-grid">
          <div style={{ gridColumn: '1 / -1', maxWidth: '300px' }}>
            <img src="/logo_v2.png" alt="kassOne Logo" width={140} height={45} style={{ objectFit: 'contain', marginBottom: '20px' }} />
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>La plateforme de gestion tout-en-un conçue pour accompagner la transformation numérique des entreprises.</p>
          </div>
          <div>
            <h4>Solution</h4>
            <Link href="/#modules">Modules</Link>
            <Link href="/#tarifs">Tarifs</Link>
          </div>
          <div>
            <h4>Entreprise</h4>
            <Link href="/about">À propos</Link>
            <Link href="/partners">Partenaires</Link>
            <Link href="/careers">Carrières</Link>
          </div>
          <div>
            <h4>Support</h4>
            <Link href="/#contact">Contact</Link>
            <Link href="/privacy">Confidentialité</Link>
          </div>
        </div>
      </footer>
    </>
  )
}
