const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/LandingPage.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// 1. Remove useState
content = content.replace(/const \[isDarkMode, setIsDarkMode\] = useState\(false\);\n?/, '');

// 2. Remove the button div
const buttonRegex = /<div style=\{\{\s*display:\s*'flex',\s*alignItems:\s*'center'\s*\}\}>\s*<button[^>]*>\s*\{isDarkMode\s*\?[^}]*\}\s*<\/button>\s*<a href="\/login" className="btn btn-primary nav-cta">Se connecter<\/a>\s*<\/div>/g;
content = content.replace(buttonRegex, '<a href="/login" className="btn btn-primary nav-cta">Se connecter</a>');

// 3. Remove .dark-theme CSS block and .landing-root
const darkThemeRegex = /\.dark-theme\s*\{[^}]+\}\s*/g;
content = content.replace(darkThemeRegex, '');

const landingRootRegex = /\.landing-root\s*\{[^}]+\}\s*\.landing-root\s*\*\s*\{[^}]+\}\s*/g;
content = content.replace(landingRootRegex, '');

// 4. Restore the wrapper
content = content.replace(/<div className=\{`landing-root \$\{isDarkMode \? "dark-theme" : ""\}`\}>/, '<>');
const closingDivIndex = content.lastIndexOf('</div>');
if (closingDivIndex !== -1) {
    content = content.substring(0, closingDivIndex) + '</>' + content.substring(closingDivIndex + 6);
}

fs.writeFileSync(filePath, content);
console.log('Dark mode removed!');
