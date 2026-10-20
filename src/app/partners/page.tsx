import Link from "next/link";
export default function PartnersPage() {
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
        .hero-banner { padding: 100px 5% 80px; background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%); color: white; text-align: center; position: relative; overflow: hidden; }
        .hero-title { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 800; margin-bottom: 20px; letter-spacing: -0.02em; }
        .hero-subtitle { font-size: 1.2rem; color: #cbd5e1; max-width: 700px; margin: 0 auto; line-height: 1.6; }
        .page-container { max-width: 1000px; margin: 0 auto; padding: 80px 5%; }
        
        .premium-card { background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 40px; transition: all 0.3s ease; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
        .premium-card:hover { transform: translateY(-5px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); border-color: rgba(79, 70, 229, 0.3); }
        
        .btn-primary { display: inline-block; background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; transition: all 0.3s ease; border: none; cursor: pointer; box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4); text-align: center; width: 100%; box-sizing: border-box; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(79, 70, 229, 0.5); }
        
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
        <h1 className="hero-title">Programme Partenaires</h1>
        <p className="hero-subtitle">Rejoignez l&apos;écosystème kassOne. Devenez revendeur ou intégrateur et générez de nouveaux revenus récurrents.</p>
      </div>
      
      <main className="page-container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
          
          <div className="premium-card">
            <div style={{ width: 60, height: 60, background: 'var(--light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '20px' }}>💼</div>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--dark)', marginBottom: '15px' }}>Revendeurs</h3>
            <p style={{ lineHeight: 1.6, marginBottom: '25px', color: 'var(--text)' }}>Distribuez nos solutions à vos clients et gagnez des marges importantes (jusqu&apos;à 30%) sur les abonnements récurrents.</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '30px', color: 'var(--muted)', lineHeight: 1.8 }}>
              <li>Support dédié VIP</li>
              <li>Outils marketing fournis</li>
              <li>Formation gratuite de vos équipes</li>
            </ul>
            <Link href="/#contact" className="btn-primary">Devenir Revendeur</Link>
          </div>

          <div className="premium-card">
            <div style={{ width: 60, height: 60, background: 'var(--light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '20px' }}>🛠️</div>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--dark)', marginBottom: '15px' }}>Intégrateurs & Agences</h3>
            <p style={{ lineHeight: 1.6, marginBottom: '25px', color: 'var(--text)' }}>Accompagnez les entreprises dans le déploiement de kassOne et facturez vos propres services d&apos;intégration experte.</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '30px', color: 'var(--muted)', lineHeight: 1.8 }}>
              <li>Accès API & Webhooks exclusif</li>
              <li>Mise en relation clients</li>
              <li>Programme de certification kassOne</li>
            </ul>
            <Link href="/#contact" className="btn-primary" style={{ background: 'var(--dark)' }}>Devenir Intégrateur</Link>
          </div>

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
