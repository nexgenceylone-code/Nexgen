import React, { useState, useEffect } from 'react';
import { 
  CreditCard, Clock, CheckCircle2, AlertCircle, Calendar, 
  Search, Filter, Download, ArrowRight, RefreshCw, Layers
} from 'lucide-react';
import { authFetch } from '../../lib/authFetch';

interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: string;
  amount: string;
  currency: string;
  startDate: string;
  endDate: string;
  transactionId: string;
}

export const SubscriptionManagement: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/subscriptions-list');
      if (res.ok) {
        const data = await res.json();
        setSubscriptions(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Subscription Matrix</h2>
          <p className="text-xs text-white/40 font-mono uppercase tracking-widest">Global Recurring Revenue Ledger</p>
        </div>
        <div className="flex gap-2">
           <button onClick={fetchSubscriptions} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-white/60 transition-all">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Download className="w-4 h-4" /> Export Ledger
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricBox title="Active Contracts" value={subscriptions.filter(s => s.status === 'ACTIVE').length.toString()} icon={CheckCircle2} color="emerald" />
        <MetricBox title="Pending Renewals" value="12" icon={Clock} color="amber" />
        <MetricBox title="Expiring (30d)" value="4" icon={AlertCircle} color="rose" />
      </div>

      <div className="glass-card rounded-3xl border border-white/5 bg-black/40 overflow-hidden">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
           <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan" /> Recent Enrollments
           </h3>
           <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
                <input type="text" placeholder="Transaction ID..." className="bg-black/40 border border-white/10 rounded-xl py-1.5 pl-9 pr-3 text-[10px] text-white outline-none focus:border-cyan/50 transition-all font-mono" />
              </div>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/2 border-b border-white/5">
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Subscription ID</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Customer Node</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Plan Config</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Yield</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest">Lifecycle</th>
                <th className="px-6 py-4 text-[9px] font-black text-white/30 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                 <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                       <RefreshCw className="w-6 h-6 text-cyan animate-spin mx-auto mb-2" />
                       <span className="text-[9px] font-mono text-white/20 uppercase">Retrieving Global Ledger...</span>
                    </td>
                 </tr>
              ) : subscriptions.length === 0 ? (
                <tr>
                   <td colSpan={6} className="px-6 py-12 text-center">
                      <span className="text-[9px] font-mono text-white/10 uppercase">No active subscriptions detected in sovereign registry</span>
                   </td>
                </tr>
              ) : (
                subscriptions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-white/3 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-mono text-cyan font-bold">#{sub.id.substring(0, 8).toUpperCase()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] text-white font-mono">{sub.userId.substring(0, 12)}...</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${sub.planId === 'BUSINESS' ? 'bg-amber-500' : 'bg-cyan'}`} />
                        <span className="text-[10px] font-black text-white uppercase tracking-tighter">{sub.planId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-black text-emerald-500 font-mono">${sub.amount} {sub.currency}</span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-3">
                          <div className="text-center">
                             <p className="text-[8px] text-white/30 uppercase font-bold tracking-tighter">Start</p>
                             <p className="text-[10px] text-white/60 font-mono">{sub.startDate ? (isNaN(new Date(sub.startDate).getTime()) ? 'N/A' : new Date(sub.startDate).toLocaleDateString()) : 'N/A'}</p>
                          </div>
                          <ArrowRight className="w-3 h-3 text-white/10" />
                          <div className="text-center">
                             <p className="text-[8px] text-white/30 uppercase font-bold tracking-tighter">Expiry</p>
                             <p className="text-[10px] text-white/60 font-mono">{sub.endDate ? (isNaN(new Date(sub.endDate).getTime()) ? 'LIFETIME' : new Date(sub.endDate).toLocaleDateString()) : 'LIFETIME'}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                        sub.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/20 text-rose-500 border border-rose-500/20'
                      }`}>
                        {sub.status}
                      </span>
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

const MetricBox: React.FC<{ title: string; value: string; icon: any; color: string }> = ({ title, value, icon: Icon, color }) => {
  const colors: any = {
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    rose: 'text-rose-500 bg-rose-500/10 border-rose-500/20'
  };
  
  return (
    <div className="glass-card rounded-3xl p-6 border border-white/5 bg-black/40 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${colors[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">{title}</h4>
        <p className="text-2xl font-black text-white font-mono">{value}</p>
      </div>
    </div>
  );
};
