const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(process.cwd(), 'src/lib/pdf.js');
let content = fs.readFileSync(pdfJsPath, 'utf8');

const newCss = `                    .name { 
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
                        bottom: 40px;
                        left: 40px;
                        text-align: center;
                        z-index: 10;
                    }
                    
                    .qr-img {
                        width: 25mm;
                        height: 25mm;
                        filter: brightness(1.2);
                        border: 2px solid white;
                    }`;

const startCssMarker = '                    .name {';
const endCssMarker = '                        filter: brightness(1.2);\n                    }';

const startIdx = content.indexOf(startCssMarker);
const endIdx = content.indexOf(endCssMarker);

if (startIdx !== -1 && endIdx !== -1) {
    const newContent = content.substring(0, startIdx) + newCss + content.substring(endIdx + endCssMarker.length);
    fs.writeFileSync(pdfJsPath, newContent);
    console.log('Successfully updated CSS in pdf.js');
} else {
    console.error('CSS Markers not found in pdf.js');
    console.log('Start search:', startIdx);
    console.log('End search:', endIdx);
    process.exit(1);
}
