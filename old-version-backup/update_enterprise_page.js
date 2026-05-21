const fs = require('fs');
const path = require('path');

try {
    const logoBase64 = fs.readFileSync('public/width_550-giusto.png', 'base64');
    let html = fs.readFileSync('Vercel_Verification_Page.html', 'utf8');

    // Cambia il titolo
    html = html.replace('Certification <span style="color:var(--accent-primary)">Central</span>', 'Certificazioni <span style="color:var(--accent-primary)">Enterprise</span>');

    // Inserisce il logo sopra il titolo
    const logoHtml = `<img src="data:image/png;base64,${logoBase64}" style="max-width: 180px; margin-bottom: 25px; display: block; margin-left: auto; margin-right: auto; filter: drop-shadow(0 0 10px rgba(0,242,255,0.3));">`;
    html = html.replace('<div class="logo">', logoHtml + '<div class="logo">');

    fs.writeFileSync('Vercel_Verification_Enterprise.html', html);
    console.log('Pagina Enterprise creata con successo!');
} catch (err) {
    console.error('Errore:', err.message);
}
