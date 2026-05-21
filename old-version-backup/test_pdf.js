const { generateCertificate } = require('./pdfService');
const logger = require('./logger');

async function test() {
    try {
        console.log('Inizio test generazione PDF...');
        const result = await generateCertificate('Test Tecnico', '14/05/2026', 'DIPENDENTI');
        console.log('PDF Generato con successo:', result.pdfPath);
        
        const fs = require('fs');
        const stats = fs.statSync(result.pdfPath);
        console.log('Dimensione file:', stats.size, 'bytes');
        
        if (stats.size < 1000) {
            console.error('ERRORE: Il file è troppo piccolo, probabilmente è vuoto o corrotto.');
        } else {
            console.log('TEST SUPERATO: Il PDF sembra valido.');
        }
    } catch (err) {
        console.error('ERRORE DURANTE IL TEST:', err.message);
    }
    process.exit();
}

test();
