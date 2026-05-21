const express = require('express');
const fs = require('fs');
const path = require('path');
const { generateCertificate } = require('./pdfService');

function startDashboard() {
    const app = express();
    const port = 3000;

    const session = require('express-session');
    
    // Configura le sessioni
    app.use(session({
        secret: 'enterprise-secret-key-2026',
        resave: false,
        saveUninitialized: false,
        cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 ore
    }));

    app.use(express.json());

    // Middleware di autenticazione
    const isAuthenticated = (req, res, next) => {
        // La pagina di verifica (/verify) e il login (/login.html) devono essere pubblici
        if (req.path === '/verify' || req.path === '/login.html' || req.path === '/api/login') {
            return next();
        }
        
        // Permetti l'accesso ai file statici necessari per il login (CSS, immagini logo)
        if (req.path.endsWith('.css') || req.path.includes('/logo') || req.path.includes('font-awesome')) {
            return next();
        }

        if (req.session && req.session.user) {
            return next();
        } else {
            res.redirect('/login.html');
        }
    };

    // Applica il middleware a tutte le rotte
    app.use(isAuthenticated);

    // Servire file statici (DOPO il middleware di autenticazione)
    app.use(express.static(path.join(__dirname, 'public')));

    // Endpoint di Login
    app.post('/api/login', (req, res) => {
        const { username, password } = req.body;
        // Credenziali di default (cambiale nel file .env se vuoi)
        if (username === 'admin' && password === 'password2026') {
            req.session.user = { username: 'admin' };
            res.json({ success: true });
        } else {
            res.status(401).json({ error: 'Credenziali non valide' });
        }
    });

    app.get('/api/logout', (req, res) => {
        req.session.destroy();
        res.redirect('/login.html');
    });

    // --- QR VERIFICATION ENDPOINT ---
    app.get('/verify', (req, res) => {
        const certId = req.query.id;
        const db = require('./db');
        const record = db.findRecordById(certId);

        if (!record) {
            return res.send(`
                <html>
                <head>
                    <title>Verifica Fallita</title>
                    <link rel="stylesheet" href="index.css">
                    <style>
                        body { display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
                        .error-card { text-align: center; max-width: 400px; padding: 40px; }
                    </style>
                </head>
                <body>
                    <div class="glass-card error-card">
                        <i class="fa-solid fa-circle-xmark" style="font-size: 4rem; color: var(--error-color); margin-bottom: 20px;"></i>
                        <h1 style="margin-bottom: 10px;">Non Valido</h1>
                        <p style="color: var(--text-secondary);">Spiacenti, l'ID certificato <b>${certId || 'N/A'}</b> non è stato trovato nel nostro registro ufficiale.</p>
                        <a href="/" class="btn-primary" style="margin-top: 20px; text-decoration: none;">Torna alla Home</a>
                    </div>
                </body>
                </html>
            `);
        }

        res.send(`
            <html>
            <head>
                <title>Verifica Certificato - ${record.name}</title>
                <link rel="stylesheet" href="index.css">
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                <style>
                    body { display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
                    .verify-card { text-align: center; max-width: 500px; padding: 40px; }
                    .detail-row { display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
                    .detail-label { color: var(--text-secondary); font-size: 0.9rem; }
                    .detail-value { font-weight: 600; color: #fff; }
                </style>
            </head>
            <body>
                <div class="glass-card verify-card">
                    <div style="background: rgba(16, 185, 129, 0.1); width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; border: 2px solid var(--success-color);">
                        <i class="fa-solid fa-check" style="font-size: 2.5rem; color: var(--success-color);"></i>
                    </div>
                    <h1 style="margin-bottom: 5px; font-size: 1.8rem;">Certificato Autentico</h1>
                    <p style="color: var(--success-color); font-weight: 500; margin-bottom: 30px; letter-spacing: 1px;">VERIFICATO CON SUCCESSO</p>
                    
                    <div class="detail-row">
                        <span class="detail-label">Nominativo</span>
                        <span class="detail-value">${record.name}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Data Emissione</span>
                        <span class="detail-value">${record.date}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">ID Certificato</span>
                        <span class="detail-value" style="font-family: monospace; color: var(--accent-color);">${record.id}</span>
                    </div>
                    <div class="detail-row" style="border: none;">
                        <span class="detail-label">Tipo Corso</span>
                        <span class="detail-value">${record.type}</span>
                    </div>

                    <div style="margin-top: 40px; font-size: 0.8rem; color: var(--text-secondary); opacity: 0.6;">
                        Eseguito da Enterprise Certificate Verification System
                    </div>
                </div>
            </body>
            </html>
        `);
    });


    app.post('/api/manual-generate-send', async (req, res) => {
        try {
            const { name, email, date, courseType } = req.body;
            if (!name || !date || !email) {
                return res.status(400).json({ error: 'Name, email and date are required' });
            }

            const db = require('./db');
            const graphService = require('./graphService');

            // 1. Check for duplicates
            if (db.checkDuplicateCertificate(name, date)) {
                return res.status(400).json({ error: 'Un certificato per questa persona in questa data esiste già nel registro.' });
            }

            // 2. Generate PDF
            const { pdfPath, certificateId } = await generateCertificate(name, date, courseType || 'DIPENDENTI');
            const pdfName = path.basename(pdfPath);

            // 3. Log to CSV (Do this BEFORE sending so it's registered even if send fails)
            await db.logCertificateToCsv(name, email, date, certificateId, courseType || 'DIPENDENTI');

            // 4. Send Email
            const subject = 'Il tuo Attestato di Formazione';
            const bodyText = `Gentile ${name},\n\nin allegato trovi l'attestato relativo al superamento del corso di formazione in data ${date}.\n\nCordiali saluti,\nIl Team della Formazione`;

            try {
                await graphService.sendCertificate(email, subject, bodyText, pdfPath, pdfName);
            } catch (sendError) {
                const logger = require('./logger');
                logger.error(`Manual send failed, but certificate was registered: ${sendError.message}`);
                return res.json({ 
                    success: true, 
                    message: 'Certificato generato e registrato, ma l\'invio email è fallito (controlla API).', 
                    certificateId,
                    warning: 'Email non inviata.'
                });
            }

            res.json({ success: true, message: 'Certificato generato, inviato e registrato con successo!', certificateId });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.post('/api/test-certificate', async (req, res) => {
        try {
            const { name, date, courseType, email } = req.body;
            if (!name || !date) {
                return res.status(400).json({ error: 'Name and date are required' });
            }
            
            const { pdfPath, certificateId } = await generateCertificate(name, date, courseType || 'DIPENDENTI');
            
            const db = require('./db');
            // Check if already in CSV to avoid double logging on multiple downloads
            if (!db.checkDuplicateCertificate(name, date)) {
                await db.logCertificateToCsv(name, email || 'DOWNLOAD_LOCALE', date, certificateId, courseType || 'DIPENDENTI');
            }

            // 4. Download with a clean name
            res.download(pdfPath, path.basename(pdfPath));
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get('/api/status', async (req, res) => {
        try {
            const db = require('./db');
            const stats = db.getStats();

            res.json({
                status: 'running',
                lastCheckTime: new Date().toISOString(),
                stats: stats
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get('/api/certificates', (req, res) => {
        try {
            const outputDir = path.join(__dirname, 'output');
            let certs = [];
            if (fs.existsSync(outputDir)) {
                const files = fs.readdirSync(outputDir);
                certs = files.filter(f => f.endsWith('.pdf')).map(f => {
                    const stats = fs.statSync(path.join(outputDir, f));
                    return {
                        name: f,
                        date: stats.mtime
                    };
                });
                certs.sort((a, b) => b.date - a.date); // Sort newest first
            }
            res.json(certs);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get('/api/logs', (req, res) => {
        try {
            const logPath = path.join(__dirname, 'logs', 'combined.log');
            if (fs.existsSync(logPath)) {
                const logData = fs.readFileSync(logPath, 'utf8');
                const lines = logData.split(/\r?\n/).filter(line => line.trim() !== '');
                const last50 = lines.slice(-50);
                res.json(last50);
            } else {
                res.json([]);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get('/api/csv-records', (req, res) => {
        try {
            const db = require('./db');
            res.json(db.getCsvRecords());
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get('/api/download-csv', (req, res) => {
        try {
            const csvPath = path.join(__dirname, 'certificati.csv');
            if (fs.existsSync(csvPath)) {
                res.download(csvPath);
            } else {
                res.status(404).json({ error: 'File CSV non ancora creato. Verrà generato al primo certificato emesso.' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.listen(port, () => {
        console.log(`Dashboard running at http://localhost:${port}`);
    });
}

module.exports = startDashboard;
