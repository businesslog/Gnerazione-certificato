Set WshShell = CreateObject("WScript.Shell")
' Avvia il server node in modo nascosto (0 = nascosto)
WshShell.Run "node index.js", 0, False

' Aspetta 2 secondi che il server sia pronto
WScript.Sleep 2000

' Apre l'interfaccia in modalità App (usa Edge o Chrome)
WshShell.Run "msedge --app=http://localhost:3000", 1, False
