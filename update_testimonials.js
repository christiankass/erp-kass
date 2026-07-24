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

const renderTestimonial = (t) => `
              <article className="testimonial" style={{ flex: '0 0 350px', whiteSpace: 'normal', margin: '0 15px' }}>
                <div className="stars">⭐⭐⭐⭐⭐</div>
                <p>« ${t.text} »</p>
                <div className="author">
                  <div className="avatar">${t.initials}</div>
                  <div>
                    <strong>${t.name}</strong>
                    <small>${t.role}</small>
                  </div>
                </div>
              </article>`;

// Generate the scrolling track with two sets of testimonials for infinite scroll
const trackHtml = `
            <div className="testimonials-marquee" style={{ overflow: 'hidden', whiteSpace: 'nowrap', width: '100vw', marginLeft: 'calc(-50vw + 50%)', padding: '20px 0' }}>
              <div className="testimonials-track" style={{ display: 'inline-flex', animation: 'scrollLeft 45s linear infinite' }}>
                ${testimonials.map(renderTestimonial).join('')}
                ${testimonials.map(renderTestimonial).join('')}
              </div>
            </div>`;

// Replace the existing .testimonials-grid with the marquee
const sectionStart = content.indexOf('<div className="testimonials-grid">');
const sectionEnd = content.indexOf('</div>\n          </div>\n        </section>', sectionStart);

if (sectionStart !== -1 && sectionEnd !== -1) {
    const before = content.substring(0, sectionStart);
    const after = content.substring(sectionEnd + 6); // Keep the </div> of container
    content = before + trackHtml + after;
}

// Add the keyframes to the CSS if not already there
if (!content.includes('@keyframes scrollLeft')) {
    const styleEnd = content.indexOf('</style>');
    const keyframesCss = `
        @keyframes scrollLeft {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
        }
        
        .testimonials-marquee:hover .testimonials-track {
            animation-play-state: paused;
        }
    `;
    content = content.substring(0, styleEnd) + keyframesCss + content.substring(styleEnd);
}

// Make sure the section itself doesn't hide the marquee with container overflow issues
// Actually, testimonials-marquee has width: 100vw, so it breaks out of the container gracefully.

fs.writeFileSync(filePath, content);
console.log('Testimonials updated!');
