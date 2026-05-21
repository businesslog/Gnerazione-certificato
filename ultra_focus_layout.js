const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

const focusMasterCss = `
                <style>
                    /* CSS_START */
                    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');
                    body { margin: 0; padding: 0; font-family: 'Outfit', sans-serif; color: white; }
                    .cert-container { width: 297mm; height: 210mm; position: relative; overflow: hidden; background: #001030; }
                    .bg-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; object-fit: cover; }
                    
                    .name { 
                        position: absolute;
                        top: 40%; /* Molto più in alto per evitare overlap */
                        left: 50%;
                        transform: translate(-50%, -50%);
                        width: 85%;
                        text-align: center;
                        font-size: 48pt; 
                        font-weight: 700; 
                        text-transform: uppercase; 
                        letter-spacing: 5px; 
                        color: white;
                        z-index: 10;
                        text-shadow: 0 0 20px rgba(0,0,0,0.4);
                    }

                    .course-type {
                        position: absolute;
                        top: 56%; /* Spostato sotto il testo 'HA PARTECIPATO...' */
                        left: 50%;
                        transform: translate(-50%, -50%);
                        font-size: 16pt;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 4px;
                        color: rgba(255,255,255,0.9);
                        z-index: 10;
                    }
                    
                    .date-value {
                        position: absolute;
                        top: 68.5%; /* Alzata nettamente dalla riga DATA */
                        left: 18.8%;
                        transform: translate(-50%, -50%);
                        font-size: 22pt;
                        font-weight: 700;
                        color: white;
                        z-index: 10;
                    }
                    
                    .qr-container {
                        position: absolute;
                        bottom: 2.5%; /* Estremo angolo basso */
                        left: 5.5%;   /* Estremo angolo sinistro */
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 19mm; 
                        height: 18mm;
                        filter: brightness(1.2);
                        border: 1px solid rgba(255,255,255,0.5);
                    }
                    
                    .cert-id {
                        position: absolute;
                        bottom: 3.5%;
                        right: 4%;
                        font-size: 9.5pt;
                        color: rgba(255,255,255,0.8);
                        font-family: monospace;
                        z-index: 10;
                    }
                    /* CSS_END */
                </style>`;

// Replace the entire <style> block
const styleRegex = /<style>[\s\S]*?<\/style>/;
content = content.replace(styleRegex, focusMasterCss);

// Ensure the HTML structure is clean (remove old injections if they exist and re-add)
content = content.replace(/<div class="name">\$\{name\}<\/div>[\s\S]*?<div class="course-type">CORSO: \$\{courseType\}<\/div>/, `<div class="name">\$\{name\}<\/div>`);
content = content.replace(/<div class="name">\$\{name\}<\/div>/, `<div class="name">\$\{name\}<\/div>\n                    <div class="course-type">CORSO: \$\{courseType\}<\/div>`);

fs.writeFileSync(pdfJsPath, content);
console.log('Fixed Overlap and applied Ultra-Focus layout to pdf.js');
