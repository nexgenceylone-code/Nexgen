import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Users, 
  MapPin, 
  FileSpreadsheet, 
  ShieldCheck,
  TrendingUp,
  Globe,
  Briefcase,
  DollarSign
} from 'lucide-react';
import { CorporateRegistry } from './CorporateRegistry';
import { B2BPartnerRegistration } from './B2BPartnerRegistration';
import { LegalHub } from './LegalHub';
import { RevenuePipelineMonitor } from './RevenuePipelineMonitor';
import { RevenueForecastDashboard } from './RevenueForecastDashboard';
import { db, collection, getDocs } from '../lib/firebase';
import { authFetch, safeParseJson } from '../lib/authFetch';

export const AdminBusinessEcosystem: React.FC = () => {
  const [partnerCount, setPartnerCount] = useState(0);
  const [corpCount, setCorpCount] = useState(0);
  const [docsCount, setDocsCount] = useState(0);
  const [revenueStats, setRevenueStats] = useState({
    todayPotential: 0,
    activeSubscriptions: 0,
    pendingCommissions: 0,
    completedDeals: 0,
    documentRevenue: 0,
    pipeline: {
      discovery: 0,
      qualification: 0,
      matching: 0,
      outreach: 0,
      negotiation: 0,
      deal: 0,
      payment: 0,
      commission: 0
    },
    marketplace: {
      totalSuppliers: 0,
      verifiedSuppliers: 0,
      totalBuyers: 0,
      growthRate: 0
    },
    monitoring: {
      stuckCount: 0,
      failedWorkflows: 0,
      healthScore: 100
    },
    commissionSummary: {
      totalEarned: 0,
      pendingLiquidity: 0,
      pipelineValue: 0,
      probWeightedRevenue: 0
    }
  });
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [dailyReport, setDailyReport] = useState<any>(null);
  const [adviceData, setAdviceData] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);

  const fetchStats = async () => {
    try {
      const partnersSnap = await getDocs(collection(db, 'b2b_partners'));
      setPartnerCount(partnersSnap.docs.length);

      const corpsSnap = await getDocs(collection(db, 'corporate_entities'));
      setCorpCount(corpsSnap.docs.length);

      const docsSnap = await getDocs(collection(db, 'legal_orders'));
      setDocsCount(docsSnap.docs.length);
      
      // Revenue Stats
      try {
        const res = await authFetch('/api/trade/analytics/aggregates');
        const data = await safeParseJson(res);
        if (data) {
          setRevenueStats({
            todayPotential: data.dailyRevenue || 0,
            activeSubscriptions: 0,
            pendingCommissions: data.commissionSummary?.pendingLiquidity || 0,
            completedDeals: data.pipeline?.deal || 0,
            documentRevenue: 0,
            pipeline: data.pipeline || {
              discovery: 0, qualification: 0, matching: 0, outreach: 0, negotiation: 0, deal: 0, payment: 0, commission: 0
            },
            monitoring: data.monitoring || {
              stuckCount: 0, failedWorkflows: 0, healthScore: 100
            },
            marketplace: data.marketplace || {
              totalSuppliers: 0, verifiedSuppliers: 0, totalBuyers: 0, growthRate: 0
            },
            commissionSummary: data.commissionSummary || {
              totalEarned: 0, pendingLiquidity: 0, pipelineValue: 0, probWeightedRevenue: 0
            }
          });
        }
        
        const oppsRes = await authFetch('/api/admin/revenue/today');
        const oppsData = await safeParseJson(oppsRes);
        if (oppsData) {
          setOpportunities(oppsData || []);
        }

        const reportRes = await authFetch('/api/admin/revenue/report');
        const reportData = await safeParseJson(reportRes);
        if (reportData) {
          setDailyReport(reportData);
        }
      } catch (e) {
        console.warn("Revenue stats fetch failed", e);
      }
    } catch (err) {
      console.error("Stats error", err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const runTradeHunter = async () => {
    setIsRunning(true);
    try {
      const res = await authFetch('/api/admin/revenue/run-hunter', { method: 'POST' });
      if (res.ok) {
        alert("NEXGEN Auto Trade Hunter activated. New leads will appear shortly.");
        setTimeout(fetchStats, 5000); 
      }
    } catch (e) { alert("Failed to activate Trade Hunter."); }
    finally { setIsRunning(false); }
  };

  const fetchAdvice = async (id: string) => {
    try {
      const res = await authFetch('/api/admin/revenue/ai-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opportunityId: id })
      });
      if (res.ok) {
        const data = await res.json();
        setAdviceData(data);
      }
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Ecosystem Pulse Header */}
      <div className="bg-[#111114] border border-white/5 rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan/5 blur-3xl -mr-32 -mt-32" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
               <div className="p-3 bg-cyan/10 border border-cyan/20 rounded-2xl text-cyan">
                  <Globe className="w-6 h-6" />
               </div>
               <div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">Business Ecosystem Control</h2>
                  <span className="text-[10px] text-cyan uppercase font-mono font-bold tracking-widest block">NexGen Global Nexus Management</span>
               </div>
            </div>
            <p className="text-sm text-white/50 max-w-2xl leading-relaxed">
              පද්ධතියේ ලියාපදිංචි සියලුම ව්‍යාපාරික ආයතන, සැපයුම්කරුවන් සහ නීතිමය ලේඛන මෙහෙයුම් මෙහිදී පාලනය කළ හැක. 
              පරිශීලක පැතිකඩ තුල තිබූ මෙම විශේෂාංග දැන් මධ්‍යගත පරිපාලන පද්ධතියට එක්කර ඇත.
            </p>
          </div>
          <div className="flex shrink-0">
            <button 
               onClick={runTradeHunter}
               disabled={isRunning}
               className={`px-8 py-3 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-3 transition-all ${isRunning ? 'bg-white/10 text-white/40 cursor-wait' : 'bg-emerald-500 text-black hover:bg-emerald-400 active:scale-95 shadow-xl shadow-emerald-500/20'}`}
             >
               {isRunning ? 'Hunting Trade Signals...' : 'Activate Trade Hunter'}
             </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Daily Revenue Intelligence Report */}
        {dailyReport && (
          <div className="xl:col-span-12">
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-3xl p-6">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" /> NEXGEN Daily Revenue Intelligence Report
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-500/60 uppercase">{dailyReport.date}</span>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20">
                     <div className="text-[10px] uppercase text-emerald-400/60 font-bold mb-1">New Discoveries</div>
                     <div className="text-xl font-black text-white">{dailyReport.newDiscoveries}</div>
                  </div>
                  <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20">
                     <div className="text-[10px] uppercase text-emerald-400/60 font-bold mb-1">Potential Commission</div>
                     <div className="text-xl font-black text-white">${dailyReport.totalPotentialCommission.toLocaleString()}</div>
                  </div>
                  <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20">
                     <div className="text-[10px] uppercase text-emerald-400/60 font-bold mb-1">Active Negotiations</div>
                     <div className="text-xl font-black text-white">{dailyReport.activeNegotiations}</div>
                  </div>
               </div>
               <div className="space-y-2">
                  <div className="text-[10px] uppercase text-emerald-400/60 font-bold mb-2">Recommended Actions:</div>
                  {dailyReport.recommendedActions.map((action: string, i: number) => (
                    <div key={i} className="text-xs text-emerald-100 flex items-center gap-2">
                       <ShieldCheck className="w-3 h-3 text-emerald-500" /> {action}
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}

        <div className="xl:col-span-12">
          <RevenueForecastDashboard 
            forecast={revenueStats.commissionSummary} 
            marketplace={revenueStats.marketplace} 
          />
        </div>

        <div className="xl:col-span-12">
          <RevenuePipelineMonitor 
            pipeline={revenueStats.pipeline} 
            monitoring={revenueStats.monitoring} 
          />
        </div>

        {/* Revenue Intelligence Dashboard */}
        <div className="xl:col-span-12">
          <div className="bg-dark-card rounded-3xl p-6 border border-white/5 mb-8">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" /> Revenue Intelligence Dashboard
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="p-4 bg-white/3 rounded-2xl border border-white/5">
                <div className="text-xs text-white/60 font-bold uppercase tracking-wider mb-2">Today Potential</div>
                <div className="text-2xl font-black text-white">${revenueStats.todayPotential.toFixed(2)}</div>
              </div>
              <div className="p-4 bg-white/3 rounded-2xl border border-white/5">
                <div className="text-xs text-white/60 font-bold uppercase tracking-wider mb-2">Active Subscriptions</div>
                <div className="text-2xl font-black text-white">{revenueStats.activeSubscriptions}</div>
              </div>
              <div className="p-4 bg-white/3 rounded-2xl border border-white/5">
                <div className="text-xs text-white/60 font-bold uppercase tracking-wider mb-2">Pending Commissions</div>
                <div className="text-2xl font-black text-white">${revenueStats.pendingCommissions.toFixed(2)}</div>
              </div>
              <div className="p-4 bg-white/3 rounded-2xl border border-white/5">
                <div className="text-xs text-white/60 font-bold uppercase tracking-wider mb-2">Completed Deals</div>
                <div className="text-2xl font-black text-white">{revenueStats.completedDeals}</div>
              </div>
              <div className="p-4 bg-white/3 rounded-2xl border border-white/5">
                <div className="text-xs text-white/60 font-bold uppercase tracking-wider mb-2">Doc Revenue</div>
                <div className="text-2xl font-black text-white">${revenueStats.documentRevenue.toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* AI Sales Advice Overlay */}
          {adviceData && (
            <div className="bg-cyan/5 border border-cyan/20 rounded-3xl p-6 mb-8 relative">
               <button onClick={() => setAdviceData(null)} className="absolute top-4 right-4 text-white/40 hover:text-white">✕</button>
               <h3 className="text-xs font-black text-cyan uppercase tracking-widest mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> AI Sales Assistant Intelligence
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="text-[10px] uppercase text-cyan/60 font-bold mb-2">Intro Message Suggestion:</div>
                    <div className="text-xs text-white/80 bg-white/5 p-4 rounded-xl border border-white/5 whitespace-pre-wrap h-40 overflow-y-auto">
                       {adviceData.introMessage}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-cyan/60 font-bold mb-2">Negotiation Strategy:</div>
                    <div className="text-xs text-white/80 bg-white/5 p-4 rounded-xl border border-white/5 whitespace-pre-wrap h-40 overflow-y-auto">
                       {adviceData.negotiationAdvice}
                    </div>
                  </div>
               </div>
            </div>
          )}
          
          <div className="bg-dark-card rounded-3xl p-6 border border-white/5">
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Today's Trade Hunter Opportunities</h3>
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-1 rounded uppercase">Real-Time Discovery Active</span>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-white/70">
                  <thead className="text-white/40 uppercase text-[10px] tracking-widest">
                    <tr>
                      <th className="pb-4">Opportunity</th>
                      <th className="pb-4">Source</th>
                      <th className="pb-4">Type</th>
                      <th className="pb-4">Country</th>
                      <th className="pb-4">Urgency</th>
                      <th className="pb-4">Probability</th>
                      <th className="pb-4">Score</th>
                      <th className="pb-4">Commission</th>
                      <th className="pb-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opportunities.map((opp: any) => (
                      <tr key={opp.id} className="border-t border-white/5 hover:bg-white/2 transition-colors">
                        <td className="py-4">
                           <div className="font-bold text-white">{opp.product}</div>
                           <div className="text-[10px] text-white/40">{opp.company}</div>
                        </td>
                        <td className="py-4">
                           <div className="text-[9px] font-mono text-emerald-500/60 bg-emerald-500/5 px-1.5 py-0.5 rounded inline-block border border-emerald-500/10">
                              {opp.discoverySource || 'AI_HUNTER'}
                           </div>
                        </td>
                        <td className="py-4">
                           <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${opp.direction === 'EXPORT' ? 'bg-amber-500/20 text-amber-500' : 'bg-cyan/20 text-cyan'}`}>
                             {opp.direction}
                           </span>
                        </td>
                        <td className="py-4 text-xs font-mono">{opp.country}</td>
                        <td className="py-4">
                           <span className={`text-[10px] font-bold ${opp.urgency === 'HIGH' ? 'text-rose-400' : 'text-amber-400'}`}>
                             {opp.urgency}
                           </span>
                        </td>
                        <td className="py-4">
                           <div className="w-16 bg-white/5 h-1 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full" style={{ width: `${opp.probability}%` }} />
                           </div>
                           <div className="text-[9px] text-white/40 mt-1">{opp.probability}%</div>
                        </td>
                        <td className="py-4 text-emerald-400 font-bold">{opp.revenuePotentialScore?.toFixed(0) || '0'}</td>
                        <td className="py-4 font-bold text-white">${opp.estimatedCommission?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td className="py-4">
                           <div className="flex items-center gap-2">
                             <button 
                               onClick={() => fetchAdvice(opp.id)}
                               className="text-[9px] bg-cyan/20 text-cyan px-2 py-1 rounded hover:bg-cyan/30 uppercase font-bold"
                             >
                               AI Advice
                             </button>
                             <button 
                               onClick={async () => {
                                  try {
                                    const res = await authFetch('/api/admin/revenue/outreach', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ opportunityId: opp.id, recipientType: opp.direction === 'EXPORT' ? 'BUYER' : 'SUPPLIER' })
                                    });
                                    if (res.ok) alert("Outreach initiated!");
                                    else alert("Outreach failed.");
                                  } catch (e) { alert("Outreach failed."); }
                               }}
                               className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded hover:bg-emerald-500/40 uppercase font-bold"
                             >
                               Outreach
                             </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                    {opportunities.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-white/40">No opportunities detected for today.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
             </div>
          </div>
        </div>

        {/* Left Column: Registrations & Partners */}
        <div className="xl:col-span-7 space-y-8">
          <div className="bg-[#111114] border border-white/5 rounded-3xl overflow-hidden">
             <div className="p-6 border-b border-white/5 bg-white/2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <Building2 className="w-5 h-5 text-amber-500" />
                   <h3 className="text-sm font-black text-white uppercase tracking-wider">Corporate Vault (සමාගම් ලේඛනාගාරය)</h3>
                </div>
             </div>
             <div className="p-6">
                <CorporateRegistry />
             </div>
          </div>

          <div className="bg-[#111114] border border-white/5 rounded-3xl overflow-hidden">
             <div className="p-6 border-b border-white/5 bg-white/2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <Users className="w-5 h-5 text-cyan" />
                   <h3 className="text-sm font-black text-white uppercase tracking-wider">B2B Lead Acquisition (අපනයන සහ සැපයුම් ජාලය)</h3>
                </div>
             </div>
             <div className="p-6">
                <B2BPartnerRegistration />
             </div>
          </div>
        </div>

        {/* Right Column: Analytics & Legal */}
        <div className="xl:col-span-5 space-y-8">
          <div className="bg-dark-card rounded-3xl p-6 border border-white/5">
             <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> Ecosystem Analytics
             </h3>
             <div className="space-y-4">
                <div className="p-4 bg-white/3 rounded-2xl border border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <Briefcase className="w-4 h-4 text-white/40" />
                      <span className="text-xs text-white/60 font-bold uppercase tracking-wider">Active Partners</span>
                   </div>
                   <span className="text-lg font-black text-white">{partnerCount}</span>
                </div>
                <div className="p-4 bg-white/3 rounded-2xl border border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <ShieldCheck className="w-4 h-4 text-white/40" />
                      <span className="text-xs text-white/60 font-bold uppercase tracking-wider">Verified Corps</span>
                   </div>
                   <span className="text-lg font-black text-white">{corpCount}</span>
                </div>
                <div className="p-4 bg-white/3 rounded-2xl border border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <FileSpreadsheet className="w-4 h-4 text-white/40" />
                      <span className="text-xs text-white/60 font-bold uppercase tracking-wider">Legal Docs Issued</span>
                   </div>
                   <span className="text-lg font-black text-white">{docsCount}</span>
                </div>
             </div>
          </div>

          <div className="bg-[#111114] border border-white/5 rounded-3xl overflow-hidden p-6">
             <LegalHub />
          </div>
        </div>
      </div>
    </div>
  );
};

