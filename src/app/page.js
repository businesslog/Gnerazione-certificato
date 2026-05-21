'use client';

import { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import confetti from 'canvas-confetti';

// --- LOGIN COMPONENT ---
function LoginUI({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === 'enterprise2026!') {
      onLogin();
    } else {
      setError('Credenziali non valide. Riprova.');
    }
  };

  return (
    <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="mesh-bg"></div>
      <div className="glass-card" style={{ maxWidth: '400px', width: '100%', padding: '40px', textAlign: 'center' }}>
        <img src="/width_550-giusto.png" alt="Logo" style={{ maxWidth: '150px', marginBottom: '30px' }} />
        <h2 style={{ marginBottom: '10px' }}>Accesso Riservato</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '0.9rem' }}>Inserisci le credenziali per gestire gli attestati.</p>
        
        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="input-group">
            <label className="input-label">Username</label>
            <input type="text" className="input-field" value={username} onChange={e => setUsername(e.target.value)} required />
          </div>
          <div className="input-group">
            <label className="input-label">Password</label>
            <input type="password" className="input-field" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginBottom: '15px' }}>{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            ENTRA NELLA DASHBOARD <i className="fa-solid fa-right-to-bracket" style={{ marginLeft: '8px' }}></i>
          </button>
        </form>
      </div>
    </div>
  );
}

// --- VERIFICATION COMPONENT (The "Platinum" UI) ---
function VerificationUI({ certId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    const verify = async () => {
      await new Promise(r => setTimeout(r, 2500));
      try {
        const res = await fetch(`/api/certificates?id=${certId}`);
        const certData = res.ok ? await res.json() : null;
        setScanning(false);
        if (certData) {
            setData(certData);
            confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#00f2ff', '#10b981', '#ffffff'] });
        } else {
            setError("Certificato non trovato nel registro ufficiale.");
        }
      } catch (err) {
        setScanning(false);
        setError("Errore di connessione al registro.");
      }
    };
    verify();
  }, [certId]);

  return (
    <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="mesh-bg"></div>
      <div className={`glass-card ${scanning ? 'scanning' : ''}`} style={{ maxWidth: '450px', width: '100%', textAlign: 'center', padding: '40px' }}>
        {scanning && <div className="scanner-line"></div>}
        <img src="/width_550-giusto.png" alt="Logo" style={{ maxWidth: '160px', marginBottom: '25px', display: 'block', margin: '0 auto' }} />
        <h2 style={{ fontSize: '1.2rem', color: 'white', marginBottom: '30px', letterSpacing: '2px' }}>ATTESTATI FORMAZIONE NIS2</h2>
        {scanning ? (
          <div style={{ padding: '40px 0' }}>
            <div className="pulse" style={{ fontSize: '3rem', color: 'var(--accent-primary)', marginBottom: '20px' }}>🛰️</div>
            <div style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>ACCESSO AL REGISTRO...</div>
          </div>
        ) : data ? (
          <div>
            <div className="pulse" style={{ fontSize: '7rem', color: 'var(--success)', marginBottom: '30px', filter: 'drop-shadow(0 0 20px rgba(16,185,129,0.4))' }}>✅</div>
            <h2 style={{ fontSize: '1.8rem', color: 'white', marginBottom: '10px' }}>DOCUMENTO VALIDO</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>L'attestato è autentico e registrato.</p>
            <div className="info-card-box" style={{ background: 'rgba(255,255,255,0.05)', padding: '25px', borderRadius: '20px', textAlign: 'left', borderLeft: '4px solid var(--success)' }}>
               <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Titolare</div>
               <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '15px' }}>{data.name}</div>
               
               <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Percorso Formativo</div>
               <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '4px' }}>
                 {data.course_type?.toUpperCase().includes('CSIRT') ? 'Corso NIS2 IT / CSIRT / Cyber' : 'Direttiva (UE) 2022/2555 – NIS2'}
               </div>
               <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '15px' }}>
                 {data.course_type?.toUpperCase().includes('CSIRT') ? 'Direttiva (UE) 2022/2555 – NIS2' : 'Obblighi, ruoli e misure di sicurezza'}
               </div>

               <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Data Emissione</div>
               <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '15px' }}>{data.date}</div>
               <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>ID Univoco</div>
               <div className="id-badge" style={{ marginTop: '5px' }}>{data.certificate_id}</div>
            </div>
          </div>
        ) : (
          <div style={{ padding: '40px 0' }}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>❌</div>
            <h2 style={{ color: 'var(--error)' }}>NON VALIDO</h2>
            <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          </div>
        )}
      </div>
      <style jsx>{`
        .scanner-line { position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: var(--accent-primary); box-shadow: 0 0 15px var(--accent-primary); animation: scan 2s infinite ease-in-out; }
        @keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
      `}</style>
    </div>
  );
}

