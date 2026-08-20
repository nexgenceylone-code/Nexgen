import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  RefreshCw, Server, AlertCircle, CheckCircle, Clock, Download, Plus, Play
} from 'lucide-react';
import { authFetch } from '../../lib/authFetch';

interface Connector {
  id: string;
  name: string;
  type: string;
  status: string;
  url: string | null;
  lastScan: string | null;
  recordsImported: number;
  systemErrors: number;
}

export const AdminConnectorDashboard: React.FC = () => {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConnectors = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/connectors');
      if (res.ok) {
        const data = await res.json();
        setConnectors(data);
      } else {
        setError('Failed to fetch connectors');
      }
    } catch (err) {
      setError('Network error while fetching connectors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnectors();
  }, []);

  const triggerScan = async (id: string) => {
      try {
          await authFetch(`/api/admin/connectors/${id}/scan`, { method: 'POST' });
          fetchConnectors();
      } catch (err) {
          console.error("Failed to trigger scan", err);
      }
  };

  if (loading && connectors.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 text-cyan animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Live Data Connectors</h2>
          <p className="text-xs text-white/40 font-mono uppercase tracking-widest">Real-time marketplace ingestion status</p>
        </div>
        <button onClick={fetchConnectors} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-white/60 transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {connectors.map(connector => (
          <div key={connector.id} className="glass-card rounded-3xl p-6 border border-white/5 bg-black/40 flex items-center justify-between">
            <div className='flex items-center gap-4'>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${connector.status === 'CONNECTED' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                    <Server className={`w-6 h-6 ${connector.status === 'CONNECTED' ? 'text-emerald-500' : 'text-rose-500'}`} />
                </div>
                <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-tight">{connector.name}</h3>
                    <p className="text-[10px] text-white/40 uppercase font-bold">{connector.type} | {connector.url || 'Internal'}</p>
                </div>
            </div>
            <div className='flex items-center gap-6'>
                <div className='text-center'>
                     <p className="text-[10px] text-white/40 uppercase font-bold">Status</p>
                     <p className={`text-xs font-black ${connector.status === 'CONNECTED' ? 'text-emerald-500' : 'text-rose-500'}`}>{connector.status}</p>
                </div>
                <div className='text-center'>
                     <p className="text-[10px] text-white/40 uppercase font-bold">Imported</p>
                     <p className="text-xs font-black text-white">{connector.recordsImported}</p>
                </div>
                <button onClick={() => triggerScan(connector.id)} className="p-2 bg-cyan/10 border border-cyan/20 rounded-xl text-cyan hover:bg-cyan/20 transition-all">
                    <Play className="w-4 h-4" />
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
