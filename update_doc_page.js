const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/app/documentation/page.tsx');

const code = `"use client"

import { useState } from 'react';

const docsData = [
  {
    id: 'premiers-pas',
    icon: '🚀',
    color: 'var(--primary)',
    title: 'Premiers pas',
    desc: 'Apprenez à configurer votre entreprise, inviter vos collaborateurs et personnaliser votre tableau de bord.',
    content: \`
      <h3>1. Création du compte</h3>
      <p>Commencez par créer le profil de votre entreprise. Remplissez les informations légales (SIRET, Adresse) qui apparaîtront sur vos futures factures.</p>
      <h3>2. Invitation de l'équipe</h3>
      <p>Rendez-vous dans la section <strong>Ressources Humaines</strong> pour ajouter vos collaborateurs. Vous pourrez définir des rôles précis pour limiter leur accès (ex: le commercial ne voit pas la trésorerie).</p>
      <h3>3. Personnalisation</h3>
      <p>Dans les paramètres, ajoutez votre logo et choisissez vos couleurs pour que l'interface et vos documents pdf soient à l'image de votre marque.</p>
    \`
  },
  {
    id: 'stocks',
    icon: '📦',
    color: 'var(--accent)',
    title: 'Gestion des stocks',
    desc: 'Gérez vos inventaires, configurez les alertes de réapprovisionnement et suivez vos mouvements.',
    content: \`
      <h3>1. Ajout de produits</h3>
      <p>Dans la section Ventes > Produits, vous pouvez importer vos articles en masse via Excel ou les créer manuellement.</p>
      <h3>2. Mouvements de stock</h3>
      <p>Chaque vente déduit automatiquement la quantité en stock. Vous pouvez également faire des ajustements manuels en cas de perte ou d'inventaire physique.</p>
      <h3>3. Alertes</h3>
      <p>Définissez un "Seuil d'alerte" pour chaque produit. kassOne vous enverra une notification lorsque le stock sera bas pour anticiper vos achats.</p>
    \`
  },
  {
    id: 'finance',
    icon: '💳',
    color: 'var(--primary-dark)',
    title: 'Finance & Facturation',
    desc: 'Découvrez comment créer des devis, facturer vos clients et suivre vos indicateurs financiers.',
    content: \`
      <h3>1. Devis vers Facture</h3>
      <p>Créez un devis en quelques clics. Une fois accepté par le client, transformez-le en facture en 1 clic sans rien resaisir.</p>
      <h3>2. Suivi des paiements</h3>
      <p>Enregistrez les encaissements partiels ou totaux. Le tableau de bord financier vous alertera sur les factures en retard de paiement.</p>
      <h3>3. Rapprochement bancaire</h3>
      <p>Le module de journal de caisse vous permet de suivre précisément les entrées et sorties pour préparer votre comptabilité.</p>
    \`
  },
  {
    id: 'api',
    icon: '⚙️',
    color: '#8b5cf6',
    title: 'API & Intégrations',
    desc: 'Documentation technique pour connecter kassOne à vos propres outils (Webhooks, API REST).',
    content: \`
      <h3>1. Générer une clé API</h3>
      <p>Rendez-vous dans Paramètres > Développeurs pour générer votre token de sécurité.</p>
      <h3>2. Endpoints principaux</h3>
      <p>Nous proposons des endpoints RESTful pour créer des clients, récupérer l'état des stocks ou injecter des commandes issues de votre site E-commerce.</p>
      <h3>3. Webhooks</h3>
      <p>Abonnez-vous aux événements clés (ex: <code>invoice.paid</code> ou <code>stock.low</code>) pour déclencher des actions automatisées dans votre système d'information.</p>
    \`
  }
];

export default function DocumentationPage() {
  const [selectedDoc, setSelectedDoc] = useState(null);

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: \`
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
        
        .doc-card { background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 30px; transition: all 0.3s ease; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); cursor: pointer; }
        .doc-card:hover { transform: translateY(-5px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); border-color: rgba(79, 70, 229, 0.3); }
        
        /* Modal Styles */
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(5px); z-index: 1000; display: flex; justify-content: center; align-items: center; padding: 20px; animation: fadeIn 0.2s ease-out; }
        .modal-content { background: var(--white); width: 100%; max-width: 700px; max-height: 85vh; border-radius: 20px; overflow-y: auto; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); animation: slideUp 0.3s ease-out; display: flex; flex-direction: column; }
        .modal-header { padding: 30px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: var(--white); z-index: 10; border-top-left-radius: 20px; border-top-right-radius: 20px; }
        .modal-body { padding: 40px 30px; line-height: 1.8; color: var(--text); }
        .modal-body h3 { color: var(--dark); margin-top: 0; margin-bottom: 15px; font-size: 1.2rem; }
        .modal-body p { margin-bottom: 30px; }
        .modal-close { background: var(--light); border: none; width: 40px; height: 40px; border-radius: 50%; display: flex; justify-content: center; align-items: center; cursor: pointer; transition: background 0.2s; font-size: 1.2rem; color: var(--muted); }
        .modal-close:hover { background: #f1f5f9; color: var(--dark); }
        
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        
        .footer { background: var(--light); padding: 80px 5% 40px; border-top: 1px solid var(--border); }
        .footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 40px; max-width: 1200px; margin: 0 auto; }
        .footer h4 { color: var(--dark); font-size: 1.1rem; margin-bottom: 20px; }
        .footer a { display: block; color: var(--muted); text-decoration: none; margin-bottom: 12px; transition: color 0.2s; }
        .footer a:hover { color: var(--primary); }
      \`} />
      
      {/* Modal Render */}
      {selectedDoc && (
        <div className="modal-overlay" onClick={() => setSelectedDoc(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ width: 45, height: 45, background: 'var(--light)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', color: selectedDoc.color }}>{selectedDoc.icon}</div>
                <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--dark)' }}>{selectedDoc.title}</h2>
              </div>
              <button className="modal-close" onClick={() => setSelectedDoc(null)}>✕</button>
            </div>
            <div className="modal-body" dangerouslySetInnerHTML={{ __html: selectedDoc.content }} />
          </div>
        </div>
      )}

      <header className="navbar">
        <a href="/"><img src="/logo_v2.png" alt="kassOne Logo" width={140} height={45} style={{ objectFit: 'contain' }} /></a>
        <a href="/" style={{ color: 'var(--dark)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>Retour à l'accueil</a>
      </header>
      
      <div className="hero-banner">
        <h1 className="hero-title">Centre de Documentation</h1>
        <p className="hero-subtitle">Retrouvez tous les guides, tutoriels et références d'API pour maîtriser la plateforme kassOne.</p>
      </div>
      
      <main className="page-container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          
          {docsData.map((doc) => (
            <div key={doc.id} className="doc-card" onClick={() => setSelectedDoc(doc)}>
              <div style={{ width: 50, height: 50, background: 'var(--light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '20px', color: doc.color }}>{doc.icon}</div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--dark)', marginBottom: '10px' }}>{doc.title}</h3>
              <p style={{ color: 'var(--text)', lineHeight: 1.6 }}>{doc.desc}</p>
              <div style={{ marginTop: '20px', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                Lire la suite <span style={{ fontSize: '1.2rem' }}>→</span>
              </div>
            </div>
          ))}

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
            <a href="/documentation">Documentation</a>
            <a href="/privacy">Confidentialité</a>
          </div>
        </div>
      </footer>
    </>
  )
}
`;

fs.writeFileSync(filePath, code);
console.log('Documentation page with modal updated!');
