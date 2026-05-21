const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

const newCss = `
                <style>
                    /* CSS_START */
                    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');
                    body { margin: 0; padding: 0; font-family: 'Outfit', sans-serif; color: white; }
                    .cert-container { width: 297mm; height: 210mm; position: relative; overflow: hidden; background: #001030; }
                    .bg-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; object-fit: cover; }
                    
                    .name { 
                        position: absolute;
                        top: 44.5%;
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
                        top: 72.5%;
                        left: 18.5%;
                        transform: translate(-50%, -50%);
                        font-size: 18pt;
                        font-weight: 700;
                        color: white;
                        z-index: 10;
                    }
                    
                    .qr-container {
                        position: absolute;
                        bottom: 5.5%;
                        left: 7.5%;
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 18mm;
                        height: 18mm;
                        filter: brightness(1.2);
                        border: 2px solid white;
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
                    /* CSS_END */
                </style>`;

// Replace the entire <style> block
const styleRegex = /<style>[\s\S]*?<\/style>/;
content = content.replace(styleRegex, newCss);

fs.writeFileSync(pdfJsPath, content);
console.log('Fixed CSS in pdf.js and restored markers.');
