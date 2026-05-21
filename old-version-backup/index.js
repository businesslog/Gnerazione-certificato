require('dotenv').config();
const logger = require('./logger');
const db = require('./db');
const startDashboard = require('./dashboard');

function start() {
    // Inizializza il database CSV
    db.initDb();
    
    logger.info('Starting Certificate Management System (Manual Mode)...');
    
    // Avvia la Dashboard (senza controlli di polling)
    startDashboard();
    
    logger.info('Dashboard running. System ready for manual and bulk generation.');
}

start();
