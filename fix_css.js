const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/LandingPage.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// The CSS is inside <style dangerouslySetInnerHTML={{__html: \` ... \`}}></style>
// We only want to replace white and #fff inside the CSS block.
const styleStart = content.indexOf('<style dangerouslySetInnerHTML');
const styleEnd = content.indexOf('`}} />', styleStart) > -1 ? content.indexOf('`}} />', styleStart) : content.indexOf('`}}', styleStart);

if (styleStart > -1 && styleEnd > -1) {
    let before = content.substring(0, styleStart);
    let styleBlock = content.substring(styleStart, styleEnd);
    let after = content.substring(styleEnd);

    // Replace background: white; with background: var(--white);
    styleBlock = styleBlock.replace(/background:\s*white;?/g, 'background: var(--white);');
    styleBlock = styleBlock.replace(/background-color:\s*white;?/g, 'background-color: var(--white);');
    
    // Replace background: #fff; with background: var(--white);
    styleBlock = styleBlock.replace(/background:\s*#fff;?/gi, 'background: var(--white);');
    styleBlock = styleBlock.replace(/background-color:\s*#fff;?/gi, 'background-color: var(--white);');

    // Make sure the main wrapper also has the background color
    // Find .dark-theme and add a class rule for the root wrapper
    styleBlock = styleBlock + `
        .landing-root {
            background-color: var(--light);
            color: var(--text);
            min-height: 100vh;
            transition: background-color 0.3s ease, color 0.3s ease;
        }
        
        .landing-root * {
            transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease, box-shadow 0.3s ease;
        }
    `;

    content = before + styleBlock + after;
}

// Add landing-root to the main wrapper
content = content.replace(
    '<div className={isDarkMode ? "dark-theme" : ""}>',
    '<div className={`landing-root ${isDarkMode ? "dark-theme" : ""}`}>'
);

fs.writeFileSync(filePath, content);
console.log('CSS fixed!');
