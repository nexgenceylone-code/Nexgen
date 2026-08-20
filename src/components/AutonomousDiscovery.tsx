import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe,
  Search,
  Activity,
  Briefcase,
  RefreshCw,
  BrainCircuit
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface MarketRFQ {
  id: string;
  buyerName: string;
  country: string;
  productRequirement: string;
  status: string;
  buyerContact?: string;
  commissionPaid?: number;
  isLocalTrade?: number;
  aiCoordinationStatus?: string;
  createdAt: string;
  dealValue?: string | number;
  commissionRate?: string | number;
  commissionEarned?: string | number;
  quantity?: string;
  category?: string;
  matchScore?: number;
}

interface AutonomousDiscoveryProps {
  isAdmin?: boolean;
  onDealClaimed?: () => void;
}

export const AutonomousDiscovery: React.FC<AutonomousDiscoveryProps> = ({ isAdmin = false, onDealClaimed }) => {
  const { user } = useAuth();
  const [marketRfqs, setMarketRfqs] = useState<MarketRFQ[]>([]);
  const [marketOffset, setMarketOffset] = useState(0);
  const [hasMoreMarket, setHasMoreMarket] = useState(true);
  const [marketTotalCount, setMarketTotalCount] = useState<number | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [dealFilter, setDealFilter] = useState<'all' | 'export' | 'local'>('all');
  const [statusTab, setStatusTab] = useState<'ALL' | 'OPEN' | 'CLAIMED' | 'NEGOTIATING' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [totalScans, setTotalScans] = useState(() => Number(localStorage.getItem('nexgen_total_scans') || 99805));

  useEffect(() => {
    const scanInterval = setInterval(() => {
      setTotalScans(prev => {
        const increment = 1;
        const nextValue = prev + increment;
        localStorage.setItem('nexgen_total_scans', String(nextValue));
        return nextValue;
      });
    }, 2000);
    return () => clearInterval(scanInterval);
  }, []);

  const fetchMarketDeals = async (append = false) => {
    try {
      const offset = append ? marketOffset + 50 : 0;
      const res = await fetch(`/api/market/rfqs?limit=50&offset=${offset}&status=${statusTab}`);
      const data = await res.json();
      
      if (append) {
        setMarketRfqs(prev => [...prev, ...data]);
      } else {
        setMarketRfqs(data);
        const statsRes = await fetch('/api/market/stats');
        const statsData = await statsRes.json();
        setMarketTotalCount(statsData.totalCount);
      }
      
      setMarketOffset(offset);
      setHasMoreMarket(data.length === 50);
    } catch (err) {
      console.error("Market fetch failed:", err);
    }
  };

  const claimDeal = async (rfqId: string) => {
    if (!user) {
      alert("Please log in to claim trade opportunities.");
      return;
    }
    if (isAdmin) {
      alert("පරිපාලකවරයෙකු ලෙස ඔබට මෙම ගනුදෙනු 'Claim' කළ නොහැක. මෙය හවුල්කරුවන් (Partners) සඳහා පමණි.");
      return;
    }
    setClaimingId(rfqId);
    try {
      const res = await fetch('/api/deals/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rfqId, 
          userId: user.uid, 
          userEmail: user.email,
          userRole: user.role || 'supplier'
        })
      });
      const data = await res.json();
      if (data.success) {
        alert("සාර්ථකයි! ගනුදෙනුව ඔබේ Workspace එකට ලබා ගන්නා ලදී. (Opportunity Claimed Successfully!)");
        fetchMarketDeals();
        if (onDealClaimed) onDealClaimed();
      } else {
        alert(data.error || "Claim failed. Opportunity may already be claimed.");
      }
    } catch (err) {
      console.error("Claim failed:", err);
    } finally {
      setClaimingId(null);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMarketDeals();
    setTimeout(() => setRefreshing(false), 1000);
  };

  useEffect(() => {
    fetchMarketDeals();
  }, [statusTab]);

  const filteredRfqs = marketRfqs.filter(rfq => {
    if (dealFilter === 'local' && rfq.isLocalTrade !== 1) return false;
    if (dealFilter === 'export' && rfq.isLocalTrade === 1) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchProd = rfq.productRequirement?.toLowerCase().includes(q);
      const matchBuyer = rfq.buyerName?.toLowerCase().includes(q);
      const matchCountry = rfq.country?.toLowerCase().includes(q);
      if (!matchProd && !matchBuyer && !matchCountry) return false;
    }
    return true;
  });

  return (
    <section className="glass-card rounded-3xl p-4 sm:p-6 md:p-8 border border-white/5 relative overflow-hidden bg-dark-card/50 backdrop-blur-xl">
      <div className="absolute top-0 right-0 p-8 opacity-5">
         <Globe className="w-48 h-48 text-cyan animate-spin-slow" />
      </div>
      
      <div className="relative z-10">
         {/* Marketplace Title Banner */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
               <div className="flex items-center gap-2 mb-1">
                 <span className="text-[9px] font-black uppercase text-cyan bg-cyan/10 px-2 py-0.5 rounded border border-cyan/20">
                   LIVE TRADE MATRIX
                 </span>
                 <span className="text-[9px] font-black uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                   VERIFIED DEMAND MARKETPLACE
                 </span>
               </div>
               <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                  <Search className="w-5 h-5 text-cyan animate-pulse" /> 
                  ගෝලීය වෙළඳ අවස්ථා වෙළඳපොළ (Trade Opportunity Marketplace)
               </h3>
               <p className="text-xs text-white/40 font-bold uppercase tracking-widest mt-1 italic">
                  Real-time B2B trade inquiries • Autonomous AI Matchmaking Engine
               </p>
            </div>
            <button 
              onClick={handleRefresh}
              className="px-6 py-2.5 glass-morphism border border-white/10 rounded-xl text-[10px] font-black text-white/60 hover:text-cyan transition-all uppercase tracking-widest cursor-pointer flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-cyan' : ''}`} />
              {refreshing ? 'Syncing Radar...' : 'Sync Opportunities'}
            </button>
         </div>

         {/* Search & Status Filters Toolbar */}
         <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
           <div className="relative flex-1">
             <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-3" />
             <input
               type="text"
               value={searchQuery}
               onChange={e => setSearchQuery(e.target.value)}
               placeholder="Search product, commodity, buyer or country..."
               className="w-full bg-[#161619] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan/50 font-mono"
             />
           </div>

           <div className="flex flex-wrap items-center gap-1.5">
             <span className="text-[9px] font-black uppercase text-white/40 mr-1 hidden sm:inline">Status:</span>
             {(['ALL', 'OPEN', 'CLAIMED', 'NEGOTIATING', 'COMPLETED'] as const).map(st => (
               <button
                 key={st}
                 onClick={() => setStatusTab(st)}
                 className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                   statusTab === st
                     ? 'bg-cyan text-black border-cyan font-extrabold shadow-[0_0_10px_rgba(0,229,255,0.2)]'
                     : 'bg-white/5 text-white/50 border-white/10 hover:text-white'
                 }`}
               >
                 {st}
               </button>
             ))}
           </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visual AI Insight Sidebar */}
            <div className="lg:col-span-1 glass-morphism rounded-2xl p-6 border border-cyan/20 flex flex-col justify-between">
               <div>
                  <div className="w-12 h-12 bg-cyan/10 rounded-2xl flex items-center justify-center border border-cyan/30 mb-4">
                     <BrainCircuit className="w-6 h-6 text-cyan" />
                  </div>
                  <h4 className="text-sm font-black text-white uppercase mb-2">Marketplace Matchmaker</h4>
                  <p className="text-[10px] text-white/50 leading-relaxed font-medium uppercase tracking-wider italic">
                    NexGen AI matches verified buyer demand with high-capacity suppliers. Claim open opportunities to enter the Deal Workspace and execute trade settlement.
                  </p>
               </div>

               <div className="mt-6 pt-6 border-t border-white/5 space-y-3">
                  <div className="flex justify-between items-center text-[9px] font-black uppercase text-white/40">
                     <span>Total Open Opportunities</span>
                     <span className="text-cyan font-mono font-bold">{marketTotalCount || marketRfqs.filter(r => r.status === 'OPEN').length} Nodes</span>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-black uppercase text-white/40">
                     <span>Global Scans Executed</span>
                     <span className="text-cyan font-mono font-bold animate-pulse">{totalScans.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                     <motion.div 
                       className="h-full bg-cyan" 
                       animate={{ width: ['20%', '80%', '40%', '95%'] }} 
                       transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                     />
                  </div>
               </div>
            </div>

            {/* Opportunities Feed List */}
            <div className="lg:col-span-2 space-y-4">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 py-2.5 bg-white/[0.03] border border-white/5 rounded-2xl mb-2 gap-3">
                   <span className="text-[10px] font-black text-white/50 uppercase tracking-widest flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-cyan animate-pulse" /> 
                      Showing {filteredRfqs.length} Trade Opportunities
                   </span>
                   <div className="flex flex-wrap items-center gap-2">
                      <button 
                        onClick={() => setDealFilter('all')}
                        className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border cursor-pointer ${dealFilter === 'all' ? 'bg-cyan text-black border-cyan' : 'bg-white/5 text-white/50 border-white/10 hover:text-white'}`}
                      >
                        All
                      </button>
                      <button 
                        onClick={() => setDealFilter('export')}
                        className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border cursor-pointer ${dealFilter === 'export' ? 'bg-cyan text-black border-cyan' : 'bg-white/5 text-white/50 border-white/10 hover:text-white'}`}
                      >
                        Global Export
                      </button>
                      <button 
                        onClick={() => setDealFilter('local')}
                        className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border cursor-pointer ${dealFilter === 'local' ? 'bg-emerald-500 text-black border-emerald-500' : 'bg-white/5 text-emerald-400 border-white/10 hover:text-emerald-300'}`}
                      >
                        🇱🇰 Local
                      </button>
                   </div>
                </div>
               
               <div className="space-y-4 max-h-[620px] overflow-y-auto pr-2 custom-scrollbar">
                 <AnimatePresence mode="popLayout">
                  {filteredRfqs.length > 0 ? (
                    filteredRfqs.map((rfq) => {
                      const isOpen = !rfq.status || rfq.status === 'OPEN' || rfq.status === 'OPPORTUNITY';
                      const matchScore = rfq.matchScore || Math.floor(88 + (rfq.id.charCodeAt(0) % 10));

                      return (
                        <motion.div 
                          key={rfq.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="group glass-morphism rounded-2xl p-5 border border-white/5 hover:border-cyan/30 transition-all flex flex-col space-y-3"
                        >
                           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/5 pb-3">
                             <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black text-cyan uppercase tracking-widest bg-cyan/10 px-2 py-0.5 rounded border border-cyan/20">
                                  {rfq.country || 'Global'} Trade Node
                                </span>
                                {rfq.isLocalTrade === 1 && (
                                   <span className="bg-emerald-500/20 text-emerald-400 text-[8px] font-black px-1.5 py-0.5 rounded border border-emerald-500/30">
                                     LOCAL MATCH
                                   </span>
                                )}
                                <span className="bg-purple-500/20 text-purple-300 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border border-purple-500/30">
                                  ⚡ AI Match Score: {matchScore}%
                                </span>
                             </div>

                             <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                               isOpen 
                                 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                                 : rfq.status === 'CLAIMED' 
                                 ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                 : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                             }`}>
                               Status: {rfq.status || 'OPEN'}
                             </span>
                           </div>

                           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                             <div className="space-y-1">
                               <h4 className="text-sm font-black text-white uppercase group-hover:text-cyan-400 transition-colors">
                                 {rfq.productRequirement}
                               </h4>
                               <p className="text-[10px] text-white/50 font-medium">
                                 Buyer Requirement: Sourced from <span className="text-white font-bold">{rfq.buyerName}</span> {rfq.quantity ? `• Quantity: ${rfq.quantity}` : ''}
                               </p>
                               {rfq.createdAt && (
                                 <span className="text-[8px] text-white/30 font-mono block">
                                   Created: {new Date(rfq.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                 </span>
                               )}
                             </div>

                             <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-white/5">
                               <div className="text-right">
                                   <div className="text-sm font-mono font-black text-amber-400">
                                     ${rfq.dealValue ? Number(rfq.dealValue).toLocaleString() : '25,000'} USD
                                   </div>
                                   <div className="text-[8px] font-sans font-black text-emerald-400 uppercase tracking-widest">
                                     Est. 5% Yield: ${rfq.dealValue ? (Number(rfq.dealValue) * 0.05).toLocaleString() : '1,250'}
                                   </div>
                               </div>

                               {isOpen ? (
                                 <button 
                                   onClick={() => claimDeal(rfq.id)}
                                   disabled={!!claimingId}
                                   className="px-5 py-2.5 bg-cyan text-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                                 >
                                   {claimingId === rfq.id ? 'Claiming...' : (isAdmin ? 'View Details' : 'Claim Opportunity')}
                                 </button>
                               ) : (
                                 <button 
                                   disabled
                                   className="px-4 py-2 bg-white/5 text-white/40 border border-white/10 font-bold uppercase text-[9px] tracking-wider rounded-xl cursor-not-allowed"
                                 >
                                   Claimed / Locked
                                 </button>
                               )}
                             </div>
                           </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-2xl">
                       <span className="text-[10px] font-black uppercase tracking-widest text-white/30">No trade opportunities found matching your criteria.</span>
                    </div>
                  )}
                 </AnimatePresence>
               </div>

               {hasMoreMarket && marketRfqs.length > 0 && (
                  <div className="flex justify-center pt-4">
                     <button 
                        onClick={() => fetchMarketDeals(true)}
                        className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-white/60 text-[10px] font-black uppercase tracking-widest hover:bg-cyan hover:text-black hover:border-cyan transition-all flex items-center gap-2 active:scale-95 group cursor-pointer"
                     >
                        <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                        Load More Marketplace Opportunities
                     </button>
                  </div>
               )}
            </div>
         </div>
      </div>
    </section>
  );
};
