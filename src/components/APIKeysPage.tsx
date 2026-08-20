import React, { useState, useEffect } from 'react';
import { Key, Search, RefreshCw, X, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const APIKeysPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [keys, setKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ key_name: '', secret_value: 'nex_sec_...' });

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list', path: 'api_keys', orderByField: 'created_at', orderDir: 'DESC' })
      });
      const data = await res.json();
      setKeys(data.items || []);
    } catch (err) {
      console.error("Error loaded api keys:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.key_name) return;

    try {
      const randomSecret = `nex_key_${crypto.randomUUID().replace(/-/g, '')}`;
      await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          path: 'api_keys',
          data: {
            key_name: form.key_name,
            secret_value: randomSecret,
            usage_count: 0,
            created_at: new Date().toISOString()
          }
        })
      });
      setShowForm(false);
      setForm({ key_name: '', secret_value: '' });
      fetchKeys();
    } catch (err) {
      console.error("Save Key limit error:", err);
    }
  };

  const handleDeleteKey = async (id: string) => {
    if (!confirm("Are you sure you want to revoke and delete this API Access Credential Key from the registry?")) return;
    try {
      await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', path: 'api_keys', id })
      });
      fetchKeys();
    } catch (err) {
      console.error("Revoke key error:", err);
    }
  };

  const filtered = keys.filter(k => 
    k.keyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    k.id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Key className="w-5 h-5 text-violet-400 animate-pulse" /> API Keys & Hub Integrations
          </h2>
          <p className="text-xs text-white/40 font-bold uppercase tracking-wider font-mono">
            Authorize regional warehouses, sync billing interfaces and generate gateway secret credentials
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={fetchKeys} 
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/70 hover:text-white"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-violet-500 hover:bg-violet-400 text-black font-black uppercase text-[10px] tracking-wider rounded-xl transition-all flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Generate API Key
          </button>
          <button 
            onClick={onClose} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 text-[10px] font-mono font-black uppercase tracking-wider rounded-lg transition-all"
          >
            <X className="w-3.5 h-3.5" /> Close (×)
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/2 border border-white/5 rounded-2xl p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/30 absolute left-3.5 top-3" />
          <input 
            type="text" 
            placeholder="Search API key descriptors..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/25 focus:border-violet-500/50 focus:outline-none"
          />
        </div>
        <div className="text-xs font-mono text-white/50">
          Showing <span className="text-violet-400 font-extrabold">{filtered.length} / {keys.length}</span> Active keys
        </div>
      </div>

      <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-[9px] uppercase tracking-widest text-white/40">
                <th className="py-3 font-bold pl-2 font-mono">Key UUID</th>
                <th className="py-3 font-bold">Key Descriptor / Name</th>
                <th className="py-3 font-bold">Secret Token (Value)</th>
                <th className="py-3 font-bold">Invocations Count</th>
                <th className="py-3 font-bold">Registered (UTC)</th>
                <th className="py-3 font-bold text-right pr-2">Revoke Access</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="py-3 text-cyan font-bold pl-2 select-all font-mono">{item.id}</td>
                  <td className="py-3 text-white uppercase font-black">{item.keyName}</td>
                  <td className="py-3 text-violet-400 select-all font-mono">
                    {item.secretValue?.slice(0, 16)}...
                  </td>
                  <td className="py-3 text-white/60 font-bold">
                    {item.usageCount || 0} hits
                  </td>
                  <td className="py-3 text-[11px] text-white/40">
                    {item.createdAt ? new Date(item.createdAt).toISOString().replace('T', ' ').slice(0, 19) : 'N/A'}
                  </td>
                  <td className="py-3 text-right pr-2">
                    <button 
                      onClick={() => item.id && handleDeleteKey(item.id)}
                      className="p-1 px-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all text-[10px] font-black uppercase inline-flex items-center gap-1 cursor-pointer font-mono"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Revoke Key
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-white/30 text-xs font-bold font-sans">
                    No active API access keys found in MySQL registry. Use 'Generate Key' to create credentials.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#08080a] border border-white/15 w-full max-w-md rounded-3xl p-6 relative overflow-hidden flex flex-col"
            >
              <button 
                onClick={() => setShowForm(false)} 
                className="absolute top-4 right-4 text-white/40 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
                <Key className="w-5 h-5 text-violet-400 animate-pulse" />
                <h3 className="text-white font-extrabold text-sm uppercase">Generate API Credentials</h3>
              </div>

              <form onSubmit={handleCreateKey} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold font-mono">Key Descriptor (Friendly Name)</label>
                  <input 
                    type="text" 
                    value={form.key_name}
                    onChange={e => setForm({ ...form, key_name: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white" 
                    placeholder="e.g. Ceylon Warehouse A gateway sync"
                    required
                  />
                </div>

                <div className="p-4 bg-violet-950/20 border border-violet-500/20 rounded-2xl text-xs text-violet-300 leading-relaxed font-mono">
                  Generates safe high-entropy standard 256-bit cryptographically secure keys with prefix mapping <span className="text-white">"nex_key_"</span> for API authorization bypasses.
                </div>

                <div className="pt-2 flex justify-end gap-2 text-xs font-black">
                  <button 
                    type="button" 
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl uppercase transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-violet-500 hover:bg-violet-400 text-black rounded-xl uppercase transition-colors"
                  >
                    Generate Credentials
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
