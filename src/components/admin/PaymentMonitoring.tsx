import React, { useState, useEffect } from 'react';
import { 
  CreditCard, CheckCircle2, XCircle, AlertCircle, 
  ArrowUpRight, ArrowDownRight, RefreshCw, Search,
  Filter, Download, Landmark, Zap
} from 'lucide-react';
import { authFetch } from '../../lib/authFetch';

interface Payment {
  id: string;
  amount: string;
  currency: string;
  status: string;
  gateway: string;
  transactionId: string;
  description: string;
  buyerName: string;
  createdAt: string;
}

export const PaymentMonitoring: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/payments-list');
      if (res.ok) {
        const data = await res.json();
        setPayments(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const totalVolume = payments.reduce((acc, curr) => acc + (curr.status === 'COMPLETED' ? parseFloat(curr.amount) : 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Payment Monitoring</h2>
          <p className="text-xs text-white/40 font-mono uppercase tracking-widest">Transaction Gateway Real-time Inspector</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchPayments} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-white/60 transition-all">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Download className="w-4 h-4" /> Export Ledger
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MiniStat label="Processed Volume" value={`$${totalVolume.toLocaleString()}`} color="cyan" />
        <MiniStat label="Successful" value={payments.filter(p => p.status === 'COMPLETED').length.toString()} color="emerald" />
        <MiniStat label="Failures" value={payments.filter(p => p.status === 'FAILED').length.toString()} color="rose" />
        <MiniStat label="Refunded" value="0" color="amber" />
      </div>

      {/* Transactions Table */}
      <div className="glass-card rounded-3xl border border-white/5 bg-black/40 overflow-hidden">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
           <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Landmark className="w-4 h-4 text-cyan" /> Settlement Stream
           </h3>
           <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
                <input type="text" placeholder="Search references..." className="bg-black/40 border border-white/10 rounded-xl py-1.5 pl-9 pr-3 text-[10px] text-white outline-none focus:border-cyan/50 transition-all font-mono" />
              </div>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/2 border-b border-white/5">
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Transaction</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Payer Node</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Gateway</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Amount</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Execution Date</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                   <td colSpan={6} className="px-6 py-12 text-center">
                      <RefreshCw className="w-6 h-6 text-cyan animate-spin mx-auto mb-2" />
                      <span className="text-[9px] font-mono text-white/20 uppercase">Retrieving Financial Streams...</span>
                   </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                   <td colSpan={6} className="px-6 py-12 text-center">
                      <span className="text-[9px] font-mono text-white/10 uppercase">No financial movements detected</span>
                   </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/3 transition-colors group">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-[10px] font-black text-white uppercase tracking-tighter line-clamp-1">{p.description || 'Global B2B Settlement'}</p>
                        <p className="text-[8px] font-mono text-white/30">ID: {p.transactionId || p.id.substring(0, 8)}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="text-[10px] text-white font-mono">{p.buyerName || 'Internal Transfer'}</span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-2">
                          <Zap className="w-3 h-3 text-amber-500" />
                          <span className="text-[10px] font-black text-white/60 uppercase">{p.gateway || 'MANUAL'}</span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="text-xs font-black text-white font-mono">${parseFloat(p.amount).toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4">
                       <span className="text-[10px] text-white/40 font-mono">{p.createdAt ? (isNaN(new Date(p.createdAt).getTime()) ? 'N/A' : new Date(p.createdAt).toLocaleString()) : 'N/A'}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${
                         p.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                         p.status === 'FAILED' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-white/5 text-white/40 border-white/10'
                       }`}>
                          {p.status === 'COMPLETED' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span className="text-[8px] font-black uppercase tracking-widest">{p.status}</span>
                       </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const MiniStat: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => {
  const colors: any = {
    cyan: 'text-cyan border-cyan/20',
    emerald: 'text-emerald-500 border-emerald-500/20',
    rose: 'text-rose-500 border-rose-500/20',
    amber: 'text-amber-500 border-amber-500/20'
  };
  
  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
       <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">{label}</p>
       <p className={`text-xl font-black font-mono ${colors[color]}`}>{value}</p>
    </div>
  );
};
