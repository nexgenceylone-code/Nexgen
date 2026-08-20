import React, { useState, useEffect } from 'react';
import { TrendingUp, Search, RefreshCw, X, Plus, DollarSign, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CommissionsPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [commissions, setCommissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ deal_id: '', rate: '5', amount: '', agent_identifier: 'Ceylon Sourcing Core', status: 'PENDING' });

  const fetchCommissions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list', path: 'commissions', orderByField: 'created_at', orderDir: 'DESC' })
      });
      const data = await res.json();
      setCommissions(data.items || []);
    } catch (err) {
      console.error("Error loaded commissions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommissions();
  }, []);

  const handleCreateCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.deal_id || !form.amount) return;

    try {
      await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          path: 'commissions',
          data: {
            deal_id: form.deal_id,
            rate: Number(form.rate),
            amount: Number(form.amount),
            agent_identifier: form.agent_identifier,
            status: form.status,
            created_at: new Date().toISOString()
          }
        })
      });
      setShowForm(false);
      setForm({ deal_id: '', rate: '5', amount: '', agent_identifier: 'Ceylon Sourcing Core', status: 'PENDING' });
      fetchCommissions();
    } catch (err) {
      console.error("Save commission error:", err);
    }
  };

  const handleUpdateStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'PENDING' ? 'PAID' : 'PENDING';
    try {
      await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          path: 'commissions',
          id,
          data: { status: nextStatus }
        })
      });
      fetchCommissions();
    } catch (err) {
      console.error("Update commission status failed:", err);
    }
  };

  const filtered = commissions.filter(c => 
    c.dealId?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.agentIdentifier?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalEarned = commissions
    .filter(c => c.status === 'PAID')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const totalPending = commissions
    .filter(c => c.status === 'PENDING')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-between justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-rose-500" /> Commission Center & Broker Cuts
          </h2>
          <p className="text-xs text-white/40 font-bold uppercase tracking-wider font-mono">
            Audit platform levies, track escrow cuts and process global broker disbursements
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={fetchCommissions} 
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/70 hover:text-white"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-black font-black uppercase text-[10px] tracking-wider rounded-xl transition-all flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Log Commission
          </button>
          <button 
            onClick={onClose} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 text-[10px] font-mono font-black uppercase tracking-wider rounded-lg transition-all"
          >
            <X className="w-3.5 h-3.5" /> Close (×)
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase text-white/30 font-bold font-mono">Total Commission Earned</span>
            <span className="block text-2xl font-black text-emerald-400 font-mono mt-1">${totalEarned.toLocaleString()}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
        
        <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase text-white/30 font-bold font-mono">Pending Platform Accruals</span>
            <span className="block text-2xl font-black text-amber-500 font-mono mt-1">${totalPending.toLocaleString()}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-center justify-center text-amber-400">
            <RefreshCw className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase text-white/30 font-bold font-mono">Platform Margin Rate</span>
            <span className="block text-2xl font-black text-cyan font-mono mt-1">4.85% Average</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan/5 border border-cyan/10 flex items-center justify-center text-cyan">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search Input bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/2 border border-white/5 rounded-2xl p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/30 absolute left-3.5 top-3" />
          <input 
            type="text" 
            placeholder="Search Deal ID or Sourcing Agent..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/25 focus:border-rose-500/50 focus:outline-none"
          />
        </div>
        <div className="text-xs font-mono text-white/50">
          Showing <span className="text-rose-500 font-extrabold">{filtered.length} / {commissions.length}</span> Records
        </div>
      </div>

      {/* Direct List */}
      <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-[9px] uppercase tracking-widest text-white/40">
                <th className="py-3 font-bold pl-2">Record ID</th>
                <th className="py-3 font-bold">Deal Reference ID</th>
                <th className="py-3 font-bold">Commission Rate</th>
                <th className="py-3 font-bold">Earned USD Amount</th>
                <th className="py-3 font-bold">Sourcing Agent</th>
                <th className="py-3 font-bold">Payment Status</th>
                <th className="py-3 font-bold text-right pr-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="py-3 text-cyan font-bold pl-2 select-all">{item.id}</td>
                  <td className="py-3 text-white uppercase font-black select-all">{item.dealId}</td>
                  <td className="py-3 text-cyan font-bold">{item.rate}%</td>
                  <td className="py-3 text-emerald-400 font-extrabold">${Number(item.amount).toLocaleString()}</td>
                  <td className="py-3 text-white/60">{item.agentIdentifier || 'Ceylon Sourcing Core'}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                      'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 text-right pr-2">
                    <button 
                      onClick={() => item.id && handleUpdateStatus(item.id, item.status)}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-all text-[9px] font-black uppercase cursor-pointer"
                    >
                      Toggle Status
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-white/30 text-xs font-bold font-sans">
                    No active commission cuts logged. Click 'Log Commission' to record a trade broker cut.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Form Modal */}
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
                <Briefcase className="w-5 h-5 text-rose-500 animate-pulse" />
                <h3 className="text-white font-extrabold text-sm uppercase">Record platform transaction cut</h3>
              </div>

              <form onSubmit={handleCreateCommission} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Deal Reference ID</label>
                  <input 
                    type="text" 
                    value={form.deal_id}
                    onChange={e => setForm({ ...form, deal_id: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white" 
                    placeholder="e.g. deals_abc"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Broker Levy Rate (%)</label>
                    <input 
                      type="number" 
                      value={form.rate}
                      onChange={e => setForm({ ...form, rate: e.target.value })}
                      className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-cyan" 
                      placeholder="5"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Cut Value (USD Amount)</label>
                    <input 
                      type="number" 
                      value={form.amount}
                      onChange={e => setForm({ ...form, amount: e.target.value })}
                      className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-400" 
                      placeholder="e.g. 1500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Sourcing Agent Identifier</label>
                  <input 
                    type="text" 
                    value={form.agent_identifier}
                    onChange={e => setForm({ ...form, agent_identifier: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white" 
                    placeholder="Ceylon Sourcing Core"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Accrual Payout Status</label>
                  <select 
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-indigo-400"
                  >
                    <option value="PENDING">PENDING PLATFORM LEVY</option>
                    <option value="PAID">PAID OUT (Settled)</option>
                  </select>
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
                    className="px-5 py-2 bg-rose-500 hover:bg-rose-400 text-black rounded-xl uppercase transition-colors animate-pulse"
                  >
                    Insert Log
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
