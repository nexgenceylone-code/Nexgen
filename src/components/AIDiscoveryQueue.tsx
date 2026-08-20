import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, CheckCircle, XCircle, Clock, Globe, Zap, 
  RefreshCw, Filter, ShieldCheck, AlertCircle, TrendingUp,
  ExternalLink, Building2, Package, MapPin, AlertTriangle
} from 'lucide-react';
import { authFetch } from '../lib/authFetch';

interface DiscoveryItem {
  id: string;
  type: 'BUYER_OPPORTUNITY' | 'SUPPLIER_CANDIDATE' | 'MICRO_DEAL_OPPORTUNITY';
  entityData: {
    companyName: string;
    product?: string;
    country?: string;
    website?: string;
    category?: string;
    capability?: string;
    dealValue?: number;
    analysis?: string;
    source?: string;
    email?: string;
    quantity?: string;
    targetPrice?: number;
    priority?: 'HIGH' | 'MEDIUM' | 'LOW';
    scores?: {
      intent: number;
      demand: number;
      availability: number;
      risk: number;
      potential: number;
    };
  };
  source: string;
  confidenceScore: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  discoveryNotes: string;
  createdAt: string;
  dataMode: 'LIVE' | 'TEST' | 'DEMO';
  isPotentialDuplicate?: boolean;
  duplicateId?: string;
}

