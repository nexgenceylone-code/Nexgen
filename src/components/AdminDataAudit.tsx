import React, { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, Database, Activity, CheckCircle, Search } from 'lucide-react';
import { authFetch } from '../lib/authFetch';

export const AdminDataAudit: React.FC = () => {
  const [auditData, setAuditData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAudit = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/data-audit');
      const data = await res.json();
      setAuditData(data);
    } catch (err) {
      console.error('Audit failed', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudit();
  }, []);

  if (loading) return <div className="p-8 text-white/50 animate-pulse font-mono text-[10px]">RUNNING SYSTEM INTEGRITY AUDIT...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan" /> Pipeline Integrity Audit
        </h2>
        <button 
          onClick={fetchAudit}
          className="p-2 hover:bg-white/5 rounded-xl transition-all"
        >
          <Search className="w-4 h-4 text-white/40" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {auditData?.audit && Object.entries(auditData.audit).map(([key, stats]: [string, any]) => (
          <div key={key} className="glass-card p-4 rounded-2xl border border-white/5 bg-black/40">
            <div className="text-[10px] font-black text-white/40 uppercase mb-3 border-b border-white/5 pb-2">{key}</div>
            <div className="space-y-2">
              {stats.map((s: any) => (
                <div key={s.mode} className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold ${s.mode === 'LIVE' ? 'text-emerald-400' : 'text-white/40'}`}>{s.mode}</span>
                  <span className="text-[10px] font-mono text-white font-black">{s.count}</span>
                </div>
              ))}
              {stats.length === 0 && <div className="text-[10px] text-white/20 italic">No records found</div>}
            </div>
          </div>
        ))}
      </div>

      {auditData?.duplicates?.length > 0 && (
        <div className="glass-card p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center gap-2 text-amber-500 mb-4">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-xs font-black uppercase tracking-widest">Duplicate Signals Detected</h3>
          </div>
          <div className="space-y-2">
            {auditData.duplicates.map((dup: any) => (
              <div key={dup.fingerprint} className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
                <div className="text-[10px] font-mono text-white/60 truncate max-w-md">FP: {dup.fingerprint}</div>
                <div className="px-2 py-1 bg-amber-500/20 text-amber-500 rounded text-[10px] font-black">{dup.count} OCCURRENCES</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 text-[9px] text-white/30 font-bold uppercase tracking-tighter">
        <CheckCircle className="w-3 h-3 text-emerald-500" /> System Status: {auditData?.status} | Verified: {auditData?.timestamp}
      </div>
    </div>
  );
};
