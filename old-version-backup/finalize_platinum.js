const fs = require('fs');

try {
    const logoBase64 = fs.readFileSync('public/width_550-giusto.png', 'base64');
    let html = fs.readFileSync('Vercel_Verification_Platinum.html', 'utf8');

    const logoHtml = `<img src="data:image/png;base64,${logoBase64}" style="max-width: 160px; margin-bottom: 25px; display: block; margin-left: auto; margin-right: auto; filter: drop-shadow(0 0 15px rgba(0, 242, 255, 0.2));">`;
    html = html.replace('<!-- LOGO_INJECTION_POINT -->', logoHtml);

    fs.writeFileSync('Vercel_Verification_Platinum.html', html);
    console.log('Pagina Platinum completata con successo!');
} catch (err) {
    console.error('Errore:', err.message);
}
