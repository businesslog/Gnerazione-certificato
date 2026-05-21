const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

// Updating the specific values for final refinement
content = content.replace(/top: 39\.5%/g, 'top: 39.5%'); // Name top remains stable
content = content.replace(/font-size: 46pt/g, 'font-size: 42pt'); // Name size smaller
content = content.replace(/top: 57%/g, 'top: 59%'); // Course info lower
content = content.replace(/top: 67\.2%/g, 'top: 69%'); // Date lower

fs.writeFileSync(pdfJsPath, content);
console.log('Final Fine-Tuning applied to pdf.js');
