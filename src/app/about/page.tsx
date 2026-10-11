import Link from "next/link";
export default function AboutPage() {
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
        .hero-banner { padding: 100px 5% 80px; background: linear-gradient(135deg, var(--darker) 0%, var(--dark) 100%); color: white; text-align: center; position: relative; overflow: hidden; }
        .hero-banner::before { content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle at center, rgba(79, 70, 229, 0.15) 0%, transparent 50%); pointer-events: none; }
        .hero-title { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 800; margin-bottom: 20px; letter-spacing: -0.02em; }
        .hero-subtitle { font-size: 1.2rem; color: #cbd5e1; max-width: 700px; margin: 0 auto; line-height: 1.6; }
        .page-container { max-width: 1000px; margin: 0 auto; padding: 80px 5%; }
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
        <h1 className="hero-title">Notre Histoire</h1>
        <p className="hero-subtitle">Découvrez la vision et l&apos;équipe derrière kassOne, l&apos;ERP nouvelle génération pour les entreprises ambitieuses.</p>
      </div>
      
      <main className="page-container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '60px', alignItems: 'center', marginBottom: '80px' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--dark)', marginBottom: '20px' }}>Notre mission</h2>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text)' }}>
              Nous croyons que chaque entreprise mérite des outils puissants, intuitifs et unifiés. Notre mission est d&apos;éliminer la complexité technologique pour vous permettre de vous concentrer sur ce qui compte vraiment : votre croissance.
            </p>
          </div>
          <div style={{ background: 'var(--light)', padding: '40px', borderRadius: '24px', border: '1px solid var(--border)', position: 'relative' }}>
             <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, background: 'var(--accent)', borderRadius: '50%', filter: 'blur(30px)', opacity: 0.5 }}></div>
             <h3 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '15px' }}>Vision 2030</h3>
             <p style={{ color: 'var(--dark)', lineHeight: 1.6 }}>Devenir la plateforme de référence pour la gestion d&apos;entreprise en Afrique et en Europe, en connectant des millions d&apos;utilisateurs.</p>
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
