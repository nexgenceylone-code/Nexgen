import React, { useState, useEffect } from 'react';
import { Settings, Database, HardDrive, ShieldCheck, RefreshCw, Download, Upload, X } from 'lucide-react';
import { motion } from 'motion/react';
import { authFetch } from '../lib/authFetch';

export const SystemSettingsPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [credentials, setCredentials] = useState({ host: '', user: '', password: '', database: '', port: '3306' });
  const [dbStatus, setDbStatus] = useState<'CONNECTED' | 'DISCONNECTED' | 'TESTING'>('CONNECTED');
  const [pingerLatency, setPingerLatency] = useState<number | null>(null);
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchCredentials = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/db-credentials');
      const data = await res.json();
      setCredentials({
        host: data.host || '',
        user: data.user || '',
        password: '', // masked
        database: data.database || '',
        port: String(data.port || '3306')
      });
    } catch (err) {
      console.error("Error loaded db credentials:", err);
    } finally {
      setLoading(false);
    }
  };

  const testDatabasePing = async () => {
    setDbStatus('TESTING');
    const start = performance.now();
    try {
      const res = await authFetch('/api/admin/db-health'); 
      if (res.ok) {
        const end = performance.now();
        setDbStatus('CONNECTED');
        setPingerLatency(Math.round(end - start));
      } else {
        setDbStatus('DISCONNECTED');
        setPingerLatency(null);
      }
    } catch (err) {
      setDbStatus('DISCONNECTED');
      setPingerLatency(null);
    }
  };

  useEffect(() => {
    fetchCredentials();
    testDatabasePing();
  }, []);

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    setMessage(null);
    try {
      const res = await authFetch('/api/admin/db-credentials-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await res.json();
      if (data && data.success) {
        setMessage({ type: 'success', text: 'Database credentials saved successfully! Re-pooling connections...' });
        testDatabasePing();
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update credentials.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error occurred.' });
    } finally {
      setSaveLoading(false);
    }
  };

  const triggerBackupDownload = async () => {
    setBackupLoading(true);
    try {
      const res = await authFetch('/api/admin/backup');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nexgence_db_backup_${new Date().toISOString().slice(0, 10)}.sql`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("Backup download failed:", err);
    } finally {
      setBackupLoading(false);
    }
  };

  const handleRestoreExecute = async () => {
    if (!restoreText.trim()) {
      alert("Please paste or load SQL backup script commands first.");
      return;
    }
    setRestoreLoading(true);
    setMessage(null);
    try {
      const res = await authFetch('/api/admin/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: restoreText
      });
      const data = await res.json();
      if (data && data.success) {
        setMessage({ type: 'success', text: `Database restored successfully! Executed ${data.statementsExecuted} SQL rows.` });
        setRestoreText('');
      } else {
        setMessage({ type: 'error', text: data.error || 'Restore query execution failed.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Restore request error.' });
    } finally {
      setRestoreLoading(false);
    }
  };

  const handleFileRestoreUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setRestoreText(text);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-400" /> System Settings & DB cPanel
          </h2>
          <p className="text-xs text-white/40 font-bold uppercase tracking-wider font-mono">
            Calibrate credentials, monitor health metrics and backup storage arrays
          </p>
        </div>
        <button 
          onClick={onClose} 
          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 text-[10px] font-mono font-black uppercase tracking-wider rounded-lg transition-all"
        >
          <X className="w-3.5 h-3.5" /> Close (×)
        </button>
      </div>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl text-xs font-mono border ${
            message.type === 'success' ? 'bg-emerald-500/5 text-emerald-400 border-emerald-500/20' : 'bg-red-500/5 text-red-400 border-red-500/20'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Hand: Credentials Configuration Form */}
        <div className="lg:col-span-8 bg-[#0c0c0f] border border-white/5 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Database className="w-4 h-4 text-cyan" />
            <span className="text-[10px] font-mono tracking-widest text-cyan font-black uppercase">Database Connection Config</span>
          </div>

          <form onSubmit={handleSaveCredentials} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1.5 font-bold">MySQL Host Name / Server</label>
                <input 
                  type="text" 
                  value={credentials.host} 
                  onChange={e => setCredentials({ ...credentials, host: e.target.value })}
                  className="w-full bg-[#060608] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan/50 font-mono"
                  placeholder="e.g. 127.0.0.1 or localhost"
                  required
                />
              </div>
              <div>
                <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1.5 font-bold">Port Registry</label>
                <input 
                  type="number" 
                  value={credentials.port} 
                  onChange={e => setCredentials({ ...credentials, port: e.target.value })}
                  className="w-full bg-[#060608] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan/50 font-mono"
                  placeholder="3306"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1.5 font-bold">Database User Account</label>
                <input 
                  type="text" 
                  value={credentials.user} 
                  onChange={e => setCredentials({ ...credentials, user: e.target.value })}
                  className="w-full bg-[#060608] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan/50 font-mono"
                  placeholder="e.g. root"
                  required
                />
              </div>
              <div>
                <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1.5 font-bold">Database Target name (Schema)</label>
                <input 
                  type="text" 
                  value={credentials.database} 
                  onChange={e => setCredentials({ ...credentials, database: e.target.value })}
                  className="w-full bg-[#060608] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan/50 font-mono"
                  placeholder="e.g. nexgence_db"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1.5 font-bold">Password Credentials (Blank to keep current)</label>
              <input 
                type="password" 
                value={credentials.password} 
                onChange={e => setCredentials({ ...credentials, password: e.target.value })}
                className="w-full bg-[#060608] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan/50 font-mono"
                placeholder="••••••••••••••"
              />
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={saveLoading}
                className="px-6 py-2.5 bg-cyan hover:bg-cyan-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 cursor-pointer"
              >
                {saveLoading ? 'Rebooting Pool...' : 'Update & Reconnect Database'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Hand: Health Pinger & Backups */}
        <div className="lg:col-span-4 space-y-6">
          {/* Health Pinger Box */}
          <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-extrabold uppercase">Health Monitor</span>
              </div>
              <button onClick={testDatabasePing} className="p-1 px-2 hover:bg-white/5 rounded">
                <RefreshCw className={`w-3.5 h-3.5 text-white/40 ${dbStatus === 'TESTING' ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="flex justify-between items-center bg-white/2 rounded-xl p-3 border border-white/5">
                <span className="text-white/40 font-bold uppercase">DB Ping Status:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                  dbStatus === 'CONNECTED' ? 'bg-emerald-500/15 text-emerald-400' :
                  dbStatus === 'TESTING' ? 'bg-amber-500/15 text-amber-500 animate-pulse' :
                  'bg-red-500/15 text-red-500'
                }`}>
                  {dbStatus}
                </span>
              </div>

              <div className="flex justify-between items-center bg-white/2 rounded-xl p-3 border border-white/5">
                <span className="text-white/40 font-bold uppercase">Pool Latency:</span>
                <span className="text-cyan font-extrabold">
                  {pingerLatency !== null ? `${pingerLatency} ms` : 'Offline'}
                </span>
              </div>

              <div className="flex justify-between items-center bg-white/2 rounded-xl p-3 border border-white/5">
                <span className="text-white/40 font-bold uppercase">Server Driver:</span>
                <span className="text-white/80 font-bold uppercase">mysql2/promise</span>
              </div>
            </div>
          </div>

          {/* Backup & Restore Tools */}
          <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <HardDrive className="w-4 h-4 text-fuchsia-400" />
              <span className="text-[10px] font-mono tracking-widest text-fuchsia-400 font-black uppercase">Backup & Restore</span>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-[10.5px] text-white/40 leading-relaxed font-bold mb-3 uppercase">
                  Exporters copy entire relational layouts and row entries into an instant portable SQL script.
                </p>
                <button 
                  onClick={triggerBackupDownload}
                  disabled={backupLoading}
                  className="w-full py-2.5 bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-500/20 hover:border-fuchsia-500/40 text-fuchsia-300 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> {backupLoading ? 'Compiling Backup...' : 'Export DB Schema (.sql)'}
                </button>
              </div>

              <div className="border-t border-white/5 pt-4">
                <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-2 font-black">Upload / Import SQL Script</label>
                <input 
                  type="file" 
                  accept=".sql" 
                  onChange={handleFileRestoreUpload}
                  className="hidden" 
                  id="sql-restore-upload-input" 
                />
                <div className="flex gap-2">
                  <label 
                    htmlFor="sql-restore-upload-input" 
                    className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white font-mono text-[9px] font-black text-center cursor-pointer uppercase flex items-center justify-center gap-1"
                  >
                    <Upload className="w-3 h-3" /> Select SQL File
                  </label>
                  {restoreText && (
                    <button 
                      onClick={handleRestoreExecute} 
                      disabled={restoreLoading}
                      className="py-1.5 px-3 bg-cyan hover:bg-cyan-400 text-black rounded-lg text-[9px] font-black uppercase tracking-wider font-mono cursor-pointer transition-all disabled:opacity-50"
                    >
                      {restoreLoading ? 'Restoring...' : 'Execute Restore'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
