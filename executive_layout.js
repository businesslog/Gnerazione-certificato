const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

const executiveLayoutCss = `
                <style>
                    /* CSS_START */
                    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@200;400;700&display=swap');
                    body { margin: 0; padding: 0; font-family: 'Outfit', sans-serif; color: white; }
                    .cert-container { width: 297mm; height: 210mm; position: relative; overflow: hidden; background: #001030; }
                    .bg-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; object-fit: cover; }
                    
                    .name { 
                        position: absolute;
                        top: 39.5%; /* Posizionamento bilanciato */
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 85%;
                        text-align: center;
                        font-size: 46pt; 
                        font-weight: 700; 
                        text-transform: uppercase; 
                        letter-spacing: 7px; /* Spaziatura premium */
                        color: white;
                        z-index: 10;
                        text-shadow: 0 4px 15px rgba(0,0,0,0.5);
                    }

                    .course-info {
                        position: absolute;
                        top: 57%; /* Posizionamento elegante sotto la linea */
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 90%;
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .course-line-1 {
                        font-size: 16pt;
                        font-weight: 400;
                        letter-spacing: 4px;
                        margin-bottom: 5px;
                        color: #ffffff;
                    }

                    .course-line-2 {
                        font-size: 12pt;
                        font-weight: 200; /* Extra light per eleganza */
                        letter-spacing: 3px;
                        color: rgba(255,255,255,0.8);
                        text-transform: uppercase;
                    }
                    
                    .date-value {
                        position: absolute;
                        top: 67.2%; /* Alzata ancora per un look aereo */
                        left: 18.8%;
                        transform: translate(-50%, -50%);
                        font-size: 21pt;
                        font-weight: 700;
                        letter-spacing: 1px;
                        color: white;
                        z-index: 10;
                    }
                    
                    .qr-container {
                        position: absolute;
                        bottom: 2.2%;
                        left: 5.2%;
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 17mm; 
                        height: 17mm;
                        filter: brightness(1.2) contrast(1.1);
                        border: 0.5px solid rgba(255,255,255,0.3);
                    }
                    
                    .cert-id {
                        position: absolute;
                        bottom: 3.5%;
                        right: 4.5%;
                        font-size: 8.5pt;
                        color: rgba(255,255,255,0.6);
                        font-family: monospace;
                        z-index: 10;
                        letter-spacing: 1px;
                    }
                    /* CSS_END */
                </style>`;

// Replace the entire <style> block
const styleRegex = /<style>[\s\S]*?<\/style>/;
content = content.replace(styleRegex, executiveLayoutCss);

// Update HTML structure and Logic for course lines
const templateLogic = `
        const isCsirt = (courseType || '').toUpperCase().includes('CSIRT');
        const line1 = isCsirt ? 'Corso NIS2 IT / CSIRT / Cyber' : 'Direttiva (UE) 2022/2555 – NIS2';
        const line2 = isCsirt ? 'Direttiva (UE) 2022/2555 – NIS2' : 'Obblighi, ruoli e misure di sicurezza';

        const html = \`
            <!DOCTYPE html>
            <html>
                \${executiveLayoutCss}
                <body>
                    <img src="\${bgBase64}" class="bg-img" />
                    <div class="name">\${name}</div>
                    <div class="course-info">
                        <div class="course-line-1">\${line1}</div>
                        <div class="course-line-2">\${line2}</div>
                    </div>
                    <div class="date-value">\${date}</div>
                    <div class="qr-container">
                        <img src="\${qrBase64}" class="qr-img" />
                    </div>
                    <div class="cert-id">ID: \${certificateId}</div>
                </body>
            </html>
        \`;`;

// Inject the logic and new HTML structure into the generateCertificatePdf function
const functionRegex = /const html = `[\s\S]*?`;/;
content = content.replace(functionRegex, templateLogic);

fs.writeFileSync(pdfJsPath, content);
console.log('Executive Layout and multi-line course logic injected into pdf.js');
