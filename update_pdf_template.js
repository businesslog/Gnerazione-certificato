const fs = require('fs');

try {
    const base64 = fs.readFileSync('template_base64.txt', 'utf8').trim().replace(/[\r\n]/g, '');
    let pdfCode = fs.readFileSync('src/lib/pdf.js', 'utf8');

    const newHtmlBlock = `        const html = \`
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');
                    body { margin: 0; padding: 0; font-family: 'Outfit', sans-serif; color: white; }
                    .cert-container { width: 297mm; height: 210mm; position: relative; overflow: hidden; background: #001030; }
                    .bg-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; object-fit: cover; }
                    
                    .name { 
                        position: absolute;
                        top: 45.5%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 80%;
                        text-align: center;
                        font-size: 38pt; 
                        font-weight: 700; 
                        text-transform: uppercase; 
                        letter-spacing: 2px;
                        color: white;
                        z-index: 10;
                    }
                    
                    .date-value {
                        position: absolute;
                        bottom: 24.2%;
                        left: 18.5%;
                        font-size: 18pt;
                        font-weight: 700;
                        color: white;
                        z-index: 10;
                    }
                    
                    .qr-container {
                        position: absolute;
                        bottom: 8%;
                        right: 4%;
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 32mm;
                        height: 32mm;
                        filter: brightness(1.2);
                    }
                    
                    .cert-id {
                        position: absolute;
                        bottom: 4%;
                        right: 5%;
                        font-size: 7pt;
                        color: rgba(255,255,255,0.5);
                        font-family: monospace;
                        z-index: 10;
                    }
                </style>
            </head>
            <body>
                <div class="cert-container">
                    <img src="data:image/png;base64,${base64}" class="bg-img">
                    <div class="name">\${name}</div>
                    <div class="date-value">\${date}</div>
                    <div class="qr-container">
                        <img src="\${qrBase64}" class="qr-img">
                    </div>
                    <div class="cert-id">ID: \${certificateId}</div>
                </div>
            </body>
            </html>
        \`;`;

    // Replace the entire html const block
    pdfCode = pdfCode.replace(/const html = `[\s\S]*?`;/, newHtmlBlock);

    fs.writeFileSync('src/lib/pdf.js', pdfCode);
    console.log('Template aggiornato con successo!');
} catch (err) {
    console.error('Errore:', err.message);
}
