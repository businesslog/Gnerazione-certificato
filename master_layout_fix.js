const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

const masterCss = `
                <style>
                    /* CSS_START */
                    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');
                    body { margin: 0; padding: 0; font-family: 'Outfit', sans-serif; color: white; }
                    .cert-container { width: 297mm; height: 210mm; position: relative; overflow: hidden; background: #001030; }
                    .bg-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; object-fit: cover; }
                    
                    .name { 
                        position: absolute;
                        top: 44.5%; /* Alzato come richiesto */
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
                        text-shadow: 0 0 15px rgba(0,0,0,0.3);
                    }

                    .course-type {
                        position: absolute;
                        top: 51.5%; /* Posizionato sotto il nome */
                        left: 50%;
                        transform: translate(-50%, -50%);
                        font-size: 14pt;
                        font-weight: 400;
                        text-transform: uppercase;
                        letter-spacing: 3px;
                        color: rgba(255,255,255,0.8);
                        z-index: 10;
                    }
                    
                    .date-value {
                        position: absolute;
                        top: 70.2%; /* Alzata leggermente per distanziarla dalla riga DATA */
                        left: 18.8%;
                        transform: translate(-50%, -50%);
                        font-size: 22pt;
                        font-weight: 700;
                        color: white;
                        z-index: 10;
                    }
                    
                    .qr-container {
                        position: absolute;
                        bottom: 4.5%; /* Più verso l'angolo basso */
                        left: 6.5%;   /* Più verso l'angolo sinistro */
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 18mm; 
                        height: 18mm;
                        filter: brightness(1.1);
                        border: 1.2px solid rgba(255,255,255,0.6);
                    }
                    
                    .cert-id {
                        position: absolute;
                        bottom: 4.2%;
                        right: 5%;
                        font-size: 9pt; /* Ingrandito come richiesto */
                        color: rgba(255,255,255,0.7);
                        font-family: monospace;
                        z-index: 10;
                    }
                    /* CSS_END */
                </style>`;

// Replace the entire <style> block
const styleRegex = /<style>[\s\S]*?<\/style>/;
content = content.replace(styleRegex, masterCss);

// Add the course-type div to the HTML structure
const htmlEndRegex = /<div class="name">\$\{name\}<\/div>/;
content = content.replace(htmlEndRegex, `<div class="name">\$\{name\}<\/div>\n                    <div class="course-type">CORSO: \$\{courseType\}<\/div>`);

fs.writeFileSync(pdfJsPath, content);
console.log('Master layout with course type injected into pdf.js');
