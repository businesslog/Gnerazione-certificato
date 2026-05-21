@echo off
TITLE Certification Central - Avvio Sistema
echo [1/2] Avvio del server Node.js...
start /min node index.js
echo.
echo [2/2] Apertura interfaccia App...
timeout /t 3 /nobreak > nul
start msedge --app=http://localhost:3000
echo.
echo Sistema avviato con successo!
echo Puoi minimizzare questa finestra, non chiuderla.
echo.
pause
