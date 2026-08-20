import React, { useEffect, useState } from 'react';
import { 
  Database, 
  Settings, 
  Activity, 
  Download, 
  Upload, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Server, 
  Clock, 
  HardDrive
} from 'lucide-react';

export function DatabaseConfigPage() {
  const [health, setHealth] = useState<any>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'res' | 'error'; text: string } | null>(null);

  // Connection Credentials Form States
  const [creds, setCreds] = useState({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'nexgen_db',
    port: 3306
  });

  // Backup & Restore state
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoreProgress, setRestoreProgress] = useState(false);
  const [showConfirmRestore, setShowConfirmRestore] = useState(false);

  // Fetch current DB health parameters & statistics
  const fetchHealth = async () => {
    setLoadingHealth(true);
    try {
      const res = await fetch('/api/db-health');
      const data = await res.json();
      setHealth(data);
    } catch (err) {
      console.error("Health probe error:", err);
    } finally {
      setLoadingHealth(false);
    }
  };

  // Fetch current credentials masks on mount
  const fetchCreds = async () => {
    try {
      const res = await fetch('/api/db-credentials');
      const data = await res.json();
      if (data) {
        setCreds({
          host: data.host || '',
          user: data.user || '',
          password: data.password || '',
          database: data.database || '',
          port: data.port || 3306
        });
      }
    } catch (err) {
      console.error("Retrieve credentials error:", err);
    }
  };

  useEffect(() => {
    fetchHealth();
    fetchCreds();
  }, []);

  // Update credentials
  const handleUpdateConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCreds(true);
    setActionMessage(null);
    try {
      const res = await fetch('/api/db-credentials-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creds)
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: 'success', text: "Credentials updated successfully & pool re-instantiated!" });
        fetchHealth();
      } else {
        setActionMessage({ type: 'error', text: data.error || "Failed to persist credentials." });
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || "Connection timed out." });
    } finally {
      setSavingCreds(false);
    }
  };

  // Test the current input credentials temporarily
  const handleTestHandshake = async () => {
    setTestingConnection(true);
    setActionMessage(null);
    try {
      const res = await fetch('/api/db-credentials-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creds)
      });
      const data = await res.json();
      if (data.success) {
        // Now invoke health to see if handshake is validated
        const hRes = await fetch('/api/db-health');
        const hData = await hRes.json();
        setHealth(hData);
        if (hData.active) {
          setActionMessage({ 
            type: 'success', 
            text: `Handshake successful! Connected with ${hData.latency}ms latency.` 
          });
        } else {
          setActionMessage({ 
            type: 'error', 
            text: hData.error || hData.message || "Credential saved but database handshake failed." 
          });
        }
      } else {
        setActionMessage({ type: 'error', text: data.error || "Update rejected." });
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || "Handshake faulted." });
    } finally {
      setTestingConnection(false);
    }
  };

  // Trigger JSON Export download
  const handleDownloadBackup = () => {
    window.open('/api/db-backup', '_blank');
  };

  // Read file & execute JSON Restore
  const handleRestoreBackup = async () => {
    if (!restoreFile) return;
    setRestoreProgress(true);
    setActionMessage(null);
    try {
      const text = await restoreFile.text();
      const backupParsed = JSON.parse(text);

      if (!backupParsed.tables) {
        throw new Error("Invalid schema context: missing root 'tables' payload.");
      }

      const res = await fetch('/api/db-restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(backupParsed)
      });

      const data = await res.json();
      if (data.success) {
        setActionMessage({ type: 'success', text: "Database schema successfully re-engineered and dataset imported from file." });
        setRestoreFile(null);
        setShowConfirmRestore(false);
        fetchHealth();
      } else {
        setActionMessage({ type: 'error', text: data.error || "Restore execution fault." });
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || "Failed parsing JSON schema." });
    } finally {
      setRestoreProgress(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setRestoreFile(e.target.files[0]);
    }
  };

  return (
    <div id="database-manager-layout" className="space-y-6 text-[#a0a7b1]">
      
      {/* Banner */}
      <div className="bg-cyan/5 border border-cyan/15 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Database className="w-5 h-5 text-cyan" />
            <h3 className="text-white font-black uppercase text-sm tracking-wide">Enterprise MySQL Engine Manager</h3>
          </div>
          <p className="text-xs text-white/50 max-w-2xl">
            Sovereign administration hub. Control the primary MySQL database configurations, execute live system pings, export table configurations, and restore complete recovery checkpoints.
          </p>
        </div>
        <button 
          onClick={fetchHealth} 
          disabled={loadingHealth}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 rounded-xl text-xs font-mono font-bold text-white transition-all max-w-max self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan ${loadingHealth ? 'animate-spin' : ''}`} />
          RE-PROBE ENGINE
        </button>
      </div>

      {/* Dynamic Handshake Alert */}
      {actionMessage && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
          actionMessage.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
            : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          {actionMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="text-xs font-black uppercase tracking-wider block font-sans">
              {actionMessage.type === 'success' ? 'SYSTEM DIAGNOSTIC NOTATION' : 'ENGINE EXCEPTION ALERT'}
            </span>
            <p className="text-xs font-mono mt-1 text-white">{actionMessage.text}</p>
          </div>
        </div>
      )}

      {/* Grid: Health Metric on Left, Configuration Credentials on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Health state */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Health Status Indicator */}
          <div className="bg-[#060608] border border-white/5 rounded-2xl p-6">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4 font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan" />
              SQL HANDSHAKE METRICS
            </h4>

            {health?.active ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-3" />
                  <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-mono font-black uppercase text-emerald-400 tracking-wider">
                      ONLINE
                    </span>
                  </div>
                  <div className="text-xs font-mono flex items-center gap-1.5 text-white/75 bg-white/5 px-3 py-1 rounded-full">
                    <Clock className="w-3 h-3 text-cyan" />
                    {health.latency} ms ping
                  </div>
                </div>

                <div className="p-3 bg-white/3 border border-white/5 rounded-xl space-y-2 text-xs font-mono">
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-white/40 uppercase">DB Core:</span>
                    <span className="text-white text-right font-bold uppercase select-all">{health.database}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-white/40 uppercase">Driver:</span>
                    <span className="text-cyan text-right font-bold uppercase">mysql2 (Pooled)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40 uppercase">Host Bind:</span>
                    <span className="text-white text-right font-bold select-all">{health.host}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center border-2 border-dashed border-red-500/15 bg-red-500/5 rounded-2xl space-y-3">
                <XCircle className="w-8 h-8 text-red-500 mx-auto animate-bounce" />
                <div className="space-y-1">
                  <h5 className="text-red-400 text-xs font-black uppercase tracking-wider font-mono">Offline / Unconnected</h5>
                  <p className="text-[11px] text-white/80 leading-relaxed font-sans">
                    {health?.message || "The Express application is waiting for a secure database handshake. Connect to your enterprise instance using the setup panel."}
                  </p>
                  {health?.error && (
                    <div className="mt-2 p-2 bg-red-950/20 border border-red-500/10 rounded text-[9px] font-mono text-red-400 select-all break-all text-left">
                      <strong>Handshake Error:</strong> {health.error}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Database Tables Inventory Monitor */}
          <div className="bg-[#060608] border border-white/5 rounded-2xl p-6">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4 font-mono flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-cyan" />
              TABLE REGISTRIES (11 CORES)
            </h4>

            {health?.active && health.metrics ? (
              <div className="space-y-2">
                {[
                  { label: 'Users Accounts', table: 'users', count: health.metrics.users },
                  { label: 'Acquisition Buyers', table: 'buyers', count: health.metrics.buyers },
                  { label: 'Tea estate Suppliers', table: 'suppliers', count: health.metrics.suppliers },
                  { label: 'Product RFQs', table: 'rfqs', count: health.metrics.rfqs },
                  { label: 'Calculated Matches', table: 'matches', count: health.metrics.matches },
                  { label: 'Trade contracts / Deals', table: 'deals', count: health.metrics.deals },
                  { label: 'Levies & Payments', table: 'payments', count: health.metrics.payments },
                  { label: 'Commissions Ledgers', table: 'commissions', count: health.metrics.commissions },
                  { label: 'Email Center Logs', table: 'emails', count: health.metrics.emails },
                  { label: 'Bilateral Documents', table: 'documents', count: health.metrics.documents },
                  { label: 'Audit Timeline Logset', table: 'auditLogs', count: health.metrics.auditLogs },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-white/3 hover:bg-white/5 border border-white/5 hover:border-cyan/15 rounded-xl text-xs font-mono transition-all">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan/50" />
                      <span className="text-white/80 font-bold uppercase tracking-tight">{item.label}</span>
                    </div>
                    <span className="text-cyan font-black px-2.5 py-0.5 bg-cyan/10 border border-cyan/10 rounded font-bold">
                      {item.count} items
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-xs text-white/30 font-mono">
                No active rows metrics. Check connection parameters to probe datasets.
              </div>
            )}
          </div>
        </div>

        {/* Right column: Form Credentials update + Backup and restore */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Credentials Update Panel */}
          <div className="bg-[#060608] border border-white/5 rounded-2xl p-6">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-5 font-mono flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan" />
              DATABASE CREDENTIALS & HANDSHAKE TUNING
            </h4>

            <form onSubmit={handleUpdateConfig} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">DB Server Host</label>
                  <input 
                    type="text" 
                    value={creds.host}
                    onChange={(e) => setCreds({ ...creds, host: e.target.value })}
                    placeholder="localhost or 127.0.0.1"
                    className="w-full bg-white/3 border border-white/10 focus:border-cyan/30 rounded-xl px-4 py-2.5 text-xs text-white hover:border-white/20 transition-all font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Server Port</label>
                  <input 
                    type="number" 
                    value={creds.port}
                    onChange={(e) => setCreds({ ...creds, port: parseInt(e.target.value, 10) })}
                    placeholder="3306"
                    className="w-full bg-white/3 border border-white/10 focus:border-cyan/30 rounded-xl px-4 py-2.5 text-xs text-white hover:border-white/20 transition-all font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Schema Database Name</label>
                  <input 
                    type="text" 
                    value={creds.database}
                    onChange={(e) => setCreds({ ...creds, database: e.target.value })}
                    placeholder="nexgen_db"
                    className="w-full bg-white/3 border border-white/10 focus:border-cyan/30 rounded-xl px-4 py-2.5 text-xs text-white hover:border-white/20 transition-all font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Database Username</label>
                  <input 
                    type="text" 
                    value={creds.user}
                    onChange={(e) => setCreds({ ...creds, user: e.target.value })}
                    placeholder="root"
                    className="w-full bg-white/3 border border-white/10 focus:border-cyan/30 rounded-xl px-4 py-2.5 text-xs text-white hover:border-white/20 transition-all font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-white/50 block">Database Password</label>
                <input 
                  type="password" 
                  value={creds.password}
                  onChange={(e) => setCreds({ ...creds, password: e.target.value })}
                  placeholder="Password"
                  className="w-full bg-white/3 border border-white/10 focus:border-cyan/30 rounded-xl px-4 py-2.5 text-xs text-white hover:border-white/20 transition-all font-mono"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-white/5">
                <button 
                  type="button"
                  onClick={handleTestHandshake}
                  disabled={testingConnection}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#121217] hover:bg-[#181822] active:bg-[#20202d] border border-white/10 text-xs text-white rounded-xl font-mono transition-all font-bold disabled:opacity-50"
                >
                  {testingConnection ? 'HANDSHAKE PROBING...' : 'TEST HANDSHAKE'}
                </button>
                <button 
                  type="submit"
                  disabled={savingCreds}
                  className="w-full sm:w-auto px-5 py-2.5 bg-cyan text-black hover:bg-cyan/95 active:bg-cyan/90 text-xs rounded-xl font-sans font-black uppercase block tracking-wider font-bold transition-all disabled:opacity-50"
                >
                  {savingCreds ? 'PERSISTING CREDENTIALS...' : 'SAVE & REBUILD POOL'}
                </button>
              </div>
            </form>
          </div>

          {/* Backup & Restore Tools Container */}
          <div className="bg-[#060608] border border-white/5 rounded-2xl p-6">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-5 font-mono flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-cyan" />
              EMERGENCY BACKUP & DATA RECOVERY HUB
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Export backup section */}
              <div className="p-4 bg-white/3 border border-white/5 rounded-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <Download className="w-5 h-5 text-cyan" />
                  <h5 className="text-white text-xs font-bold uppercase font-mono">EXPORT LEDGER CHECKPOINT</h5>
                </div>
                <p className="text-[10px] text-white/50 leading-relaxed">
                  Export all 11 required databases schema records locally. Generates a fully-structured JSON backup containing standard key registries.
                </p>
                <button 
                  onClick={handleDownloadBackup}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-cyan/10 hover:bg-cyan/15 active:bg-cyan/20 border border-cyan/20 rounded-xl text-xs text-cyan font-mono transition-all font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  GENERATE & DOWNLOAD (.JSON)
                </button>
              </div>

              {/* Import backup section */}
              <div className="p-4 bg-white/3 border border-white/5 rounded-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <Upload className="w-5 h-5 text-cyan" />
                  <h5 className="text-white text-xs font-bold uppercase font-mono">IMPORT RECOVERY BACKUP</h5>
                </div>
                <p className="text-[10px] text-white/50 leading-relaxed">
                  Drops all active cPanel tables, recreates standard database definitions, and seeds rows directly back. This is non-reversible!
                </p>

                <div className="flex flex-col gap-2">
                  <input 
                    type="file" 
                    id="backup-file-uploader"
                    accept=".json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label 
                    htmlFor="backup-file-uploader"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan/15 rounded-xl text-xs text-white/80 cursor-pointer transition-all font-mono"
                  >
                    <Upload className="w-3.5 h-3.5 text-cyan" />
                    {restoreFile ? restoreFile.name : 'CHOOSE BACKUP FILE...'}
                  </label>

                  {restoreFile && !showConfirmRestore && (
                    <button 
                      onClick={() => setShowConfirmRestore(true)}
                      className="w-full px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/35 rounded-xl text-xs font-mono transition-all font-bold uppercase tracking-wider"
                    >
                      TRIGGER SYSTEM RESTORE
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* SAFEGUARD WARNING CONFIRMATION MODAL SECTION */}
            {showConfirmRestore && (
              <div className="mt-5 p-5 bg-red-500/5 border border-red-500/20 rounded-2xl space-y-4">
                <div className="flex items-start gap-3 text-red-400">
                  <AlertTriangle className="w-6 h-6 shrink-0" />
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider block font-mono">
                      CRITICAL RESTORE ENGAGEMENT SAFEGUARD
                    </span>
                    <p className="text-[10px] text-white/70 leading-relaxed mt-1">
                      Danger! Doing this will DROP all active data tables to structure a perfect schema. All transactional logs and user accounts in database will be overwritten. Confirm if you intend to proceed.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 font-mono">
                  <button 
                    onClick={() => setShowConfirmRestore(false)}
                    disabled={restoreProgress}
                    className="px-4 py-1.5 bg-[#121217] hover:bg-[#181822] border border-white/5 rounded-xl text-xs text-white/50"
                  >
                    ABORT RESTORE
                  </button>
                  <button 
                    onClick={handleRestoreBackup}
                    disabled={restoreProgress}
                    className="flex items-center gap-2 px-5 py-1.5 bg-red-500 hover:bg-red-600 border border-red-600 rounded-xl text-xs text-white font-bold"
                  >
                    {restoreProgress ? 'RESTORY RUNNING...' : 'CONFIRM - REBUILD DATABASE'}
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
