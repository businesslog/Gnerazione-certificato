const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

const platinumCss = `
                <style>
                    /* CSS_START */
                    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');
                    body { margin: 0; padding: 0; font-family: 'Outfit', sans-serif; color: white; }
                    .cert-container { width: 297mm; height: 210mm; position: relative; overflow: hidden; background: #001030; }
                    .bg-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; object-fit: cover; }
                    
                    .name { 
                        position: absolute;
                        top: 46.2%; /* Posizionamento Platinum tra le linee */
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 85%;
                        text-align: center;
                        font-size: 48pt; /* Grandezza d'impatto */
                        font-weight: 700; 
                        text-transform: uppercase; 
                        letter-spacing: 5px; /* Spaziatura elegante */
                        color: white;
                        z-index: 10;
                        text-shadow: 0 0 15px rgba(0,0,0,0.3);
                    }
                    
                    .date-value {
                        position: absolute;
                        top: 71.5%; /* Allineamento sopra la riga DATA */
                        left: 18.8%;
                        transform: translate(-50%, -50%);
                        font-size: 22pt;
                        font-weight: 700;
                        color: white;
                        z-index: 10;
                    }
                    
                    .qr-container {
                        position: absolute;
                        bottom: 7%; /* Spostato per bilanciamento visivo */
                        left: 9.5%;
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 16mm; /* Misura mini-premium */
                        height: 16mm;
                        filter: brightness(1.1);
                        border: 1.5px solid rgba(255,255,255,0.7);
                        border-radius: 4px; /* Leggero arrotondamento per un tocco moderno */
                    }
                    
                    .cert-id {
                        position: absolute;
                        bottom: 4%;
                        right: 5%;
                        font-size: 7.5pt;
                        color: rgba(255,255,255,0.6); /* Più leggibile */
                        font-family: monospace;
                        z-index: 10;
                    }
                    /* CSS_END */
                </style>`;

// Replace the entire <style> block
const styleRegex = /<style>[\s\S]*?<\/style>/;
content = content.replace(styleRegex, platinumCss);

fs.writeFileSync(pdfJsPath, content);
console.log('Platinum layout injected into pdf.js');
