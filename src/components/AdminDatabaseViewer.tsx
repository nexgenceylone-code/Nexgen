import { authFetch } from '../lib/authFetch';
import React, { useState, useEffect } from 'react';
import { 
  Database, 
  RefreshCw, 
  Users, 
  Layers, 
  Share2, 
  DollarSign, 
  TrendingUp, 
  UserCheck, 
  Search, 
  AlertTriangle, 
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';

export const AdminDatabaseViewer: React.FC = () => {
  const [data, setData] = useState<any>({
    active: false,
    counts: { buyers: 0, suppliers: 0, rfqs: 0, matches: 0, deals: 0, payments: 0, payouts: 0 },
    data: { buyers: [], suppliers: [], rfqs: [], matches: [], deals: [], payments: [], users: [], payouts: [] },
    realRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ success?: boolean; error?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'buyers' | 'suppliers' | 'rfqs' | 'matches' | 'deals' | 'payments' | 'users' | 'wallet' | 'payouts'>('buyers');
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchDBData = async () => {
    if (!data.active) setLoading(true);
    try {
      const res = await authFetch('/api/admin/db-viewer');
      if (!res.ok) {
         setErrorMsg(`Server returned ${res.status} ${res.statusText}. Please wait for it to restart.`);
         setLoading(false);
         return;
      }
      const json = await res.json();
      if (json && json.counts && json.data) {
        setData(json);
        setErrorMsg(null);
      } else if (json && json.error) {
        setErrorMsg(json.error);
      } else {
        setErrorMsg("දත්ත ගබඩාව සමඟ සම්බන්ධතාවය තාවකාලිකව බිඳ වැටී ඇත. (Database connection is temporarily lost)");
      }
    } catch (err: any) {
      console.error("Failed to load cPanel Database tables:", err);
      setErrorMsg(err.message || "Failed to load database. Please check connection.");
    } finally {
      setLoading(false);
    }
  };

  const triggerSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await authFetch('/api/admin/sync-now', { method: 'POST' });
      const json = await res.json();
      if (json && json.success) {
        setSyncResult({ success: true });
        await fetchDBData();
      } else {
        setSyncResult({ success: false, error: json.error || 'Sync failed.' });
      }
    } catch (err: any) {
      setSyncResult({ success: false, error: err.message || 'Connection lost.' });
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncResult(null), 3000);
    }
  };

  useEffect(() => {
    fetchDBData();
    const interval = setInterval(fetchDBData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleProcessPayout = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      const res = await authFetch('/api/admin/payouts/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payoutId: id })
      });
      fetchDBData();
    } catch (e) {}
  };

  const getFilteredRows = () => {
    const list = data.data[activeTab] || [];
    if (!searchQuery) return list;
    const s = searchQuery.toLowerCase();
    return list.filter((row: any) => {
      return Object.values(row).some(val => 
        val !== null && val !== undefined && String(val).toLowerCase().includes(s)
      );
    });
  };

  const filteredRows = getFilteredRows();

  const statCards = [
    { label: 'Total Buyers', value: data.counts.buyers, icon: <Users className="w-6 h-6 text-cyan" />, desc: 'Buyer acquisitions mapped' },
    { label: 'Total Suppliers', value: data.counts.suppliers, icon: <UserCheck className="w-6 h-6 text-emerald-400" />, desc: 'B2B partners configured' },
    { label: 'Total RFQs', value: data.counts.rfqs, icon: <Layers className="w-6 h-6 text-amber-500" />, desc: 'Live buyer trade demands' },
    { label: 'Total Matches', value: data.counts.matches, icon: <Share2 className="w-6 h-6 text-indigo-400" />, desc: 'AI broker pair success' },
    { label: 'Total Deals', value: data.counts.deals, icon: <TrendingUp className="w-6 h-6 text-rose-400" />, desc: 'Contracts & order pipelines' },
    { label: 'Total Payments', value: data.counts.payments, icon: <DollarSign className="w-6 h-6 text-teal-400" />, desc: 'B2B platform commission' },
    { label: 'Real Yield (LIVE)', value: `$${(data.realRevenue || 0).toLocaleString()}`, icon: <TrendingUp className="w-6 h-6 text-emerald-400" />, desc: 'Production Sovereign Revenue' },
    { label: 'Wallet Liquidity', value: `$${(data.data.wallet || []).reduce((acc: number, curr: any) => acc + (parseFloat(curr.balance) || 0), 0).toLocaleString()}`, icon: <Layers className="w-6 h-6 text-cyan" />, desc: 'Sovereign Node Secured Funds' },
  ];

  return (
    <div className="p-6 space-y-8 bg-black/20 min-h-screen">
      {/* Top Banner & Sync Control Panel */}
      <div className="bg-black border border-white/10 rounded-3xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-cyan rounded-full animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.5)]"></span>
            <span className="text-[11px] uppercase font-bold tracking-[0.2em] text-cyan">Dual Storage Node Grid</span>
          </div>
          <h2 className="text-white text-xl font-black uppercase tracking-tight">cPanel MySQL Real-Time</h2>
          <p className="text-sm text-white/50 font-medium">Auto-creates all target tables and replicates active Firestore documents.</p>
        </div>

        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={fetchDBData}
            disabled={loading}
            className="px-6 py-3 text-xs font-bold uppercase tracking-wider bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button 
            type="button"
            onClick={triggerSync}
            disabled={syncing}
            className="px-6 py-3 text-xs font-bold uppercase tracking-wider bg-cyan/10 hover:bg-cyan/20 border border-cyan/30 text-cyan rounded-2xl flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Database className="w-4 h-4" />
            {syncing ? 'Syncing...' : 'Sync Firestore'}
          </button>
        </div>
      </div>

      {/* Sync Status Notifications */}
      {syncResult && (
        <div className={`p-6 rounded-2xl border flex items-center gap-4 text-xs font-bold uppercase transition-all duration-300 ${
          syncResult.success 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
        }`}>
          {syncResult.success ? (
            <>
              <CheckCircle className="w-6 h-6 animate-bounce" />
              සාර්ථකයි! Firestore දත්ත සියල්ල MySQL දත්ත ගබඩාව වෙත සමමුහුර්ත කර අවසන්.
            </>
          ) : (
            <>
              <AlertTriangle className="w-6 h-6" />
              සමමුහුර්ත කිරීම අසාර්ථක විය: {syncResult.error}
            </>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-6 rounded-2xl border bg-amber-500/10 border-amber-500/30 text-amber-400 flex flex-col gap-2">
          <div className="flex items-center gap-3 text-xs font-bold uppercase">
            <AlertTriangle className="w-6 h-6 shrink-0" />
            <span>ඩේටාබේස් සම්බන්ධතා ගැටලුවක් පවතී (Database Connection Warning)</span>
          </div>
          <p className="text-xs text-white/70 font-medium pl-9 leading-relaxed">
            {errorMsg}
          </p>
        </div>
      )}

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-6">
        {statCards.map((card, i) => (
          <div key={i} className="bg-black border border-white/5 rounded-3xl p-6 flex flex-col justify-between hover:border-white/15 transition-all shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] text-white/50 uppercase font-bold tracking-wider leading-none">{card.label}</span>
              <div className="p-2.5 bg-white/5 rounded-xl border border-white/5">
                {card.icon}
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-mono font-black text-white leading-none">{card.value}</h3>
              <p className="text-[10px] text-white/40 truncate font-medium">{card.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tables Content Wrapper */}
      <div className="bg-black/40 border border-white/10 rounded-2xl flex flex-col overflow-hidden">
        {/* Table Selector / Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border-b border-white/10 bg-black/20">
          {/* Table tabs */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'buyers', label: 'Buyers' },
              { id: 'suppliers', label: 'Suppliers' },
              { id: 'rfqs', label: 'RFQs' },
              { id: 'matches', label: 'Matches' },
              { id: 'deals', label: 'Deals' },
              { id: 'payments', label: 'Payments' },
              { id: 'payouts', label: 'Payouts (LIVE)' },
              { id: 'wallet', label: 'Wallet Node' },
              { id: 'users', label: 'Users' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setSearchQuery('');
                }}
                className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-lg border transition-all cursor-pointer ${
                  activeTab === tab.id 
                    ? 'bg-white/10 border-white/25 text-white' 
                    : 'bg-white/0 border-transparent hover:border-white/10 text-white/50 hover:text-white'
                }`}
              >
                {tab.label} ({data.data[tab.id]?.length || 0})
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 border border-white/10 focus:border-white/20 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-white/30 font-medium outline-none transition-all"
            />
          </div>
        </div>

        {/* Dynamic Table Body */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-white/40">
              <RefreshCw className="w-8 h-8 animate-spin text-cyan" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan font-bold">Connecting Warehouses...</span>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-white/30">
              <AlertTriangle className="w-8 h-8 text-white/20" />
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-wider">No MySQL records found</p>
                <p className="text-[10px] text-white/40 mt-1">Try triggering a "Sync" or adding transactions in the live system tabs.</p>
              </div>
            </div>
          ) : (
            <table className="w-full text-[11px] text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/5 uppercase tracking-widest font-bold text-white/50 text-[9px] font-mono">
                  {Object.keys(filteredRows[0]).map((key, i) => (
                    <th key={i} className="px-4 py-3">{key.replace('_', ' ')}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredRows.map((row: any, i: number) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors font-medium">
                    {Object.entries(row).map(([key, val]: [string, any], j: number) => {
                      let displayVal = String(val ?? '-');
                      let isJsonOrArray = typeof val === 'object' && val !== null;
                      if (isJsonOrArray) {
                        displayVal = JSON.stringify(val);
                      }

                      if (key === 'status' && activeTab === 'payouts') {
                        const status = displayVal;
                        return (
                          <td key={j} className="px-4 py-2.5">
                            <div className="flex items-center gap-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${
                                status === 'COMPLETED' 
                                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                  : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                              }`}>
                                {status}
                              </span>
                              {status === 'PENDING_LIQUIDITY' && (
                                <button 
                                  onClick={() => handleProcessPayout(row.id)}
                                  className="px-2 py-0.5 bg-emerald-500 text-black rounded text-[8px] font-black uppercase hover:scale-105 transition-transform"
                                >
                                  Mark Paid
                                </button>
                              )}
                            </div>
                          </td>
                        );
                      }

                      // Visual chips for specific columns
                      if (key === 'sync_status' || key === 'status') {
                        const isSuccess = ['PAID', 'COMPLETED', 'LIVE_PRODUCTION', 'CLOSED_SUCCESS', 'MATCHED'].includes(displayVal);
                        return (
                          <td key={j} className="px-4 py-2.5">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${
                              isSuccess 
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                            }`}>
                              {displayVal}
                            </span>
                          </td>
                        );
                      }

                      if (key === 'email' || key === 'contact_email') {
                        return (
                          <td key={j} className="px-4 py-2.5 font-mono text-cyan/80">
                            {displayVal}
                          </td>
                        );
                      }

                      if (key === 'confidence_score') {
                        return (
                          <td key={j} className="px-4 py-2.5 font-mono text-white">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 max-w-[60px] h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full bg-cyan" style={{ width: `${displayVal}%` }}></div>
                              </div>
                              <span>{displayVal}%</span>
                            </div>
                          </td>
                        );
                      }

                      if (key === 'deal_value' || key === 'amount' || key === 'commission' || key === 'commission_earned') {
                        return (
                          <td key={j} className="px-4 py-2.5 font-mono font-bold text-white">
                            ${parseFloat(displayVal || '0').toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                        );
                      }

                      return (
                        <td key={j} className="px-4 py-2.5 text-white/70 max-w-[200px] truncate" title={displayVal}>
                          {displayVal}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
