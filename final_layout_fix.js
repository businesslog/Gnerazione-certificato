const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

const finalCss = `
                <style>
                    /* CSS_START */
                    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');
                    body { margin: 0; padding: 0; font-family: 'Outfit', sans-serif; color: white; }
                    .cert-container { width: 297mm; height: 210mm; position: relative; overflow: hidden; background: #001030; }
                    .bg-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; object-fit: cover; }
                    
                    .name { 
                        position: absolute;
                        top: 46%; /* Leggermente più in basso per centrarlo nello spazio */
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 80%;
                        text-align: center;
                        font-size: 42pt; /* Un po' più grande per dare importanza */
                        font-weight: 700; 
                        text-transform: uppercase; 
                        letter-spacing: 4px; /* Un po' 'fuori posto' (più largo) per eleganza */
                        color: white;
                        z-index: 10;
                    }
                    
                    .date-value {
                        position: absolute;
                        top: 72.5%;
                        left: 19%; /* Spostata leggermente a destra per centrare la riga */
                        transform: translate(-50%, -50%);
                        font-size: 20pt; /* Più leggibile */
                        font-weight: 700;
                        color: white;
                        z-index: 10;
                    }
                    
                    .qr-container {
                        position: absolute;
                        bottom: 6.5%; /* Alzato un pelo per non toccare il bordo */
                        left: 9%;   /* Spostato a destra per non toccare il riflesso blu */
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 18mm;
                        height: 18mm;
                        filter: brightness(1.1);
                        border: 1.5px solid rgba(255,255,255,0.8); /* Bordo più sottile e meno invasivo */
                    }
                    
                    .cert-id {
                        position: absolute;
                        bottom: 4%;
                        right: 5%;
                        font-size: 7pt;
                        color: rgba(255,255,255,0.4);
                        font-family: monospace;
                        z-index: 10;
                    }
                    /* CSS_END */
                </style>`;

// Replace the entire <style> block
const styleRegex = /<style>[\s\S]*?<\/style>/;
content = content.replace(styleRegex, finalCss);

fs.writeFileSync(pdfJsPath, content);
console.log('Final layout adjustments applied to pdf.js');
