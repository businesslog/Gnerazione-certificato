const { generateCertificatePdf } = require('./src/lib/pdf');
const fs = require('fs');

async function test() {
    try {
        console.log('Generazione certificato di test con nuovo template...');
        const pdf = await generateCertificatePdf('MARIO ROSSI', '14/05/2026', 'DIPENDENTI', 'TEST-ID-2026');
        fs.writeFileSync('test_nuovo.pdf', pdf);
        console.log('Certificato salvato come test_nuovo.pdf! Controllalo subito.');
    } catch (err) {
        console.error('Errore durante il test:', err);
    }
}

test();
