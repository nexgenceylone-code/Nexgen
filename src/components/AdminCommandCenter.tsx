import React from 'react';
import { ShieldCheck, TrendingUp, Search, Target, BrainCircuit, Users, Activity, Zap, Globe, Terminal, CreditCard, Mail } from 'lucide-react';
import { AdminServiceStatus } from './AdminServiceStatus';
import { DealPipelineComponent } from './DealPipelineComponent';
import { ProfitChart } from './ProfitChart';
import { ActiveNegotiationsDashboard } from './ActiveNegotiationsDashboard';
import { AdminDataAudit } from './AdminDataAudit';

export const AdminCommandCenter: React.FC<any> = ({
  agents, rfqs, walletBalance, pipelineState, connectivity, suppliers, systemLogs,
  metrics, hourlyRevenue, hourlyDeals, handleRunDiscovery, isDiscovering, handleRunOrchestrator, isOrchestrating
}) => {
  const [dataFilter, setDataFilter] = React.useState<'ALL' | 'LIVE' | 'TEST' | 'DEMO'>('ALL');

  const filteredRfqs = rfqs.filter((r: any) => dataFilter === 'ALL' || r.dataMode === dataFilter);
  const liveRevenue = rfqs.filter((r: any) => r.dataMode === 'LIVE' && r.status === 'CLOSED')
    .reduce((acc: number, curr: any) => acc + parseFloat(curr.dealValue || '0'), 0);

  return (
    <div className="space-y-8 p-6 bg-[#040406] min-h-screen text-[#9ca3af]">
      
      {/* GLOBAL CONTROLS & FILTERS */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-card p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-4">
          <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Intelligence Mode</div>
          <div className="flex bg-black/40 p-1 rounded-xl border border-white/10">
            {['ALL', 'LIVE', 'TEST', 'DEMO'].map((mode) => (
              <button
                key={mode}
                onClick={() => setDataFilter(mode as any)}
                className={`px-4 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                  dataFilter === mode 
                    ? 'bg-cyan text-black shadow-lg shadow-cyan/20' 
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleRunDiscovery} 
            disabled={isDiscovering} 
            className="flex items-center gap-2 px-5 py-2 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-500/20 transition-all disabled:opacity-50"
          >
            <Search className={`w-3.5 h-3.5 ${isDiscovering ? 'animate-pulse' : ''}`} />
            {isDiscovering ? 'Scanning Global Markets...' : 'Run Live Discovery'}
          </button>
          <button 
            onClick={handleRunOrchestrator} 
            disabled={isOrchestrating}
            className="flex items-center gap-2 px-5 py-2 bg-cyan/10 text-cyan border border-cyan/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan/20 transition-all disabled:opacity-50"
          >
            <Zap className={`w-3.5 h-3.5 ${isOrchestrating ? 'animate-spin' : ''}`} />
            {isOrchestrating ? 'Processing Pipeline...' : 'Activate Orchestrator'}
          </button>
        </div>
      </div>

      {/* SECTION 1: GLOBAL SYSTEM STATUS */}
      <section>
        <h2 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan" /> Global System Status
        </h2>
        <AdminServiceStatus onClose={() => {}} />
      </section>

      {/* SECTION 2: REVENUE COMMAND CENTER */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4 border border-green-500/20 bg-black/60 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
              <TrendingUp className="w-12 h-12 text-green-500" />
            </div>
            <div className="text-[10px] font-black text-white/50 uppercase tracking-tighter">Production Revenue (LIVE)</div>
            <div className="text-2xl font-black text-white font-mono mt-1">$ {liveRevenue.toLocaleString()}</div>
            <div className="text-[9px] text-green-500/60 font-bold mt-1">Verified Real-World Settlement</div>
        </div>
        
        <div className="glass-card rounded-2xl p-4 border border-cyan/20 bg-black/60">
            <div className="text-[10px] font-black text-white/50 uppercase tracking-tighter">Hourly Projection</div>
            <div className="text-2xl font-black text-white font-mono mt-1">$ {hourlyRevenue.toFixed(2)}</div>
            <div className="text-[9px] text-cyan/60 font-bold mt-1">Target: $100/hr</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-amber-500/20 bg-black/60">
            <div className="text-[10px] font-black text-white/50 uppercase tracking-tighter">Pending Approval</div>
            <div className="text-2xl font-black text-white font-mono mt-1">
              {rfqs.filter((r: any) => r.status === 'UNDER_REVIEW').length}
            </div>
            <div className="text-[9px] text-amber-500/60 font-bold mt-1">Opportunities awaiting verification</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-purple-500/20 bg-black/60">
            <div className="text-[10px] font-black text-white/50 uppercase tracking-tighter">AI Discovery Rate</div>
            <div className="text-2xl font-black text-white font-mono mt-1">
              {hourlyDeals.length}
            </div>
            <div className="text-[9px] text-purple-500/60 font-bold mt-1">Opportunities identified / last hour</div>
        </div>
      </section>

      {/* SECTION 4: TRADE PIPELINE */}
      <section className="glass-card rounded-2xl p-6 border border-white/5 bg-black/40">
         <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan" /> Intelligence Pipeline: {dataFilter === 'ALL' ? 'Global Feed' : `${dataFilter} Stream`}
            </h2>
            <div className="text-[10px] font-bold text-white/20">
              Showing {filteredRfqs.length} records
            </div>
         </div>
        <DealPipelineComponent rfqSource={filteredRfqs} />
      </section>

      {/* SECTION 5: ACTIVE NEGOTIATIONS */}
      <section>
        <ActiveNegotiationsDashboard dataMode={dataFilter === 'ALL' ? undefined : dataFilter} />
      </section>

      {/* SECTION 6: AI COMMAND CENTER */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 border border-purple-500/20 bg-black/60">
            <h2 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-purple-500" /> Intelligence Layer Status
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/40 uppercase">Global Market Scanner</span>
                <span className="text-[10px] font-black text-green-500">OPERATIONAL</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/40 uppercase">Buyer Intent Classifier</span>
                <span className="text-[10px] font-black text-green-500">LIVE</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/40 uppercase">Revenue Scoring Node</span>
                <span className="text-[10px] font-black text-cyan">SCALING</span>
              </div>
            </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-white/5 bg-black/60">
            <h2 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-white/40" /> Real Data Log Stream
            </h2>
            <div className="h-24 overflow-y-auto font-mono text-[9px] text-white/30 space-y-1">
              {systemLogs.slice(0, 10).map((log: any) => (
                <div key={log.id} className="border-l border-white/10 pl-2">
                  <span className="text-white/20">[{new Date(log.createdAt).toLocaleTimeString()}]</span> {log.message}
                </div>
              ))}
            </div>
        </div>
      </section>
      
      {/* SECTION 3: DATA INTEGRITY AUDIT */}
      <section className="mt-8 border-t border-white/5 pt-8">
        <AdminDataAudit />
      </section>
    </div>
  );
};