// --- DASHBOARD COMPONENT ---
function DashboardUI({ onLogout }) {
  const [stats, setStats] = useState({ total: 0, today: 0 });
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [manualData, setManualData] = useState({ name: '', email: '', date: new Date().toISOString().split('T')[0], courseType: 'DIPENDENTI' });
  const [manualStatus, setManualStatus] = useState({ text: '', color: '' });
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkStatus, setBulkStatus] = useState({ processing: false, progress: 0, total: 0, current: 0 });
  const [logs, setLogs] = useState([]);
  const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString());
  const logsEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const addLog = (text) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev.slice(-49), `[${time}] ${text}`]);
  };

  useEffect(() => {
    if (logsEndRef.current) {
        logsEndRef.current.scrollTop = logsEndRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    fetchData();
    addLog('Sistema pronto. Registro Cloud sincronizzato.');
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/certificates');
      if (!res.ok) {
        const err = await res.json();
        addLog(`Errore Cloud Sync: ${err.error || 'Server Error'}`);
        return;
      }
      const allCerts = await res.json();
      if (allCerts) {
        setRecords(allCerts);
        addLog(`Registro sincronizzato: ${allCerts.length} record trovati.`);
        const todayStr = new Date().toLocaleDateString('it-IT');
        const todayCerts = allCerts.filter(c => new Date(c.created_at).toLocaleDateString('it-IT') === todayStr);
        setStats({ total: allCerts.length, today: todayCerts.length });
        setLastSync(new Date().toLocaleTimeString());
      }
    } catch (err) { 
        addLog(`Errore critico database: ${err.message}`);
        console.error(err); 
    }
  };

  const handleManual = async (action) => {
    if (!manualData.name || !manualData.date) {
        addLog('Errore: Nome e data obbligatori.');
        setManualStatus({ text: 'Compila i campi richiesti.', color: 'var(--error)' });
        return;
    }
    addLog(`Avvio generazione per: ${manualData.name}...`);
    setManualStatus({ text: 'Elaborazione...', color: 'var(--accent-primary)' });
    const formattedDate = manualData.date.split('-').reverse().join('/');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...manualData, date: formattedDate, sendEmail: action === 'send' })
      });
      if (!res.ok) { 
        const error = await res.json(); 
        addLog(`Errore: ${error.error}`);
        setManualStatus({ text: error.error, color: 'var(--error)' }); 
        return; 
      }
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `Attestato_${manualData.name}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      
      addLog(`Successo! Certificato creato e scaricato per ${manualData.name}.`);
      setManualStatus({ text: 'Completato! ✅', color: 'var(--success)' });
      confetti({ particleCount: 100, spread: 70 });
      fetchData();
    } catch (err) { 
        addLog('Errore durante la chiamata API.');
        setManualStatus({ text: 'Errore.', color: 'var(--error)' }); 
    }
  };

  const handleBulkProcess = async () => {
    if (!bulkFile) return;
    const text = await bulkFile.text();
    const lines = text.split(/\r?\n/).filter(l => l.trim() !== '' && !l.toLowerCase().includes('nome;'));
    const items = lines.map(l => {
      const cols = l.split(';');
      return { name: cols[0]?.trim(), email: cols[1]?.trim(), date: cols[2]?.trim(), courseType: cols[3]?.trim() || 'DIPENDENTI' };
    });
    addLog(`Inizio elaborazione massiva di ${items.length} certificati...`);
    setBulkStatus({ processing: true, progress: 0, total: items.length, current: 0 });
    
    for (let i = 0; i < items.length; i++) {
      addLog(`[${i+1}/${items.length}] Elaborazione: ${items[i].name}...`);
      try {
        const res = await fetch('/api/generate', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ ...items[i], sendEmail: true }) 
        });
        
        if (res.ok) {
            // NOTE: We DO NOT download the PDF here to prevent browser freezing and download spam.
            // The API handles saving to DB and sending the email.
            addLog(`[${i+1}/${items.length}] Completato per ${items[i].name}.`);
        } else {
            const errorData = await res.json();
            addLog(`[${i+1}/${items.length}] Saltato (${items[i].name}): ${errorData.error || 'Errore API'}`);
        }
      } catch (err) { 
          addLog(`[${i+1}/${items.length}] Errore di rete per ${items[i].name}.`); 
      }
      
      setBulkStatus(prev => ({ ...prev, current: i + 1, progress: Math.round(((i + 1) / items.length) * 100) }));
      // 1-second delay to respect rate limits of Supabase and Microsoft Graph
      await new Promise(r => setTimeout(r, 1000));
    }
    
    addLog('Elaborazione massiva terminata! ✅');
    setBulkStatus({ processing: false, progress: 0, total: 0, current: 0 });
    fetchData();

  };

  const filteredRecords = records.filter(rec => rec.name.toLowerCase().includes(searchTerm.toLowerCase()) || rec.certificate_id.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="container">
      <div className="mesh-bg"></div>
      
      {/* HEADER */}
      <header>
        <div className="header-left">
          <img src="/width_550-giusto.png" alt="Logo" className="dashboard-logo" />
          <div>
            <h1 style={{ margin: 0 }}>Certification Central</h1>
            <div className="subtitle">Automazione & Verifica</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignmnetItems: 'center', gap: '15px' }}>
          <div className="status-badge running">CLOUD SYNC OK</div>
          <button onClick={onLogout} className="status-badge offline" style={{ border: '1px solid var(--error)', background: 'rgba(239,68,68,0.1)', cursor: 'pointer', color: 'var(--error)' }}>
            <i className="fa-solid fa-power-off"></i> ESCI
          </button>
        </div>
      </header>

      {/* STATS GRID */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon"><i className="fa-solid fa-file-contract"></i></div>
          <div className="stat-info">
            <div className="stat-label">Totali Emessi</div>
            <div className="stat-value">{stats.total}</div>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon"><i className="fa-solid fa-calendar-day"></i></div>
          <div className="stat-info">
            <div className="stat-label">Emessi Oggi</div>
            <div className="stat-value">{stats.today}</div>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon"><i className="fa-solid fa-clock-rotate-left"></i></div>
          <div className="stat-info">
            <div className="stat-label">Stato Registro</div>
            <div className="stat-value" style={{ fontSize: '1.25rem' }}>SICURO</div>
          </div>
        </div>
      </div>

      {/* MAIN GENERATION AREA */}
      <div className="glass-card" style={{ padding: '40px', marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '30px' }}><i className="fa-solid fa-wand-sparkles"></i> Generazione Manuale Certificato</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', alignItems: 'end' }}>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Nome e Cognome</label>
            <input type="text" className="input-field" placeholder="Es. Mario Rossi" value={manualData.name} onChange={e => setManualData({...manualData, name: e.target.value})} />
          </div>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Email Destinatario</label>
            <input type="email" className="input-field" placeholder="mario.rossi@azienda.it" value={manualData.email} onChange={e => setManualData({...manualData, email: e.target.value})} />
          </div>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Data Emissione</label>
            <input type="date" className="input-field" value={manualData.date} onChange={e => setManualData({...manualData, date: e.target.value})} />
          </div>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Tipologia Corso</label>
            <select className="input-field" value={manualData.courseType} onChange={e => setManualData({...manualData, courseType: e.target.value})}>
              <option value="DIPENDENTI">DIPENDENTI (Base)</option>
              <option value="CSIRT">CSIRT (Avanzato)</option>
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 500, color: manualStatus.color }}>{manualStatus.text}</div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-outline" style={{ padding: '12px 20px' }} onClick={() => handleManual('download')}><i className="fa-solid fa-file-pdf"></i> SOLO PDF</button>
              <button className="btn btn-primary" style={{ padding: '12px 30px' }} onClick={() => handleManual('send')}><i className="fa-solid fa-paper-plane"></i> GENERA & INVIA <i className="fa-solid fa-chevron-right" style={{ fontSize: '0.7rem', marginLeft: '5px' }}></i></button>
            </div>
          </div>
        </div>
      </div>

      {/* SECONDARY GRID */}
      <div className="main-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div className="glass-card">
            <h2><i className="fa-solid fa-microchip"></i> Stato Sistema</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <span className="stat-label" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Stato Servizio</span>
              <span className="status-badge running">RUNNING</span>
            </div>
            <button className="btn btn-outline" style={{ width: '100%', fontSize: '0.85rem' }} onClick={() => fetchData()}>
              <i className="fa-solid fa-cloud"></i> Aggiorna Registro
            </button>
          </div>
          <div className="glass-card">
            <h2><i className="fa-solid fa-file-csv"></i> Caricamento Massivo</h2>
            <div onClick={() => fileInputRef.current.click()} style={{ border: '2px dashed var(--glass-border)', borderRadius: '16px', padding: '24px', textAlign: 'center', cursor: 'pointer' }}>
              <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize: '1.5rem', color: 'var(--text-muted)', marginBottom: '10px' }}></i>
              <div style={{ fontSize: '0.85rem' }}>{bulkFile ? bulkFile.name : 'Trascina CSV o clicca qui'}</div>
              <input type="file" ref={fileInputRef} accept=".csv" style={{ display: 'none' }} onChange={e => setBulkFile(e.target.files[0])} />
            </div>
            {bulkStatus.processing && (
              <div style={{ marginTop: '15px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span>Elaborazione {bulkStatus.current}/{bulkStatus.total}</span>
                  <span>{bulkStatus.progress}%</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.05)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ background: 'var(--accent-gradient)', width: `${bulkStatus.progress}%`, height: '100%' }}></div>
                </div>
              </div>
            )}
            {bulkFile && !bulkStatus.processing && (
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '15px', fontSize: '0.85rem' }} onClick={handleBulkProcess}>AVVIA ELABORAZIONE</button>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ margin: 0 }}><i className="fa-solid fa-database"></i> Registro Storico</h2>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>Ultimo sync: {lastSync}</span>
              </div>
              <input type="text" placeholder="Cerca..." className="input-field" style={{ width: '180px', padding: '6px 12px', fontSize: '0.8rem' }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <div className="table-container" style={{ maxHeight: '400px' }}>
              <table>
                <thead><tr><th>Nominativo</th><th>Data</th><th>ID</th><th>Tipo</th></tr></thead>
                <tbody>
                  {(filteredRecords || []).map(rec => (
                    <tr key={rec.id}>
                      <td style={{ fontWeight: 600, color: '#fff' }}>{rec.name}</td>
                      <td>{rec.date}</td>
                      <td><span className="id-badge">{rec.certificate_id}</span></td>
                      <td><span style={{ fontSize: '0.7rem', opacity: 0.7 }}>{rec.course_type}</span></td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (<tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Nessun record.</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
          <div className="glass-card">
            <h2><i className="fa-solid fa-terminal"></i> Console</h2>
            <div className="logs-container" ref={logsEndRef} style={{ height: '180px' }}>
                {logs.map((log, idx) => (<div key={idx} className="log-line info">{log}</div>))}
                {logs.length === 0 && <div className="log-line info">In attesa di operazioni...</div>}
            </div>
          </div>
        </div>
      </div>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    </div>
  );
}

// --- MAIN PAGE DISPATCHER ---
function MainContent() {
  const searchParams = useSearchParams();
  const certId = searchParams.get('id');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check persistent login
  useEffect(() => {
    const session = localStorage.getItem('isLoggedIn');
    if (session === 'true') setIsLoggedIn(true);
  }, []);

  if (certId) return <VerificationUI certId={certId} />;

  if (!isLoggedIn) {
    return <LoginUI onLogin={() => {
        setIsLoggedIn(true);
        localStorage.setItem('isLoggedIn', 'true');
    }} />;
  }

  return <DashboardUI onLogout={() => {
      setIsLoggedIn(false);
      localStorage.removeItem('isLoggedIn');
  }} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div>Caricamento...</div>}>
      <MainContent />
    </Suspense>
  );
}
