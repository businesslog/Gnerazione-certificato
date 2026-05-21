const fs = require('fs');
const path = require('path');

try {
    const logoBase64 = fs.readFileSync('public/width_550-giusto.png', 'base64');
    let pdfLib = fs.readFileSync('src/lib/pdf.js', 'utf8');

    // Inietta il logo base64 nel template PDF
    const logoDataUri = `data:image/png;base64,${logoBase64}`;
    pdfLib = pdfLib.replace('<div class="content">', `<img src="${logoDataUri}" style="position: absolute; top: 15mm; left: 15mm; height: 15mm; z-index: 20;"><div class="content">`);

    fs.writeFileSync('src/lib/pdf.js', pdfLib);
    console.log('Logo iniettato nel motore PDF!');
} catch (err) {
    console.error('Errore durante l\'iniezione logo:', err.message);
}
