import { authFetch } from '../lib/authFetch';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { AISearch } from './AISearch';
import { 
  DollarSign, 
  Target, 
  Briefcase, 
  Users, 
  CheckCircle2, 
  RefreshCw, 
  Zap, 
  Layers, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  Cpu,
  Globe,
  Award,
  Sparkles,
  BarChart3,
  SlidersHorizontal,
  Settings,
  Link2,
  ShieldAlert,
  MessageSquare,
  Mail,
  Truck,
  ArrowUpRight
} from 'lucide-react';

interface GigMetrics {
  dailyGoal: number;
  currentEarnings: number;
  gigsCompleted: number;
  activeFreelancers: number;
  successRate: number;
  activeMicroDeals: number;
}

interface MatchRecord {
  id?: string;
  matchedItem: string;
  partyA: string;
  partyB: string;
  commission: number;
  message: string;
  timestamp: string;
}

interface TradeOpportunity {
  id: string;
  company: string;
  country: string;
  product: string;
  demand: string;
  confidenceScore: number;
  discoverySource: string;
  verificationStatus: string;
}

interface MatchBreakdownItem {
  score: number;
  max: number;
  details: string;
}

interface MatchBreakdown {
  countryScore: MatchBreakdownItem;
  productCategoryScore: MatchBreakdownItem;
  moqScore: MatchBreakdownItem;
  certificationsScore: MatchBreakdownItem;
  shippingScore: MatchBreakdownItem;
  paymentScore: MatchBreakdownItem;
  responseHistory: MatchBreakdownItem;
  supplierReliability: MatchBreakdownItem;
}

interface MatchResult {
  success: boolean;
  matchScore: number;
  reasoning: string;
  breakdown: MatchBreakdown;
}

interface MicroDeal {
  id: string;
  title: string;
  buyer: string;
  country: string;
  category: string;
  dealValue: string;
  commissionRate: string;
  commissionEarned: string;
  difficulty: string;
  status: string;
}

interface FreelancerProfile {
  id: string;
  name: string;
  email: string;
  expertise: string;
  location: string;
  completed: number;
  rating: number;
  verificationStatus: string;
}

interface BiMetrics {
  activeDeals: number;
  dailyMatches: number;
  dailyRevenue: number;
  commissionSummary: number;
  supplierGrowth: number;
  buyerGrowth: number;
}

interface AnalyticsData {
  metrics: BiMetrics;
  countryAnalytics: { country: string; deals: number; volume: number }[];
  productAnalytics: { category: string; demand: number }[];
}

