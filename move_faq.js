const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/LandingPage.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// Find the FAQ block
const faqStart = content.indexOf('{/* SECTION FAQ */}');
const faqEndString = '        </section>\n\n        <section className="cta-banner animate-on-scroll">';
let faqEnd = content.indexOf(faqEndString, faqStart);

if (faqStart > -1 && faqEnd > -1) {
    // Extract the block (including the closing tag of section but stop before the new section)
    const blockEndIndex = faqEnd + '        </section>\n'.length;
    const faqBlock = content.substring(faqStart, blockEndIndex);
    
    // Remove the block from its current location
    content = content.substring(0, faqStart) + content.substring(blockEndIndex);

    // Find the contact section
    const contactStr = '        <section className="section section-light" id="contact">';
    const contactIndex = content.indexOf(contactStr);

    if (contactIndex > -1) {
        // Insert the FAQ block right before the contact section
        content = content.substring(0, contactIndex) + faqBlock + '\n' + content.substring(contactIndex);
        fs.writeFileSync(filePath, content);
        console.log('FAQ moved successfully!');
    } else {
        console.log('Contact section not found.');
    }
} else {
    console.log('FAQ section not found.');
}
