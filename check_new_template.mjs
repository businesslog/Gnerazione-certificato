import { generateCertificatePdf } from './src/lib/pdf.js';
import fs from 'fs';

async function test() {
    try {
        console.log('Generazione certificato di test con nuovo template...');
        // Mock the environment so puppeteer knows we are local
        process.env.NODE_ENV = 'development'; 
        const pdf = await generateCertificatePdf('MARIO ROSSI', '14/05/2026', 'DIPENDENTI', 'TEST-ID-2026');
        fs.writeFileSync('test_nuovo.pdf', pdf);
        console.log('Certificato salvato come test_nuovo.pdf! Controllalo subito.');
    } catch (err) {
        console.error('Errore durante il test:', err);
    }
}

test();
