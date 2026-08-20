import React, { useState, useEffect } from 'react';
import { Key, Plus, Copy, Check, ShieldCheck, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';

interface APIKey {
  id: number;
  keyName: string;
  keyValue: string;
  createdAt: string;
}

export function APIKeyManagement() {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const fetchKeys = async () => {
    try {
      const res = await fetch('/api/system/keys');
      const data = await res.json();
      if (data.success) setKeys(data.keys);
    } catch (e) {
      console.error("Failed to fetch keys");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/system/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName || 'Default Connection' })
      });
      const data = await res.json();
      if (data.success) {
        setNewKeyName('');
        fetchKeys();
      }
    } catch (e) {
      console.error("Key generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-darker border border-cyan/20 rounded-xl p-5">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-[13px] font-extrabold uppercase tracking-[0.2em] text-cyan flex items-center gap-2">
            <Key className="w-4 h-4" />
            System API Access (App Keys)
          </h2>
          <p className="text-[10px] text-white/40 mt-1 uppercase font-bold tracking-wider">සම්බන්ධතා ඇතිකිරීම සඳහා පද්ධති යතුරු කළමනාකරණය</p>
        </div>
        <div className="flex items-center gap-2 text-[9px] font-bold text-emerald-400 bg-emerald-400/5 px-2 py-1 rounded border border-emerald-400/10">
          <ShieldCheck className="w-3 h-3" />
          ENCRYPTED VAULT ACTIVE
        </div>
      </div>

      <form onSubmit={handleGenerate} className="mb-8 flex gap-3">
        <input 
          type="text" 
          value={newKeyName}
          onChange={(e) => setNewKeyName(e.target.value)}
          placeholder="Enter connection name (e.g. WordPress, Mobile App)"
          className="flex-1 bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-[11px] text-white focus:outline-none focus:border-cyan/40 transition-all font-mono"
        />
        <button 
          disabled={generating}
          className="bg-cyan text-black px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-cyan-400 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {generating ? <span className="animate-pulse">Generating...</span> : <><Plus className="w-4 h-4" /> Generate App Key</>}
        </button>
      </form>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-10 opacity-30 animate-pulse text-[10px] uppercase font-bold tracking-[0.3em]">Decoding Ledger...</div>
        ) : keys.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-white/5 rounded-xl">
             <p className="text-[10px] text-white/30 uppercase font-black">No active App Keys found. Generate one to begin external integration.</p>
          </div>
        ) : (
          keys.map(key => (
            <div key={key.id} className="group bg-white/5 border border-white/5 hover:border-cyan/20 rounded-xl p-4 transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-[11px] font-bold text-white uppercase tracking-wider">{key.keyName}</h3>
                  <p className="text-[9px] text-white/30 font-mono mt-0.5">Created: {new Date(key.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold uppercase tracking-widest border border-emerald-500/20">Active</span>
                </div>
              </div>

              <div className="relative">
                <div className="flex items-center bg-black/60 rounded-lg p-3 border border-white/10 font-mono text-[10px] text-cyan group-hover:border-cyan/30 transition-all">
                  <span className="flex-1 truncate select-all">{key.keyValue}</span>
                  <button 
                    onClick={() => copyToClipboard(key.keyValue, key.id)}
                    className="ml-3 p-1.5 hover:bg-white/10 rounded transition-all text-white/50 hover:text-cyan"
                  >
                    {copiedId === key.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              
              <div className="mt-3 flex items-center gap-4">
                 <button 
                   onClick={() => window.open('https://docs.nexgen.lk', '_blank')}
                   className="text-[9px] text-white/30 hover:text-white uppercase font-bold tracking-widest flex items-center gap-1 transition-all cursor-pointer"
                 >
                    <ExternalLink className="w-3 h-3" /> API Documentation
                 </button>
                 <button 
                   onClick={() => alert("මෙම යතුර අවලංගු කිරීමට (Revoke) පද්ධති පරීක්ෂකයෙකු සම්බන්ධ කරගන්න. (Contact support to revoke keys)")}
                   className="text-[9px] text-red-500/40 hover:text-red-500 uppercase font-bold tracking-widest transition-all cursor-pointer"
                 >
                   Revoke Key
                 </button>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="mt-8 pt-6 border-t border-white/5">
        <div className="bg-cyan/5 border border-cyan/10 rounded-lg p-4">
           <h4 className="text-[10px] font-black text-cyan uppercase tracking-widest mb-2 flex items-center gap-2">
             <ShieldCheck className="w-3 h-3" /> Security Protocol
           </h4>
           <ul className="text-[9px] text-white/50 space-y-2 font-medium">
             <li>• Never share your <b>App Key</b> with unauthorized personnel.</li>
             <li>• Use these keys to authorize requests from your WordPress hook or custom mobile modules.</li>
             <li>• All requests using these keys are logged with <b>AES-256</b> level traceability.</li>
           </ul>
        </div>
      </div>
    </div>
  );
}
