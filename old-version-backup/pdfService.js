const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const logger = require('./logger');

async function generateCertificate(name, date, courseType = 'DIPENDENTI') {
    let browser;
    try {
        const templateFile = courseType === 'CSIRT' ? 'template_csirt.html' : 'template_dipendenti.html';
        const templatePath = path.join(__dirname, 'templates', templateFile);
        let html = fs.readFileSync(templatePath, 'utf8');

        // Generate a random ID (e.g. 202605-ABC123)
        const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const yearMonth = new Date().toISOString().substring(0, 7).replace('-', '');
        const certificateId = `${yearMonth}-${randomId}`;

        // 1. Generate QR Code for Verification
        // Use a relative or absolute URL. For local testing, we use the ID as a query param.
        const verifyUrl = `https://verifica.amministratoridisistema.it/?id=${certificateId}`;
        const qrBase64 = await QRCode.toDataURL(verifyUrl, {
            margin: 1,
            width: 200, // Fixed width for stability
            color: {
                dark: '#ffffff',
                light: '#00000000'
            }
        });
        html = html.replace(/{{QR_BASE64}}/g, qrBase64);

        // Load background image as base64 for reliable rendering
        const bgPath = path.join(__dirname, 'public', 'Modello attestato.png');
        if (fs.existsSync(bgPath)) {
            const bgBase64 = fs.readFileSync(bgPath, 'base64');
            html = html.replace(/{{BG_BASE64}}/g, `data:image/png;base64,${bgBase64}`);
        } else {
            logger.warn(`Background image not found at ${bgPath}. PDF might be blank.`);
        }

        // Replace placeholders
        html = html.replace(/{{NAME}}/g, name);
        html = html.replace(/{{DATE}}/g, date);
        html = html.replace(/{{ID}}/g, certificateId);

        browser = await puppeteer.launch({ headless: 'new' });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });

        const outputDir = path.join(__dirname, 'output');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Sanitize name for filename (remove spaces and special chars)
        const sanitizedName = name.trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/gi, '');
        const fileName = `Attestato_${sanitizedName}.pdf`;
        const outputPath = path.join(outputDir, fileName);

        await page.pdf({
            path: outputPath,
            format: 'A4',
            landscape: true,
            printBackground: true
        });

        logger.info(`Generated certificate for ${name} at ${outputPath}`);
        return { pdfPath: outputPath, certificateId };
    } catch (error) {
        logger.error(`Failed to generate PDF: ${error.message}`);
        throw error;
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

module.exports = {
    generateCertificate
};
