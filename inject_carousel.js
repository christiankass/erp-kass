const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/LandingPage.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// The testimonials data
const testimonials = [
  { text: "Nous avons enfin une vision claire de nos ventes, de nos stocks et de notre trésorerie en temps réel.", initials: "JM", name: "Jean M.", role: "Directeur général" },
  { text: "La mise en place a été rapide et nos équipes ont réduit considérablement les tâches manuelles.", initials: "SN", name: "Sarah N.", role: "Responsable administrative" },
  { text: "Les tableaux de bord nous permettent de prendre de meilleures décisions et de mieux contrôler les coûts.", initials: "PK", name: "Patrick K.", role: "Directeur financier" },
  { text: "Grâce à kassOne, notre gestion de paie est devenue un jeu d'enfant. Fini les erreurs de calcul.", initials: "LV", name: "Lucie V.", role: "DRH" },
  { text: "Le module d'achat nous a permis de réduire nos coûts d'approvisionnement de 15%.", initials: "MT", name: "Marc T.", role: "Responsable Achats" },
  { text: "L'interface est d'une fluidité incroyable. Nos équipes l'ont adoptée en seulement deux jours.", initials: "SL", name: "Sophie L.", role: "Chef de projet" },
  { text: "Un service client au top ! À chaque question, nous avons une réponse rapide et précise.", initials: "AB", name: "Amadou B.", role: "Gérant" },
  { text: "Nous gérons maintenant nos 5 boutiques depuis une seule interface centrale. Gain de temps monumental.", initials: "ED", name: "Elodie D.", role: "Directrice Réseau" },
];

const testimonialsArrayString = JSON.stringify(testimonials);

// 1. Add state variable
if (!content.includes('const [testimonialIndex, setTestimonialIndex]')) {
    content = content.replace(
        'const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);',
        `const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);\n  const [testimonialIndex, setTestimonialIndex] = useState(0);\n  const testimonialsData = ${testimonialsArrayString};`
    );
}

// 2. Add useEffect for carousel
if (!content.includes('setTestimonialIndex((prev)')) {
    const useEffectStart = content.indexOf('useEffect(() => {');
    content = content.substring(0, useEffectStart) + `
  useEffect(() => {
    const interval = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % (testimonialsData.length - 2));
    }, 5000);
    return () => clearInterval(interval);
  }, []);\n\n  ` + content.substring(useEffectStart);
}

// 3. Replace marquee HTML with carousel
const sectionStart = content.indexOf('<div className="testimonials-marquee"');
if (sectionStart !== -1) {
    const sectionEnd = content.indexOf('</div>\n            </div>', sectionStart);
    if (sectionEnd !== -1) {
        const carouselHtml = `
            <div className="carousel-container" style={{ overflow: 'hidden', position: 'relative', width: '100%', padding: '20px 0' }}>
              <div className="carousel-track" style={{ 
                  display: 'flex', 
                  transition: 'transform 0.6s ease-in-out', 
                  transform: \`translateX(-\${testimonialIndex * (100 / 3)}%)\` 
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
                    aria-label={\`Aller à la page \${idx + 1}\`}
                  />
                ))}
              </div>`;
        
        content = content.substring(0, sectionStart) + carouselHtml + content.substring(sectionEnd + 26);
    }
}

fs.writeFileSync(filePath, content);
console.log('Carousel injected!');
