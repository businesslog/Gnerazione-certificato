const fs = require('fs');
const path = require('path');

const pdfJsPath = path.join(__dirname, 'src', 'lib', 'pdf.js');
const imagePath = path.join(__dirname, 'public', 'Attestato-Corretto.png');

if (!fs.existsSync(imagePath)) {
    console.error('Image not found:', imagePath);
    process.exit(1);
}

const imageBase64 = fs.readFileSync(imagePath).toString('base64');
const dataUri = `data:image/png;base64,${imageBase64}`;

let content = fs.readFileSync(pdfJsPath, 'utf8');

// Use regex to replace the src attribute content
// We look for <img src="data:image/png;base64,..." class="bg-img">
const regex = /<img src="data:image\/png;base64,[^"]+" class="bg-img">/;
const replacement = `<img src="${dataUri}" class="bg-img">`;

if (regex.test(content)) {
    content = content.replace(regex, replacement);
    fs.writeFileSync(pdfJsPath, content);
    console.log('Successfully updated background image in pdf.js');
} else {
    console.error('Could not find the target img tag in pdf.js');
    // Try a more generic match if class name differs
    const regex2 = /<img src="data:image\/png;base64,[^"]+"/;
    if (regex2.test(content)) {
        console.log('Found generic img tag, updating...');
        content = content.replace(regex2, `<img src="${dataUri}"`);
        fs.writeFileSync(pdfJsPath, content);
        console.log('Successfully updated background image (generic match)');
    } else {
        process.exit(1);
    }
}
