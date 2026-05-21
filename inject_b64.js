const fs = require('fs');
const path = require('path');

const b64Path = path.join(process.cwd(), 'template_base64.txt');
const pdfJsPath = path.join(process.cwd(), 'src/lib/pdf.js');

if (!fs.existsSync(b64Path)) {
    console.error('template_base64.txt not found');
    process.exit(1);
}

const b64 = fs.readFileSync(b64Path, 'utf8').trim();
let content = fs.readFileSync(pdfJsPath, 'utf8');

const startMarker = '<img src="data:image/png;base64,';
const endMarker = '" class="bg-img">';

const startIdx = content.indexOf(startMarker);
const endIdx = content.indexOf(endMarker, startIdx);

if (startIdx !== -1 && endIdx !== -1) {
    const newContent = content.substring(0, startIdx + startMarker.length) + b64 + content.substring(endIdx);
    fs.writeFileSync(pdfJsPath, newContent);
    console.log('Successfully injected Base64 into pdf.js');
} else {
    console.error('Markers not found in pdf.js');
    process.exit(1);
}
