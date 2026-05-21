function extractData(text, subject = '') {
    // Filter out empty lines to make extraction more predictable
    const lines = text.split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0);
    
    let name = null;
    let email = null;
    let date = new Date().toLocaleDateString('it-IT');
    let isSuperato = subject.includes('[Passed]');
    let courseType = 'DIPENDENTI'; // default
    
    const fullTextLower = text.toLowerCase();
    if (fullTextLower.includes('notifica, severità, triage')) {
        courseType = 'CSIRT';
    } else if (fullTextLower.includes('nis2 base')) {
        courseType = 'DIPENDENTI';
    }
    
    const keys = ['nome', 'e-mail', 'data/ora:', 'risultato'];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lowerLine = line.toLowerCase();
        
        // Extract Name
        if (lowerLine.startsWith('nome')) {
            let val = line.substring(4).trim(); // Skip "Nome"
            if (val) {
                name = val;
            } else if (i + 1 < lines.length) {
                const nextLine = lines[i + 1];
                if (!keys.some(k => nextLine.toLowerCase().startsWith(k))) {
                    name = nextLine;
                }
            }
        }
        
        // Extract Email
        if (lowerLine.startsWith('e-mail')) {
            let val = line.substring(6).trim(); // Skip "E-mail"
            if (val && val.includes('@')) {
                email = val;
            } else if (i + 1 < lines.length && lines[i + 1].includes('@')) {
                email = lines[i + 1];
            }
        }
        
        // Extract Date
        if (lowerLine.startsWith('data/ora:')) {
            const potentialDate = line.substring('data/ora:'.length).trim();
            if (potentialDate) {
                date = potentialDate;
            } else if (i + 1 < lines.length) {
                date = lines[i + 1];
            }
        }
        
        // Detect Success status
        if (lowerLine.includes('risultato')) {
            const hasSuperato = lowerLine.includes('superato');
            const hasNon = lowerLine.includes('non');
            
            if (hasSuperato && !hasNon) {
                isSuperato = true;
            } else if (i + 1 < lines.length) {
                const nextLineLower = lines[i + 1].toLowerCase();
                if (nextLineLower.includes('superato') && !nextLineLower.includes('non')) {
                    isSuperato = true;
                }
            }
        }
    }
    
    // Sanity check: if we have a name but it's too short or suspicious
    if (name) {
        const nameParts = name.split(' ').filter(p => p.length > 0);
        // A real name should usually have at least two parts (Name + Surname)
        // and shouldn't contain symbols like @, /, :, etc.
        const hasSymbols = /[@\/\\:;{}()<>0-9]/.test(name);
        
        if (nameParts.length < 2 || hasSymbols) {
            logger.warn(`Suspicious name detected: "${name}". Rejecting for safety.`);
            name = null;
        }
    }

    if (!isSuperato || !name) {
        return { name: null, email: null, date: null, isSuperato: false, courseType: null };
    }

    return { name, email, date, isSuperato: true, courseType };
}

module.exports = {
    extractData
};
