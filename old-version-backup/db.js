require('dotenv').config();
const fs = require('fs');
const path = require('path');
const logger = require('./logger');
const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    logger.warn('Supabase credentials missing! Sync will not work. Check .env file.');
} else {
    logger.info(`Supabase configured for URL: ${supabaseUrl}`);
}

const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

const dbPath = path.join(__dirname, 'processed_ids.json');

const csvPath = path.join(__dirname, 'certificati.csv');

function initDb() {
    if (!fs.existsSync(dbPath)) {
        fs.writeFileSync(dbPath, JSON.stringify([]));
    }
    // Initialize CSV with header if it doesn't exist
    if (!fs.existsSync(csvPath)) {
        fs.writeFileSync(csvPath, 'Nome;Email;Data;ID Certificato;Tipo\n');
    }
}

async function logCertificateToCsv(name, email, date, certId, type = 'DIPENDENTI') {
    try {
        // 1. ALWAYS LOG LOCALLY FIRST
        const row = `${name};${email};${date};${certId};${type}\n`;
        fs.appendFileSync(csvPath, row, 'utf8');
        logger.info(`Logged certificate for ${name} to CSV locally.`);

        // 2. TRY SYNC IN BACKGROUND (with timeout)
        if (supabase) {
            const syncPromise = supabase
                .from('certificates')
                .insert([
                    { 
                        certificate_id: certId, 
                        name: name, 
                        date: date, 
                        course_type: type 
                    }
                ]);

            // Timeout after 5 seconds
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Supabase request timed out')), 5000)
            );

            try {
                const { error } = await Promise.race([syncPromise, timeoutPromise]);
                
                if (error) {
                    logger.warn(`Supabase Sync Error: [${error.code}] ${error.message}`);
                } else {
                    logger.info(`Successfully synced certificate ${certId} to Supabase.`);
                }
            } catch (err) {
                logger.error(`Supabase sync failed or timed out: ${err.message}`);
            }
        }
    } catch (error) {
        logger.error(`CRITICAL: Error writing to CSV: ${error.message}`);
    }
}

function checkDuplicateCertificate(name, date) {
    try {
        if (!fs.existsSync(csvPath)) return false;
        const content = fs.readFileSync(csvPath, 'utf8');
        const lines = content.split('\n');
        // Skip header, check each line
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(';');
            if (cols.length >= 3) {
                // cols[0] is Name, cols[2] is Date
                if (cols[0].trim().toLowerCase() === name.trim().toLowerCase() && 
                    cols[2].trim() === date.trim()) {
                    return true;
                }
            }
        }
        return false;
    } catch (error) {
        logger.error(`Error checking duplicates in CSV: ${error.message}`);
        return false;
    }
}

function getProcessedIds() {
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        logger.error(`Error reading DB: ${error.message}`);
        return [];
    }
}

function addProcessedId(id) {
    try {
        const ids = getProcessedIds();
        if (!ids.includes(id)) {
            ids.push(id);
            fs.writeFileSync(dbPath, JSON.stringify(ids, null, 2));
        }
    } catch (error) {
        logger.error(`Error writing DB: ${error.message}`);
    }
}

function isProcessed(id) {
    const ids = getProcessedIds();
    return ids.includes(id);
}

function getStats() {
    try {
        if (!fs.existsSync(csvPath)) return { total: 0, today: 0 };
        const content = fs.readFileSync(csvPath, 'utf8');
        const lines = content.trim().split('\n');
        const total = lines.length - 1; // Exclude header
        
        let todayCount = 0;
        const todayStr = new Date().toLocaleDateString('it-IT');

        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(';');
            if (cols.length >= 3) {
                const datePart = cols[2].split(' ')[0]; // Extract date from "DD/MM/YYYY HH:MM"
                if (datePart === todayStr) {
                    todayCount++;
                }
            }
        }

        return { total: total < 0 ? 0 : total, today: todayCount };
    } catch (error) {
        logger.error(`Error calculating stats: ${error.message}`);
        return { total: 0, today: 0 };
    }
}

function getCsvRecords() {
    try {
        if (!fs.existsSync(csvPath)) return [];
        const content = fs.readFileSync(csvPath, 'utf8');
        const lines = content.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
        if (lines.length <= 1) return [];

        const records = [];
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(';');
            // Ensure we have at least Nominativo, Email and Data
            if (cols.length >= 3) {
                records.push({
                    name: cols[0] ? cols[0].trim() : 'N/A',
                    email: cols[1] ? cols[1].trim() : 'N/A',
                    date: cols[2] ? cols[2].trim() : 'N/A',
                    id: cols[3] ? cols[3].trim() : 'GENERATING...',
                    type: cols[4] ? cols[4].trim() : 'DIPENDENTI'
                });
            }
        }
        // Remove duplicates in the display list if they accidentally happened in the file
        const uniqueRecords = [];
        const seen = new Set();
        for (const rec of records) {
            const key = `${rec.name}-${rec.date}`;
            if (!seen.has(key)) {
                seen.add(key);
                uniqueRecords.push(rec);
            }
        }
        return uniqueRecords.reverse(); // Newest first
    } catch (error) {
        logger.error(`Error reading CSV records: ${error.message}`);
        return [];
    }
}

function findRecordById(certId) {
    try {
        if (!fs.existsSync(csvPath)) return null;
        const content = fs.readFileSync(csvPath, 'utf8');
        const lines = content.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
        
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(';');
            if (cols[3] && cols[3].trim() === certId) {
                return {
                    name: cols[0].trim(),
                    email: cols[1].trim(),
                    date: cols[2].trim(),
                    id: cols[3].trim(),
                    type: cols[4] ? cols[4].trim() : 'DIPENDENTI'
                };
            }
        }
        return null;
    } catch (error) {
        logger.error(`Error searching record by ID: ${error.message}`);
        return null;
    }
}

module.exports = {
    initDb,
    addProcessedId,
    isProcessed,
    logCertificateToCsv,
    checkDuplicateCertificate,
    getStats,
    getCsvRecords,
    findRecordById
};
