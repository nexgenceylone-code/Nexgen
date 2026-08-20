import React, { useState, useEffect } from 'react';
import { Mail, Search, RefreshCw, Eye, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const EmailLogsPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [emails, setEmails] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMail, setSelectedMail] = useState<any>(null);

  const fetchEmailLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list', path: 'email_logs', orderByField: 'sent_at', orderDir: 'DESC' })
      });
      const data = await res.json();
      setEmails(data.items || []);
    } catch (err) {
      console.error("Error fetching email logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmailLogs();
  }, []);

  const filtered = emails.filter(m => 
    m.toEmail?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.subject?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.body?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Mail className="w-5 h-5 text-fuchsia-400" /> System Outbound Email Logs
          </h2>
          <p className="text-xs text-white/40 font-bold uppercase tracking-wider font-mono">
            Auditing sovereign trade contract dispatches & escrow warnings in real-time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={fetchEmailLogs} 
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/70 hover:text-white"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
            placeholder="Search email recipient, subject, body content..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/25 focus:border-fuchsia-400/50 focus:outline-none transition-colors"
          />
        </div>
        <div className="text-xs font-mono text-white/50">
          Total Logs: <span className="text-fuchsia-400 font-extrabold">{filtered.length} / {emails.length}</span>
        </div>
      </div>

      {/* Grid List */}
      <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-[9px] uppercase tracking-widest text-white/40">
                <th className="py-3 font-bold pl-2">Mail ID</th>
                <th className="py-3 font-bold">Recipient</th>
                <th className="py-3 font-bold">Subject Headline</th>
                <th className="py-3 font-bold">Log Status</th>
                <th className="py-3 font-bold">Timestamp UTC</th>
                <th className="py-3 font-bold text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="py-3 text-cyan font-bold pl-2 select-all font-mono">{item.id}</td>
                  <td className="py-3 text-white uppercase font-bold select-all">{item.toEmail}</td>
                  <td className="py-3 text-white/70 max-w-xs truncate">{item.subject}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.status === 'SENT' || item.status === 'DELIVERED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                      item.status === 'PROCESSED_DIRECT' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                      'bg-red-500/10 text-red-500 border border-red-500/20'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 text-white/40 text-[11px]">
                    {item.sentAt ? new Date(item.sentAt).toISOString().replace('T', ' ').slice(0, 19) : 'N/A'}
                  </td>
                  <td className="py-3 text-right pr-2">
                    <button 
                      onClick={() => setSelectedMail(item)}
                      className="p-1 px-2.5 bg-white/5 hover:bg-white/10 text-cyan rounded-lg transition-all text-[10px] font-black uppercase flex items-center gap-1 inline-flex cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-white/30 text-xs font-bold font-sans">
                    No outbound emails located inside database. outgoing dispatches will record here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedMail && (
          <div className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#08080a] border border-white/15 w-full max-w-2xl rounded-3xl p-6 relative overflow-hidden flex flex-col max-h-[85vh]"
            >
              <button 
                onClick={() => setSelectedMail(null)} 
                className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-5">
                <div className="w-10 h-10 rounded-xl bg-cyan/5 border border-cyan/10 flex items-center justify-center text-cyan">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-white font-extrabold text-sm uppercase">Audit Sent Email Protocol</h3>
                  <p className="text-[10px] text-cyan uppercase font-mono tracking-widest mt-0.5">{selectedMail.id}</p>
                </div>
              </div>

              <div className="space-y-4 text-xs font-mono overflow-y-auto pr-1">
                <div className="grid grid-cols-3 gap-2 border-b border-white/5 pb-3">
                  <div className="text-white/40 font-bold uppercase">To Recipient:</div>
                  <div className="col-span-2 text-white font-black uppercase text-xs">{selectedMail.toEmail}</div>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-white/5 pb-3">
                  <div className="text-white/40 font-bold uppercase">Subject:</div>
                  <div className="col-span-2 text-white font-black">{selectedMail.subject}</div>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-white/5 pb-3">
                  <div className="text-white/40 font-bold uppercase">Log Status:</div>
                  <div className="col-span-2">
                    <span className="bg-cyan/15 text-cyan border border-cyan/30 px-2 py-0.5 rounded uppercase font-bold text-[10px]">
                      {selectedMail.status}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 border-b border-white/5 pb-3">
                  <div className="text-white/40 font-bold uppercase">Sent At (UTC):</div>
                  <div className="col-span-2 text-white/60">{selectedMail.sentAt}</div>
                </div>

                <div className="mt-4">
                  <div className="text-white/40 font-bold uppercase mb-2">Message Body (Plain / HTML Plainified):</div>
                  <pre className="p-4 bg-white/2 border border-white/5 rounded-xl text-white/80 whitespace-pre-wrap font-sans text-xs max-h-64 overflow-y-auto select-text">
                    {selectedMail.body}
                  </pre>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/5 flex justify-end">
                <button 
                  onClick={() => setSelectedMail(null)}
                  className="px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-black uppercase text-[10px] tracking-wide cursor-pointer transition-all border border-white/10"
                >
                  <X className="w-3 h-3 inline mr-1" /> Close Modal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