export const AIDiscoveryQueue: React.FC = () => {
  const [items, setItems] = useState<DiscoveryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [assignMap, setAssignMap] = useState<Record<string, string>>({});
  const [modeMap, setModeMap] = useState<Record<string, 'LIVE' | 'TEST' | 'DEMO'>>({});
  const [error, setError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'LIVE' | 'TEST'>('ALL');

  const fetchQueue = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/discovery-queue');
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      } else {
        setError('Failed to load discovery queue');
      }
    } catch (err) {
      setError('Network error loading queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const filteredItems = items.filter(item => filterMode === 'ALL' || item.dataMode === filterMode);

  const handleApprove = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await authFetch(`/api/admin/discovery/${id}/approve`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          dataMode: modeMap[id] || items.find(i => i.id === id)?.dataMode || 'LIVE',
          assignedUserId: assignMap[id]
        })
      });
      const data = await res.json();
      if (res.ok) {
        setItems(prev => prev.filter(item => item.id !== id));
      } else {
        alert(data.error || 'Approval failed');
      }
    } catch (err) {
      alert('Network error during approval');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await authFetch(`/api/admin/discovery/${id}/reject`, { method: 'POST' });
      if (res.ok) {
        setItems(prev => prev.filter(item => item.id !== id));
      }
    } catch (err) {
      alert('Network error during rejection');
    } finally {
      setProcessingId(null);
    }
  };

  const handleScan = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/discovery/scan', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        alert(`Scan complete! Found ${data.count} new potential signals.`);
        fetchQueue();
      } else {
        alert(data.error || 'Scan failed');
      }
    } catch (err) {
      alert('Network error during scan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan animate-pulse" />
            NEXGEN AI Discovery Queue 2.0
          </h2>
          <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1">
            Real Data Only • Admin Verification Protocol • Revenue Hunter
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 mr-4">
            {['ALL', 'LIVE', 'TEST'].map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode as any)}
                className={`px-3 py-1 text-[9px] font-black rounded-lg transition-all ${
                  filterMode === mode ? 'bg-cyan text-black' : 'text-white/40 hover:text-white/60'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <button 
            onClick={handleScan}
            disabled={loading}
            className="px-4 py-2 bg-cyan text-black hover:bg-cyan/80 rounded-xl transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.3)]"
          >
            <Search className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />
            <span className="text-[10px] font-black uppercase">Trigger Live Scan</span>
          </button>
          <button 
            onClick={fetchQueue}
            disabled={loading}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white/50 hover:text-white transition-all flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-[10px] font-bold uppercase">Sync Queue</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 text-xs font-bold uppercase tracking-wider">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {loading && items.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-3xl space-y-4">
            <div className="w-8 h-8 border-2 border-cyan/20 border-t-cyan rounded-full animate-spin" />
            <span className="text-[10px] font-black uppercase text-white/20 tracking-widest">Scanning Discovery Matrix...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-3xl text-center space-y-4">
            <ShieldCheck className="w-12 h-12 text-white/10" />
            <div>
              <p className="text-xs font-black text-white/30 uppercase tracking-widest">No Pending {filterMode !== 'ALL' ? filterMode : ''} Discoveries</p>
              <p className="text-[10px] text-white/10 font-bold uppercase mt-1">The system is operating on 100% verified production data.</p>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`glass-card rounded-3xl border ${item.dataMode === 'LIVE' ? 'border-green-500/20' : 'border-white/5'} bg-black/40 hover:border-cyan/30 transition-all p-6 group relative overflow-hidden`}
              >
                {item.dataMode === 'LIVE' && (
                  <div className="absolute top-0 left-0 px-3 py-1 bg-green-500 text-black text-[8px] font-black uppercase tracking-widest rounded-br-xl z-20">
                    Production Real Data
                  </div>
                )}

                <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                  {item.type.includes('BUYER') || item.type.includes('MICRO') ? <TrendingUp className="w-24 h-24 text-cyan" /> : <Building2 className="w-24 h-24 text-emerald-500" />}
                </div>

                <div className="flex flex-col lg:flex-row gap-6 relative z-10">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded ${
                        item.type.includes('BUYER') || item.type.includes('MICRO') ? 'bg-cyan/20 text-cyan' : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {item.type.replace('_', ' ')}
                      </span>
                      {item.entityData.priority && (
                        <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded ${
                          item.entityData.priority === 'HIGH' ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'
                        }`}>
                          Priority: {item.entityData.priority}
                        </span>
                      )}
                      <span className="text-[10px] text-white/30 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(item.createdAt).toLocaleString()}
                      </span>
                      <div className="flex items-center gap-1 ml-auto">
                        <div className={`w-1.5 h-1.5 rounded-full ${item.confidenceScore > 80 ? 'bg-green-500' : 'bg-cyan'} animate-pulse`} />
                        <span className={`text-[9px] font-black uppercase ${item.confidenceScore > 80 ? 'text-green-500' : 'text-cyan'}`}>{item.confidenceScore}% Confidence</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-black text-white uppercase tracking-tight">{item.entityData.companyName}</h3>
                        {item.isPotentialDuplicate && (
                          <div className="flex items-center gap-1 bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/30 text-[9px] font-black animate-pulse">
                            <AlertTriangle className="w-3 h-3" />
                            <span>SUSPECTED DUPLICATE</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs">
                        {item.entityData.product && (
                          <div className="flex items-center gap-1.5 text-white/60">
                            <Package className="w-3.5 h-3.5 text-cyan" />
                            <span className="font-bold uppercase tracking-wider">{item.entityData.product} ({item.entityData.quantity || 'N/A'})</span>
                          </div>
                        )}
                        {item.entityData.country && (
                          <div className="flex items-center gap-1.5 text-white/60">
                            <MapPin className="w-3.5 h-3.5 text-cyan" />
                            <span className="font-bold uppercase tracking-wider">{item.entityData.country}</span>
                          </div>
                        )}
                        {item.entityData.dealValue && (
                          <div className="flex items-center gap-1.5 text-emerald-400">
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span className="font-mono font-black">${item.entityData.dealValue.toLocaleString()} Potential</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {item.entityData.scores && (
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                        {Object.entries(item.entityData.scores).map(([key, val]) => (
                          <div key={key} className="bg-white/5 p-2 rounded-xl border border-white/5">
                            <div className="text-[8px] text-white/40 uppercase font-black">{key}</div>
                            <div className="text-[10px] font-mono font-bold text-white/70">{val}%</div>
                            <div className="w-full bg-white/5 h-1 rounded-full mt-1 overflow-hidden">
                              <div className="bg-cyan h-full" style={{ width: `${val}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-4 bg-white/3 rounded-2xl border border-white/5 space-y-2">
                      <h4 className="text-[9px] font-black text-white/40 uppercase tracking-widest">Revenue Intelligence Analysis</h4>
                      <p className="text-[11px] text-white/70 leading-relaxed font-medium italic">
                        "{item.discoveryNotes || item.entityData.analysis || 'No additional discovery analysis provided.'}"
                      </p>
                    </div>
                  </div>

                  <div className="lg:w-64 flex flex-col justify-center gap-3">
                    <div className="space-y-2 mb-2">
                      <div className="flex flex-col gap-1">
                        <label className="text-[8px] font-black text-white/30 uppercase ml-1">Execution Mode</label>
                        <select 
                          value={modeMap[item.id] || item.dataMode || 'LIVE'}
                          onChange={(e) => setModeMap(prev => ({ ...prev, [item.id]: e.target.value as any }))}
                          className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-[10px] text-white focus:outline-none focus:border-cyan/50"
                        >
                          <option value="LIVE">LIVE REVENUE</option>
                          <option value="TEST">TEST RUN</option>
                          <option value="DEMO">DEMO ONLY</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[8px] font-black text-white/30 uppercase ml-1">Assign Operator (UID)</label>
                        <input 
                          type="text" 
                          placeholder="Admin Default"
                          value={assignMap[item.id] || ''}
                          onChange={(e) => setAssignMap(prev => ({ ...prev, [item.id]: e.target.value }))}
                          className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-[10px] text-white focus:outline-none focus:border-cyan/50"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleApprove(item.id)}
                      disabled={!!processingId}
                      className="w-full py-4 bg-cyan text-black font-black uppercase text-xs tracking-widest rounded-2xl shadow-[0_0_20px_rgba(0,229,255,0.2)] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {processingId === item.id ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      Verify & Activate Deal
                    </button>
                    <button
                      onClick={() => handleReject(item.id)}
                      disabled={!!processingId}
                      className="w-full py-4 bg-white/5 hover:bg-rose-500/20 text-white/40 hover:text-rose-500 font-black uppercase text-xs tracking-widest rounded-2xl border border-white/10 hover:border-rose-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Discard Signal
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
