import Link from "next/link";
export default function CareersPage() {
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
        .hero-banner { padding: 100px 5% 80px; background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white; text-align: center; position: relative; overflow: hidden; }
        .hero-title { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 800; margin-bottom: 20px; letter-spacing: -0.02em; }
        .hero-subtitle { font-size: 1.2rem; color: #cbd5e1; max-width: 700px; margin: 0 auto; line-height: 1.6; }
        .page-container { max-width: 800px; margin: 0 auto; padding: 80px 5%; }
        
        .job-card { display: flex; justify-content: space-between; align-items: center; padding: 25px 30px; border: 1px solid var(--border); border-radius: 12px; margin-bottom: 20px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); background: var(--white); }
        .job-card:hover { border-color: var(--primary); transform: translateX(10px); box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); }
        
        .btn-primary { display: inline-block; background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%); color: white; padding: 10px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; transition: all 0.3s ease; border: none; cursor: pointer; box-shadow: 0 4px 15px rgba(79, 70, 229, 0.2); }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(79, 70, 229, 0.4); }
        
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
        <h1 className="hero-title">Rejoignez l&apos;Aventure</h1>
        <p className="hero-subtitle">Nous construisons le futur de la gestion d&apos;entreprise. Venez nous aider à créer des outils qui ont un impact réel.</p>
      </div>
      
      <main className="page-container">
        <h2 style={{ fontSize: '2rem', color: 'var(--dark)', marginBottom: '40px' }}>Postes ouverts</h2>
        
        <div className="job-card">
          <div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--dark)', margin: '0 0 8px 0' }}>Développeur Full Stack (React / Node.js)</h3>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>CDI • Temps plein • Télétravail possible</span>
          </div>
          <button className="btn-primary">Postuler</button>
        </div>

        <div className="job-card">
          <div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--dark)', margin: '0 0 8px 0' }}>Product Designer (UI/UX)</h3>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>CDI • Temps plein • Hybride / Paris</span>
          </div>
          <button className="btn-primary">Postuler</button>
        </div>

        <div className="job-card">
          <div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--dark)', margin: '0 0 8px 0' }}>Commercial / Account Executive</h3>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>CDI • Temps plein • Remote</span>
          </div>
          <button className="btn-primary">Postuler</button>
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