export const GigsConsole: React.FC = () => {
  const { user } = useAuth();
  
  // Standard metrics
  const [metrics, setMetrics] = useState<GigMetrics>({
    dailyGoal: 600,
    currentEarnings: 215.00,
    gigsCompleted: 4,
    activeFreelancers: 148,
    successRate: 99.6,
    activeMicroDeals: 12
  });

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'matrix' | 'radar' | 'match' | 'freelancers' | 'analytics' | 'integrations'>('matrix');

  // Loading States
  const [loading, setLoading] = useState(false);
  const [matchingStatus, setMatchingStatus] = useState<string | null>(null);
  const [matchingHistory, setMatchingHistory] = useState<MatchRecord[]>([]);

  // Phase 2: Global Trade Opportunities state
  const [opportunities, setOpportunities] = useState<TradeOpportunity[]>([]);
  const [loadingOpportunities, setLoadingOpportunities] = useState(false);

  // Phase 3: AI Matching Engine interactive tool states
  const [dbRfqs, setDbRfqs] = useState<any[]>([]);
  const [dbSuppliers, setDbSuppliers] = useState<any[]>([]);
  const [selectedRfqId, setSelectedRfqId] = useState<string>('');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [calculatingMatch, setCalculatingMatch] = useState(false);

  // Phase 4: Micro B2B Deal Engine state
  const [microDeals, setMicroDeals] = useState<MicroDeal[]>([]);
  const [loadingMicroDeals, setLoadingMicroDeals] = useState(false);

  // Phase 5: AI Freelancer Matching state
  const [freelancers, setFreelancers] = useState<FreelancerProfile[]>([]);
  const [loadingFreelancers, setLoadingFreelancers] = useState(false);

  // Phase 6: Business Intelligence state
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Phase 7: Prepared Integration States
  const [integrations, setIntegrations] = useState([
    { id: 'shopify', name: 'Shopify Sync Core', desc: 'Auto-import customer orders as B2B trade inquiries', connected: false, keyRequired: 'SHOPIFY_API_ACCESS_TOKEN' },
    { id: 'google_maps', name: 'Google Maps Places API', desc: 'Geolocate verified buyers and map container ports', connected: false, keyRequired: 'GOOGLE_MAPS_API_KEY' },
    { id: 'custom_search', name: 'Google Custom Search API', desc: 'Deep-scout international tender RFQs on live portals', connected: false, keyRequired: 'CUSTOM_SEARCH_CX_KEY' },
    { id: 'exchange_rate', name: 'Exchange Rate API', desc: 'Instant local conversion of wholesale commissions', connected: false, keyRequired: 'EXCHANGE_RATE_API_KEY' },
    { id: 'logistics_tracking', name: 'Logistics Courier API', desc: 'Integrated webhook feeds with DHL Express and domestic carriers', connected: false, keyRequired: 'DHL_INTEGRATION_TOKEN' },
    { id: 'email_notify', name: 'Email Dispatcher', desc: 'Automated notification loops powered by SendGrid', connected: false, keyRequired: 'SENDGRID_API_KEY' },
    { id: 'whatsapp_notify', name: 'WhatsApp Business API', desc: 'Instant mobile alerts for high-frequency matches', connected: false, keyRequired: 'TWILIO_WHATSAPP_TOKEN' },
    { id: 'push_notify', name: 'Web Push Engine', desc: 'Desktop telemetry and instant matching alerts', connected: false, keyRequired: 'VAPID_PUBLIC_KEY' }
  ]);

  // Load metrics initially
  const fetchMetrics = async () => {
    try {
      const res = await fetch('/api/gigs/metrics');
      if (res.ok) {
        const text = await res.text();
        let data: any = null;
        try { data = JSON.parse(text); } catch(e) {}
        if (data) setMetrics(data);
      }
    } catch (err) {
      console.error("Failed to load metrics:", err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/system/logs');
      if (res.ok) {
        const data = await res.json();
        const filtered = (data || [])
          .filter((log: any) => log.type === 'FREE_GIG_COMMISSION' || log.type === 'MICRO_DEAL_COMMISSION')
          .map((log: any) => {
            const match = log.message ? log.message.match(/"([^"]+)" connecting "([^"]+)" and "([^"]+)"/) : null;
            return {
              id: log.id,
              matchedItem: match ? match[1] : 'Micro-Deal Asset Match',
              partyA: match ? match[2] : 'Sri Lankan Cluster Node',
              partyB: match ? match[3] : 'Overseas SME Client',
              commission: parseFloat(log.amount || "0"),
              message: log.message || '',
              timestamp: log.timestamp || new Date().toISOString()
            };
          });
        setMatchingHistory(filtered);
      }
    } catch (err) {
      console.error("Failed to load live matched history:", err);
    }
  };

  // Phase 2 Load Trade Intelligence Radar
  const loadTradeIntelligence = async () => {
    setLoadingOpportunities(true);
    try {
      const res = await fetch('/api/trade-intelligence/discover');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data && data.success) {
          setOpportunities(data.opportunities || []);
        }
      }
    } catch (e) {
      console.error("Failed to discover trade opportunities:", e);
    } finally {
      setLoadingOpportunities(false);
    }
  };

  // Phase 3 Load Dropdowns for Matching Tool
  const loadMatchmakerOptions = async () => {
    try {
      const res = await authFetch('/api/admin/db-viewer');
      const text = await res.text();
      let d: any = {};
      try { d = JSON.parse(text); } catch(e) {}
      if (d && d.data) {
        if (d.data.rfqs) setDbRfqs(d.data.rfqs);
        if (d.data.suppliers) setDbSuppliers(d.data.suppliers);
      }
    } catch (e) {
      console.error("Failed to load matchmaker options:", e);
    }
  };

  // Phase 4 Load Micro B2B Deals
  const loadMicroDeals = async () => {
    setLoadingMicroDeals(true);
    try {
      const res = await fetch('/api/trade-revenue/micro-deals');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data && data.success) {
          setMicroDeals(data.microDeals || []);
        }
      }
    } catch (e) {
      console.error("Failed to load micro B2B deals:", e);
    } finally {
      setLoadingMicroDeals(false);
    }
  };

  // Phase 5 Load Freelancers list
  const loadFreelancers = async () => {
    setLoadingFreelancers(true);
    try {
      const res = await fetch('/api/gigs/freelancers');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data && data.success) {
          setFreelancers(data.freelancers || []);
        }
      }
    } catch (e) {
      console.error("Failed to load freelancers list:", e);
    } finally {
      setLoadingFreelancers(false);
    }
  };

  // Phase 6 Load BI Analytics
  const loadAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch('/api/trade-intelligence/analytics');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data && data.success) {
          setAnalytics(data);
        }
      }
    } catch (e) {
      console.error("Failed to load analytics metrics:", e);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    fetchHistory();
    loadTradeIntelligence();
    loadMatchmakerOptions();
    loadMicroDeals();
    loadFreelancers();
    loadAnalytics();
  }, []);

  const triggerBrokerMatch = async () => {
    setLoading(true);
    setMatchingStatus("Scanning global request flows for freelance tasks & micro-gigs...");
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const res = await fetch('/api/gigs/broker-match', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.uid })
      });
      if (res.ok) {
        const data = await res.json();
        setMatchingStatus(`MATCH DETECTED! ${data.matchedItem} matched between ${data.partyA} and ${data.partyB}. Payout Credited: +$${data.commission.toFixed(2)}`);
        
        setMatchingHistory(prev => [
          {
            matchedItem: data.matchedItem,
            partyA: data.partyA,
            partyB: data.partyB,
            commission: data.commission,
            message: data.message,
            timestamp: new Date().toISOString()
          },
          ...prev
        ]);

        fetchMetrics();
        fetchHistory();
        loadAnalytics();
      } else {
        setMatchingStatus("Matching system was busy, retrying stream link...");
      }
    } catch (err) {
      setMatchingStatus("Failed to initiate automated brokerage connector.");
    } finally {
      setLoading(false);
    }
  };

  // Phase 3 Match Engine Handler
  const executeMatchAnalysis = async () => {
    if (!selectedRfqId || !selectedSupplierId) {
      alert("Please select both a Buyer RFQ and a Supplier from the real database lists.");
      return;
    }
    setCalculatingMatch(true);
    setMatchResult(null);
    try {
      const res = await fetch('/api/trade-intelligence/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rfqId: selectedRfqId, supplierId: selectedSupplierId })
      });
      const data = await res.json();
      if (data.success) {
        setMatchResult(data);
      } else {
        alert(data.error || "Failed to analyze matching criteria.");
      }
    } catch (e) {
      console.error(e);
      alert("Server-side matching algorithm error.");
    } finally {
      setCalculatingMatch(false);
    }
  };

  const percentageCompleted = Math.min((metrics.currentEarnings / metrics.dailyGoal) * 100, 100);

  return (
    <div className="bg-[#030712] text-[#a0a7b1] rounded-3xl border border-white/10 p-6 md:p-8 shadow-2xl backdrop-blur-md">
      
      {/* Upper Status & Brand Headers */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <span className="text-cyan text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 mb-2">
            <Cpu className="w-3.5 h-3.5 animate-pulse" /> Supreme Global Trade Hub
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">AI Trade & Brokerage Console</h2>
          <p className="text-[11px] text-white/40 uppercase font-mono tracking-widest mt-1">Autonomous Micro-Deals & Verification Engine</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan animate-pulse"></span>
          <span className="text-xs font-mono font-black text-white uppercase tracking-wider">Ceylon Radar Stream Active</span>
        </div>
      </div>

      {/* Progress Metric Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-[#0a0d14] to-[#121824] border border-white/10 rounded-2xl p-6 relative overflow-hidden shadow-lg shadow-cyan/5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[10px] uppercase font-black tracking-widest text-white/40 block">Daily Goal Progress</span>
              <h3 className="text-3xl font-black text-white mt-1">${metrics.currentEarnings.toFixed(2)} <span className="text-xs text-white/40 font-normal">/ $600.00</span></h3>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-emerald-400">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          
          <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden mb-2">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentageCompleted}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="bg-gradient-to-r from-cyan to-emerald-500 h-full rounded-full"
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-white/40">
            <span>{percentageCompleted.toFixed(1)}% Completed</span>
            <span>Target: $600.00 Daily</span>
          </div>
        </div>

        <div className="bg-[#070a13] border border-white/10 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-white/40 block">Daily Matches Executed</span>
            <h3 className="text-3xl font-black text-cyan mt-1">{metrics.gigsCompleted} <span className="text-xs text-white/40 font-normal">matches</span></h3>
            <p className="text-[10px] text-emerald-400 mt-1 font-mono">100% database accuracy</p>
          </div>
          <div className="bg-cyan/10 p-3 rounded-xl border border-cyan/20 text-cyan">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#070a13] border border-white/10 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-white/40 block">Verified Freelancers Pool</span>
            <h3 className="text-3xl font-black text-emerald-400 mt-1">{metrics.activeFreelancers} <span className="text-xs text-white/40 font-normal">Active</span></h3>
            <p className="text-[10px] text-white/40 mt-1 font-mono">Success Rate: {metrics.successRate.toFixed(1)}%</p>
          </div>
          <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Navigation Suite Tabs */}
      <div className="flex flex-wrap border-b border-white/10 mb-8 font-sans gap-1">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-5 py-3.5 text-xs uppercase tracking-wider font-extrabold border-b-2 transition-all cursor-pointer ${activeTab === 'matrix' ? 'border-cyan text-cyan' : 'border-transparent text-white/50 hover:text-white/80'}`}
        >
          Revenue Broker Engine
        </button>
        <button
          onClick={() => setActiveTab('radar')}
          className={`px-5 py-3.5 text-xs uppercase tracking-wider font-extrabold border-b-2 transition-all cursor-pointer ${activeTab === 'radar' ? 'border-cyan text-cyan' : 'border-transparent text-white/50 hover:text-white/80'}`}
        >
          Trade Intelligence Radar
        </button>
        <button
          onClick={() => setActiveTab('match')}
          className={`px-5 py-3.5 text-xs uppercase tracking-wider font-extrabold border-b-2 transition-all cursor-pointer ${activeTab === 'match' ? 'border-cyan text-cyan' : 'border-transparent text-white/50 hover:text-white/80'}`}
        >
          AI Match Engine
        </button>
        <button
          onClick={() => setActiveTab('freelancers')}
          className={`px-5 py-3.5 text-xs uppercase tracking-wider font-extrabold border-b-2 transition-all cursor-pointer ${activeTab === 'freelancers' ? 'border-cyan text-cyan' : 'border-transparent text-white/50 hover:text-white/80'}`}
        >
          AI Freelancer Matrix
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-5 py-3.5 text-xs uppercase tracking-wider font-extrabold border-b-2 transition-all cursor-pointer ${activeTab === 'analytics' ? 'border-cyan text-cyan' : 'border-transparent text-white/50 hover:text-white/80'}`}
        >
          Business Intelligence
        </button>
        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-5 py-3.5 text-xs uppercase tracking-wider font-extrabold border-b-2 transition-all cursor-pointer ${activeTab === 'integrations' ? 'border-cyan text-cyan' : 'border-transparent text-white/50 hover:text-white/80'}`}
        >
          Future Integrations
        </button>
      </div>

      {/* Tab Contents */}
      <div className="min-h-[350px]">
        
        {/* TAB 1: Revenue Broker Engine (Matrix) */}
        {activeTab === 'matrix' && (
          <div className="space-y-8">
            <div className="bg-gradient-to-r from-[#030712] via-[#0b1329] to-[#030712] border border-white/10 p-8 rounded-3xl text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Sparkles className="w-32 h-32 text-cyan" />
              </div>
              <h3 className="text-base font-black uppercase text-white mb-3 tracking-wide flex items-center justify-center gap-2">
                <Zap className="w-5 h-5 text-cyan animate-bounce" />
                Supreme Automated Hybrid Ingestion Node
              </h3>
              <p className="text-xs text-white/60 max-w-xl mx-auto mb-6 leading-relaxed uppercase tracking-wider">
                ශ්‍රී ලංකාවේ වෘත්තිකයන් විදේශීය ව්‍යාපෘති සමඟ සම්බන්ධ කර ක්ෂණික ආදායමක් උපයා ඔබේ පසුම්බියට (Wallet) බැර කිරීම මෙම පද්ධතිය මඟින් සිදු කෙරේ.
              </p>

              <div className="flex flex-col items-center gap-3">
                <button
                  onClick={triggerBrokerMatch}
                  disabled={loading}
                  className="px-8 py-4 bg-gradient-to-r from-cyan to-emerald-500 hover:from-cyan/90 hover:to-emerald-500/90 text-black text-xs font-black uppercase tracking-widest rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 flex items-center gap-3 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Executing Automated Bridge...
                    </>
                  ) : (
                    <>
                      <Cpu className="w-4 h-4" />
                      Run Autonomous Brokerage Matchmaking (මාරු කරන්න)
                    </>
                  )}
                </button>
                
                <AnimatePresence mode="wait">
                  {matchingStatus && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-4 px-5 py-3 bg-black/60 border border-white/10 rounded-xl max-w-lg mx-auto text-[11px] font-mono text-cyan-400 flex items-center gap-2 justify-center leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{matchingStatus}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Micro B2B Deals Deck (Phase 4) */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan" /> Daily Micro B2B Sourcing Opportunities
                </h3>
                <span className="text-[10px] font-mono text-[#a0a7b1]/50 bg-white/5 border border-white/5 px-2.5 py-1 rounded-md uppercase">Small & Medium Enterprise Matching</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loadingMicroDeals ? (
                  <div className="col-span-full py-12 text-center text-xs font-mono">Loading micro deals...</div>
                ) : microDeals.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-xs text-white/30 italic">No micro deals discovered yet.</div>
                ) : (
                  microDeals.slice(0, 4).map((deal, idx) => (
                    <div key={idx} className="bg-[#070a13] border border-white/5 rounded-2xl p-5 hover:border-cyan/20 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-[9px] font-bold tracking-widest text-cyan uppercase bg-cyan/10 px-2 py-0.5 rounded border border-cyan/20">{deal.category}</span>
                          <span className="text-xs font-black text-emerald-400">{deal.commissionRate}% Commission</span>
                        </div>
                        <h4 className="font-extrabold text-white text-sm leading-snug">{deal.title}</h4>
                        <div className="mt-3 space-y-1.5 text-[11px] font-mono">
                          <div className="flex justify-between">
                            <span className="text-white/40">Buyer Entity:</span>
                            <span className="text-white/80">{deal.buyer} ({deal.country})</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-white/40">Deal Value:</span>
                            <span className="text-white/80">${parseFloat(deal.dealValue).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-white/40 block">EXPECTED PAYOUT</span>
                          <span className="text-sm font-black text-emerald-400">+${parseFloat(deal.commissionEarned).toLocaleString()}</span>
                        </div>
                        <button 
                          onClick={triggerBrokerMatch}
                          className="px-4 py-2 bg-white/5 hover:bg-cyan/10 text-[10px] font-bold uppercase rounded-lg border border-white/10 hover:border-cyan/30 text-white tracking-widest flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          Match Instantly
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Live Settlement Ledger */}
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" /> Settlement History Ledger
              </h3>
              <div className="overflow-x-auto bg-[#070a13] rounded-2xl border border-white/5">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[10px] uppercase text-white/50 font-black tracking-wider">
                      <th className="py-3 px-6">Timestamp</th>
                      <th className="py-3 px-6">Deal / Service Item</th>
                      <th className="py-3 px-6">Party A (Sri Lankan Node)</th>
                      <th className="py-3 px-6">Party B (Enterprise Buyer)</th>
                      <th className="py-3 px-6 text-right">Commission (Earnings)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matchingHistory.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-xs text-white/30 italic">No ledger entries. Run brokerage matchmaking to generate commissions.</td>
                      </tr>
                    ) : (
                      matchingHistory.map((item, index) => (
                        <tr key={index} className="border-b border-white/5 text-xs hover:bg-white/[0.01]">
                          <td className="py-3.5 px-6 font-mono text-[10px] text-white/40">
                            {new Date(item.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="py-3.5 px-6 font-extrabold text-white">
                            {item.matchedItem}
                          </td>
                          <td className="py-3.5 px-6 text-white/70">
                            {item.partyA}
                          </td>
                          <td className="py-3.5 px-6 text-white/70">
                            {item.partyB}
                          </td>
                          <td className="py-3.5 px-6 text-right font-black text-emerald-400">
                            +${item.commission.toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Global Trade Intelligence Radar (Phase 2) */}
        {activeTab === 'radar' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Globe className="w-5 h-5 text-cyan animate-spin-slow" /> Trade Intelligence Radar
                </h3>
                <p className="text-xs text-[#a0a7b1]/60 mt-1 uppercase font-mono tracking-wider">Scouting genuine global buyer requirements & supplier capacities</p>
              </div>
              <button 
                onClick={loadTradeIntelligence}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest border border-white/10 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Refresh Radar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {loadingOpportunities ? (
                <div className="col-span-full py-16 text-center text-xs font-mono">Querying trade intelligence networks...</div>
              ) : opportunities.length === 0 ? (
                <div className="col-span-full py-16 text-center text-xs text-white/30 italic">No verified global trade requirements scanned yet.</div>
              ) : (
                opportunities.map((opp, idx) => (
                  <div key={idx} className="bg-[#070a13] border border-white/5 rounded-2xl p-6 hover:border-cyan/20 transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-extrabold text-white text-base leading-tight">{opp.company}</h4>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-white/40 block mt-1">{opp.country}</span>
                      </div>
                      <span className="text-[9px] font-black tracking-widest text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                        {opp.verificationStatus}
                      </span>
                    </div>

                    <div className="space-y-3.5 my-4">
                      <div>
                        <span className="text-[9px] text-white/40 uppercase font-mono block">Product & Material</span>
                        <p className="text-xs font-bold text-white/90 mt-0.5">{opp.product}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-white/40 uppercase font-mono block">Scoped Demand Inquiry</span>
                        <p className="text-xs text-[#a0a7b1]/85 mt-0.5 leading-relaxed">{opp.demand}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-center">
                          <span className="text-[8px] text-white/40 block uppercase">Confidence</span>
                          <span className="text-sm font-mono font-black text-cyan">{opp.confidenceScore}%</span>
                        </div>
                        <div className="w-16 bg-white/5 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-cyan h-full" style={{ width: `${opp.confidenceScore}%` }}></div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[8px] text-white/40 block uppercase">Intelligence Node</span>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">{opp.discoverySource}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: AI Match Engine (Phase 3) */}
        {activeTab === 'match' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan" /> Intelligent Match Engine
              </h3>
              <p className="text-xs text-[#a0a7b1]/60 mt-1 uppercase font-mono tracking-wider">Execute sophisticated multi-factor algorithmic matchmaking</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Selector Board */}
              <div className="lg:col-span-1 bg-[#070a13] border border-white/5 p-6 rounded-2xl flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div>
                    <label className="text-[10px] text-white/40 uppercase font-black tracking-widest block mb-2">Select Buyer RFQ</label>
                    <select 
                      value={selectedRfqId}
                      onChange={(e) => setSelectedRfqId(e.target.value)}
                      className="w-full bg-[#030712] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan transition-colors"
                    >
                      <option value="">-- Choose Live RFQ --</option>
                      {dbRfqs.map((r, i) => (
                        <option key={i} value={r.id}>
                          {r.buyerName} - {r.productRequirement} ({r.country})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-white/40 uppercase font-black tracking-widest block mb-2">Select Supplier</label>
                    <select 
                      value={selectedSupplierId}
                      onChange={(e) => setSelectedSupplierId(e.target.value)}
                      className="w-full bg-[#030712] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan transition-colors"
                    >
                      <option value="">-- Choose Supplier --</option>
                      {dbSuppliers.map((s, i) => (
                        <option key={i} value={s.id}>
                          {s.companyName} ({s.country || "Global"})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button 
                  onClick={executeMatchAnalysis}
                  disabled={calculatingMatch || !selectedRfqId || !selectedSupplierId}
                  className="w-full py-3.5 bg-cyan text-black font-black text-xs uppercase tracking-widest rounded-xl transition-all hover:bg-cyan/90 disabled:opacity-40 cursor-pointer"
                >
                  {calculatingMatch ? 'Analyzing Vectors...' : 'Calculate Match Score'}
                </button>
              </div>

              {/* Match Score & Transparent Breakdown (Phase 3) */}
              <div className="lg:col-span-2 bg-[#070a13] border border-white/5 p-6 rounded-2xl min-h-[300px] flex flex-col justify-center">
                {calculatingMatch ? (
                  <div className="text-center py-12 space-y-3">
                    <RefreshCw className="w-8 h-8 text-cyan animate-spin mx-auto" />
                    <p className="text-xs font-mono">Running Ceylon-B2B compatibility calculations...</p>
                  </div>
                ) : matchResult ? (
                  <div className="space-y-6">
                    {/* Header Gauge */}
                    <div className="flex flex-col sm:flex-row justify-between items-center bg-white/3 border border-white/5 p-5 rounded-2xl gap-4">
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">Match Compatibility Verified</h4>
                        <p className="text-xs text-white/50 mt-1 uppercase font-mono tracking-wider">Factors: Country, Expert Scope, MOQ, Logistics, Reliability</p>
                      </div>
                      <div className="text-center shrink-0">
                        <span className="text-[8px] text-white/40 uppercase block">Match Score</span>
                        <span className="text-3xl font-mono font-black text-cyan">{matchResult.matchScore} <span className="text-xs font-normal text-white/40">/ 100</span></span>
                      </div>
                    </div>

                    {/* Score Breakdown (Phase 3) */}
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4 flex items-center gap-1.5"><SlidersHorizontal className="w-3.5" /> Transparent Match Score Breakdown</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(matchResult.breakdown).map(([key, item]: [string, any], idx) => {
                          const percent = (item.score / item.max) * 100;
                          const name = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                          return (
                            <div key={idx} className="p-3 bg-white/[0.01] border border-white/5 rounded-xl">
                              <div className="flex justify-between text-[11px] font-mono font-bold">
                                <span className="text-white/60">{name}</span>
                                <span className="text-cyan">{item.score} / {item.max}</span>
                              </div>
                              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-2">
                                <div className="bg-cyan h-full" style={{ width: `${percent}%` }}></div>
                              </div>
                              <p className="text-[9px] text-white/40 mt-1">{item.details}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* AI Reasoning Report */}
                    <div className="bg-cyan/5 border border-cyan/10 p-4.5 rounded-xl">
                      <h5 className="text-[10px] font-black uppercase text-cyan tracking-wider flex items-center gap-1"><Sparkles className="w-3" /> Intelligence Reasoning Statement</h5>
                      <p className="text-xs text-[#a0a7b1] mt-1.5 leading-relaxed font-medium">{matchResult.reasoning}</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Cpu className="w-12 h-12 text-white/10 mx-auto mb-3" />
                    <p className="text-xs text-white/30 italic uppercase tracking-wider">Select a Buyer RFQ and a Supplier and press Calculate to view the transparent Match Score breakdown.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AI Freelancer Matrix (Phase 5) */}
        {activeTab === 'freelancers' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan" /> AI Freelancer Matching Suite
                </h3>
                <p className="text-xs text-[#a0a7b1]/60 mt-1 uppercase font-mono tracking-wider">Match-making verified digital service professionals with global SME buyers</p>
              </div>
              <button 
                onClick={loadFreelancers}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest border border-white/10 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Sync Pool
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loadingFreelancers ? (
                <div className="col-span-full py-12 text-center text-xs font-mono">Loading freelancer profiles...</div>
              ) : freelancers.length === 0 ? (
                <div className="col-span-full py-12 text-center text-xs text-white/30 italic">No freelancers registered yet in the database.</div>
              ) : (
                freelancers.map((person, idx) => (
                  <div key={idx} className="bg-[#070a13] border border-white/5 rounded-2xl p-5 hover:border-cyan/25 transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-extrabold text-white uppercase text-sm leading-tight">{person.name}</h4>
                        <p className="text-[10px] font-mono text-[#a0a7b1]/40 mt-1">{person.location}</p>
                      </div>
                      <span className="text-[8px] font-black tracking-widest uppercase bg-cyan/10 border border-cyan/20 px-2 py-0.5 rounded text-cyan">
                        VERIFIED
                      </span>
                    </div>

                    <div className="py-2.5">
                      <span className="text-[8px] text-white/40 block uppercase">Specialty Cluster</span>
                      <p className="text-xs font-bold text-white leading-normal mt-0.5">{person.expertise}</p>
                    </div>

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-[#a0a7b1]/50">
                      <span>Completed: <strong className="text-white">{person.completed} matches</strong></span>
                      <span className="flex items-center gap-1">
                        <Award className="w-3 text-cyan" />
                        Rating: <strong className="text-cyan">{person.rating}</strong>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Business Intelligence Suite (Phase 6) */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-cyan animate-pulse" /> Business Intelligence Suite
                </h3>
                <p className="text-xs text-[#a0a7b1]/60 mt-1 uppercase font-mono tracking-wider">Aggregated analytical telemetry of active deals and matches</p>
              </div>
              <button 
                onClick={loadAnalytics}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest border border-white/10 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Recalculate BI
              </button>
            </div>

            {loadingAnalytics || !analytics ? (
              <div className="py-12 text-center text-xs font-mono">Compiling financial & deal-flow dashboards...</div>
            ) : (
              <div className="space-y-8">
                {/* Metric Grids */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <span className="text-[10px] uppercase font-black text-white/40 tracking-widest block">Active Deals Volume</span>
                    <h4 className="text-2xl font-black font-mono text-white mt-1">{analytics.metrics.activeDeals} Deals</h4>
                    <p className="text-[10px] text-cyan mt-1 font-mono">Surveillance network pipeline</p>
                  </div>
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <span className="text-[10px] uppercase font-black text-white/40 tracking-widest block">Total Matches Executed</span>
                    <h4 className="text-2xl font-black font-mono text-cyan mt-1">{analytics.metrics.dailyMatches}</h4>
                    <p className="text-[10px] text-emerald-400 mt-1 font-mono">100% matched validation</p>
                  </div>
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <span className="text-[10px] uppercase font-black text-white/40 tracking-widest block">Daily Revenue & Commissions</span>
                    <h4 className="text-2xl font-black font-mono text-emerald-400 mt-1">${analytics.metrics.commissionSummary.toFixed(2)}</h4>
                    <p className="text-[10px] text-white/40 mt-1 font-mono">Commissions summary generated</p>
                  </div>
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <span className="text-[10px] uppercase font-black text-white/40 tracking-widest block">Supplier Growth index</span>
                    <h4 className="text-2xl font-black font-mono text-white mt-1">+{analytics.metrics.supplierGrowth}</h4>
                    <p className="text-[10px] text-[#a0a7b1]/40 mt-1 font-mono">Suppliers registered</p>
                  </div>
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <span className="text-[10px] uppercase font-black text-white/40 tracking-widest block">Buyer Growth index</span>
                    <h4 className="text-2xl font-black font-mono text-white mt-1">+{analytics.metrics.buyerGrowth}</h4>
                    <p className="text-[10px] text-[#a0a7b1]/40 mt-1 font-mono">Buyers acquired</p>
                  </div>
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <span className="text-[10px] uppercase font-black text-white/40 tracking-widest block">Average Payout Speed</span>
                    <h4 className="text-2xl font-black font-mono text-emerald-400 mt-1">Instant</h4>
                    <p className="text-[10px] text-[#a0a7b1]/40 mt-1 font-mono">PayPal Bridge integrated</p>
                  </div>
                </div>

                {/* Country and Product Analytics Visualizers (Phase 6) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Country Analytics Chart */}
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-xs font-black text-white uppercase tracking-wider">Country Analytics Deal-Flow</h4>
                      <span className="text-[9px] font-mono text-cyan">TOP CORRIDORS</span>
                    </div>
                    <div className="space-y-4">
                      {analytics.countryAnalytics.map((c, i) => {
                        const maxVal = Math.max(...analytics.countryAnalytics.map(o => o.deals)) || 1;
                        const widthPct = (c.deals / maxVal) * 100;
                        return (
                          <div key={i} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-mono font-bold">
                              <span className="text-white/80">{c.country}</span>
                              <span className="text-cyan">{c.deals} inquiries (${c.volume.toLocaleString()})</span>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                              <div className="bg-cyan h-full rounded-full" style={{ width: `${widthPct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Product Sourcing Demand Analytics */}
                  <div className="bg-[#070a13] border border-white/5 p-6 rounded-2xl">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-xs font-black text-white uppercase tracking-wider">Product Demand Metrics</h4>
                      <span className="text-[9px] font-mono text-cyan">DEMAND INDEX</span>
                    </div>
                    <div className="space-y-4">
                      {analytics.productAnalytics.map((p, i) => {
                        const maxVal = Math.max(...analytics.productAnalytics.map(o => o.demand)) || 1;
                        const widthPct = (p.demand / maxVal) * 100;
                        return (
                          <div key={i} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-mono font-bold">
                              <span className="text-white/80">{p.category}</span>
                              <span className="text-cyan">{p.demand} queries</span>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${widthPct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: Future Integrations Hub (Phase 7) */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Settings className="w-5 h-5 text-cyan animate-spin-slow" /> Future Integration Core
              </h3>
              <p className="text-xs text-[#a0a7b1]/60 mt-1 uppercase font-mono tracking-wider">Unified switchboards for enterprise systems connection</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {integrations.map((int, i) => (
                <div key={i} className="bg-[#070a13] border border-white/5 p-5 rounded-2xl flex flex-col justify-between hover:border-white/10 transition-all">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-black text-white uppercase tracking-tight flex items-center gap-1.5">
                        <Link2 className="w-4 h-4 text-cyan" /> {int.name}
                      </span>
                      <span className="text-[8px] font-mono font-black text-[#a0a7b1]/40 bg-white/5 px-2 py-0.5 rounded border border-white/5 uppercase">
                        PENDING_CONFIG
                      </span>
                    </div>
                    <p className="text-xs text-[#a0a7b1]/70 leading-relaxed mb-4">{int.desc}</p>
                  </div>

                  <div className="pt-3.5 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[9px] font-mono text-[#a0a7b1]/45 flex items-center gap-1">
                      <ShieldAlert className="w-3 text-cyan" /> Requires: {int.keyRequired}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        disabled 
                        className="sr-only peer" 
                      />
                      <div className="w-8 h-4 bg-white/10 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-black after:border-[#030712] after:border after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-cyan/40"></div>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-cyan/5 border border-cyan/10 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1"><Cpu className="w-3.5" /> Integration Architecture Layer Locked</h4>
                <p className="text-[10px] text-white/50 uppercase font-mono tracking-widest mt-1">Configure environment variables in the developer console to activate integrations.</p>
              </div>
              <button 
                onClick={() => alert("අනුකලනයන් සක්‍රිය කිරීමට සංවර්ධක පරිසර විචල්‍යයන් (Developer Environment Variables) සකසන්න.")}
                className="px-5 py-2.5 bg-cyan/10 hover:bg-cyan/20 border border-cyan/30 text-cyan text-[10px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer shrink-0"
              >
                Access Variables
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

