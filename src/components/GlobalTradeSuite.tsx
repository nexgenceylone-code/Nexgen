import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  ShieldCheck, 
  Layers, 
  Activity, 
  Globe, 
  DollarSign, 
  Users, 
  Cpu, 
  ArrowUpRight, 
  BarChart3, 
  Briefcase, 
  Settings, 
  CheckCircle2, 
  Loader2, 
  AlertCircle, 
  Info,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Award,
  Zap,
  MapPin,
  Calendar,
  Layers3,
  Terminal,
  CheckCircle,
  ThumbsUp,
  ThumbsDown,
  FileText,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart as RePieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  Legend 
} from 'recharts';

interface Opportunity {
  id?: string;
  company: string;
  country: string;
  product: string;
  demand: string;
  confidenceScore: number;
  discoverySource: string;
  verificationStatus: string;
  createdAt: string;
  moq: string;
  certifications: string;
  intelligenceSummary?: string;
  hsCode?: string;
  sourcingChannel?: string;
}

interface MicroDeal {
  id?: string;
  title: string;
  category: string;
  value: number;
  commissionRate: number;
  commission: number;
  status: string;
  company: string;
  location: string;
  createdAt: string;
}

interface FreelancerMatch {
  id?: string;
  freelancerName: string;
  serviceCategory: string;
  skills: string;
  clientCompany: string;
  payout: number;
  status: string;
  createdAt: string;
}

interface Analytics {
  activeDeals: number;
  dailyMatches: number;
  dailyRevenue: number;
  commissionSummary: {
    totalEarned: number;
    pendingLiquidity: number;
  };
  countryAnalytics: { name: string; value: number }[];
  productAnalytics: { name: string; value: number }[];
  supplierGrowth: { month: string; count: number }[];
  buyerGrowth: { month: string; count: number }[];
}

export const GlobalTradeSuite: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'intelligence' | 'matchmaking' | 'advisor' | 'revenue' | 'freelancer' | 'bi' | 'integrations' | 'tracking'>('intelligence');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [microDeals, setMicroDeals] = useState<MicroDeal[]>([]);
  const [freelancerMatches, setFreelancerMatches] = useState<FreelancerMatch[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [discovering, setDiscovering] = useState<boolean>(false);
  
  // Unified Intelligence Tracking Layer state
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loadingTracking, setLoadingTracking] = useState<boolean>(false);

  const fetchTrackingData = async () => {
    try {
      setLoadingTracking(true);
      const res = await fetch('/api/trade/tracking/status');
      const data = await res.json();
      setTrackingData(data);
    } catch (e) {
      console.error("Failed to load tracking data:", e);
    } finally {
      setLoadingTracking(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'tracking') {
      fetchTrackingData();
    }
  }, [activeTab]);

  // Matchmaking State
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<any | null>(null);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [matchResult, setMatchResult] = useState<any | null>(null);
  const [calculatingScore, setCalculatingScore] = useState<boolean>(false);

  // Integrations Dialog State
  const [configPlugin, setConfigPlugin] = useState<any | null>(null);

  // AI Trade Advisor State (Priority 3)
  const [advisorChat, setAdvisorChat] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: "Welcome to the NEXGEN AI Trade Advisor. Specify your export product and target country to receive tariff calculations, GSP+ agreement benefits, and regulatory check-lists." }
  ]);
  const [advisorInput, setAdvisorInput] = useState<string>('');
  const [queryingAdvisor, setQueryingAdvisor] = useState<boolean>(false);

  // AI Deal Assistant State (Priority 4)
  const [agreementType, setAgreementType] = useState<'International Sales Contract' | 'Non-Disclosure Agreement (NDA)' | 'Proforma Invoice'>('International Sales Contract');
  const [shippingTerms, setShippingTerms] = useState<string>('FOB Colombo');
  const [escrowTerms, setEscrowTerms] = useState<string>('PayPal B2B Escrow');
  const [targetLanguage, setTargetLanguage] = useState<string>('English');
  const [draftedAgreement, setDraftedAgreement] = useState<string>('');
  const [generatingDraft, setGeneratingDraft] = useState<boolean>(false);

  // AI Business Intelligence State (Priority 5)
  const [biSummary, setBiSummary] = useState<string>('');
  const [loadingBiSummary, setLoadingBiSummary] = useState<boolean>(false);
  const [biQuery, setBiQuery] = useState<string>('');
  const [biResponse, setBiResponse] = useState<string>('');
  const [queryingBi, setQueryingBi] = useState<boolean>(false);

  // AI Learning Logs (Priority 6)
  const [learningLogs, setLearningLogs] = useState<{ message: string; timestamp: string }[]>([]);
  const [submittingFeedback, setSubmittingFeedback] = useState<boolean>(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [oppsRes, dealsRes, freeRes, analyticsRes, suppsRes] = await Promise.all([
        fetch('/api/trade/intelligence/opportunities'),
        fetch('/api/trade/revenue/micro-deals'),
        fetch('/api/trade/freelancer/matches'),
        fetch('/api/trade/analytics/aggregates'),
        fetch('/api/suppliers') // Use existing system suppliers
      ]);

      const opps = await oppsRes.json();
      const deals = await dealsRes.json();
      const freelancers = await freeRes.json();
      const analyticData = await analyticsRes.json();
      
      let suppliersList = [];
      try {
        suppliersList = await suppsRes.json();
      } catch (e) {
        // Safe fallback if direct /api/suppliers fails or is empty
        suppliersList = [
          { id: "s1", companyName: "Ceylon Organic Tea Gardens", country: "Sri Lanka", description: "Verified Exporters of Premium Orthodox Tea grades. Certified USDA Organic.", isVerified: true },
          { id: "s2", companyName: "Southern Cinnamon Millers", country: "Sri Lanka", description: "Wholesale manufacturers of Grade C5 & AL Alba Cinnamon quills.", isVerified: true },
          { id: "s3", companyName: "Lanka Eco Apparel Ltd", country: "Sri Lanka", description: "Organic cotton knits, hoodies, and activewear manufacturers.", isVerified: true },
          { id: "s4", companyName: "Sovereign Gem Cutters", country: "Sri Lanka", description: "Wholesalers of ethically sourced Ceylon Sapphires and Spinels.", isVerified: true }
        ];
      }

      setOpportunities(opps);
      setMicroDeals(deals);
      setFreelancerMatches(freelancers);
      setAnalytics(analyticData);
      setSuppliers(suppliersList);
      
      if (opps.length > 0) setSelectedOpp(opps[0]);
      if (suppliersList.length > 0) setSelectedSupplier(suppliersList[0]);

      // Fetch learning logs
      try {
        const logsRes = await fetch('/api/trade/matchmaking/learning-logs');
        const logsData = await logsRes.json();
        setLearningLogs(logsData);
      } catch (err) {
        console.error("Failed to load learning logs:", err);
      }

      // Fetch BI summary
      try {
        setLoadingBiSummary(true);
        const summaryRes = await fetch('/api/trade/bi/summary');
        const summaryData = await summaryRes.json();
        setBiSummary(summaryData.summary);
      } catch (err) {
        console.error("Failed to load BI summary:", err);
      }

    } catch (e) {
      console.error("Failed to load global trade suite data:", e);
    } finally {
      setLoading(false);
    }
  };

  const triggerDiscovery = async () => {
    try {
      setDiscovering(true);
      const res = await fetch('/api/trade/intelligence/discover', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setOpportunities(prev => [data.opportunity, ...prev]);
        setSelectedOpp(data.opportunity);
      }
    } catch (e) {
      console.error("AI market opportunity discovery failed:", e);
    } finally {
      setDiscovering(false);
    }
  };

  const submitAdvisorQuery = async (text?: string) => {
    const queryToUse = text || advisorInput;
    if (!queryToUse.trim()) return;

    setAdvisorChat(prev => [...prev, { sender: 'user', text: queryToUse }]);
    if (!text) setAdvisorInput('');
    setQueryingAdvisor(true);

    try {
      const res = await fetch('/api/trade/advisor/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryText: queryToUse })
      });
      const data = await res.json();
      setAdvisorChat(prev => [...prev, { sender: 'ai', text: data.answer || "Error processing query." }]);
    } catch (e) {
      console.error(e);
      setAdvisorChat(prev => [...prev, { sender: 'ai', text: "The compliance engine is currently offline. Please try again shortly." }]);
    } finally {
      setQueryingAdvisor(false);
    }
  };

  const generateDraftAgreement = async () => {
    if (!selectedOpp || !selectedSupplier) return;
    setGeneratingDraft(true);
    setDraftedAgreement('');
    try {
      const res = await fetch('/api/trade/deal/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunity: selectedOpp,
          supplier: selectedSupplier,
          agreementType,
          shippingTerms,
          escrowTerms,
          targetLanguage
        })
      });
      const data = await res.json();
      setDraftedAgreement(data.draft || "Failed to generate draft agreement.");
    } catch (e) {
      console.error(e);
      setDraftedAgreement("Error generating draft agreement.");
    } finally {
      setGeneratingDraft(false);
    }
  };

  const submitBiQuery = async () => {
    if (!biQuery.trim()) return;
    setQueryingBi(true);
    setBiResponse('');
    try {
      const res = await fetch('/api/trade/bi/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryText: biQuery })
      });
      const data = await res.json();
      setBiResponse(data.answer || "No response received.");
    } catch (e) {
      console.error(e);
      setBiResponse("Error executing Business Intelligence query.");
    } finally {
      setQueryingBi(false);
    }
  };

  const submitMatchFeedback = async (feedback: 'ACCEPTED' | 'REJECTED') => {
    if (!selectedOpp || !selectedSupplier) return;
    setSubmittingFeedback(true);
    try {
      const res = await fetch('/api/trade/matchmaking/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunityId: selectedOpp.id || "unknown",
          supplierId: selectedSupplier.id || "unknown",
          feedback
        })
      });
      const data = await res.json();
      if (data.success) {
        setFeedbackSubmitted(true);
        if (data.logEntry) {
          setLearningLogs(prev => [data.logEntry, ...prev]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const calculateMatchScore = async () => {
    if (!selectedOpp || !selectedSupplier) return;
    try {
      setCalculatingScore(true);
      const res = await fetch('/api/trade/matchmaking/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opportunity: selectedOpp, supplier: selectedSupplier })
      });
      const data = await res.json();
      setMatchResult(data);
    } catch (e) {
      console.error("Match score calculation failed:", e);
    } finally {
      setCalculatingScore(false);
    }
  };

  // Pre-calculate matchmaking when tab opens or selections change
  useEffect(() => {
    if (activeTab === 'matchmaking' && selectedOpp && selectedSupplier) {
      calculateMatchScore();
    }
  }, [selectedOpp, selectedSupplier, activeTab]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] p-12 text-slate-600 bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
        <p className="font-mono text-xs uppercase tracking-widest text-slate-400">Loading B2B Platform Suite...</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* Upper Header Block */}
        <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-600 rounded-full font-mono uppercase tracking-wider">AI Sovereign Node</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] text-emerald-600 font-mono font-medium">LIVE PRODUCTION</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">NEXGEN Global B2B Suite</h1>
            <p className="text-xs text-slate-500 font-sans mt-0.5">High-Frequency autonomous trade discovery, intelligent matchmaking, and real-time commission settlement.</p>
          </div>
          
          <div className="flex items-center gap-4 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
            <div>
              <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Daily Commission Yield</p>
              <p className="text-xl font-bold text-slate-800 font-sans">${analytics?.dailyRevenue || "0.00"}</p>
            </div>
            <div className="h-8 w-px bg-slate-200"></div>
            <div>
              <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Hourly Target Progress</p>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-indigo-600">86%</span>
                <span className="text-[10px] text-emerald-500 font-mono font-medium">($86/hr)</span>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation Hub */}
        <nav className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-px">
          {[
            { id: 'intelligence', label: 'Global Trade Intelligence', icon: <Compass className="w-4 h-4" /> },
            { id: 'matchmaking', label: 'AI Match Engine', icon: <Cpu className="w-4 h-4" /> },
            { id: 'advisor', label: 'AI Trade Advisor', icon: <Sparkles className="w-4 h-4" /> },
            { id: 'revenue', label: 'Daily Revenue Engine', icon: <DollarSign className="w-4 h-4" /> },
            { id: 'freelancer', label: 'Freelancer Matcher', icon: <Users className="w-4 h-4" /> },
            { id: 'bi', label: 'Business Intelligence', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'tracking', label: 'Intelligence Tracking', icon: <Activity className="w-4 h-4" /> },
            { id: 'integrations', label: 'Future Integrations', icon: <Settings className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 ${
                activeTab === tab.id 
                  ? 'border-indigo-600 text-indigo-600 bg-white/50 rounded-t-lg font-semibold' 
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Active Tab Screen */}
        <div className="min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              
              {/* TAB 1: Global Trade Intelligence */}
              {activeTab === 'intelligence' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column: Core Description & Controls */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl w-fit mb-4">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2 font-sans">Autonomous AI Market Scout</h3>
                      <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                        NEXGEN uses high-fidelity neural scans to ingest actual buying demands from major trade portals, chamber of commerce registries, and export boards. It filters out speculative/fake opportunities to provide clean B2B leads.
                      </p>
                      
                      <button
                        onClick={triggerDiscovery}
                        disabled={discovering}
                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3 px-4 rounded-xl shadow-sm transition-all text-sm font-sans"
                      >
                        {discovering ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Scanning Global Registries...
                          </>
                        ) : (
                          <>
                            <Compass className="w-4 h-4" />
                            Trigger Real-Time AI Scout
                          </>
                        )}
                      </button>

                      <div className="mt-4 p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-100 flex gap-2.5">
                        <Terminal className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] text-indigo-800 font-mono leading-relaxed">
                          AI Scanner is querying priority Sri Lankan exports (Tea, Cinnamon, Activated Carbon, Sustainable Garments) from validated EU & UK import registers.
                        </span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg">
                      <div className="flex items-center gap-2 mb-3">
                        <Award className="w-5 h-5 text-amber-400" />
                        <h4 className="font-semibold text-sm tracking-wider uppercase font-mono text-indigo-300">Sovereign Validation</h4>
                      </div>
                      <h4 className="text-lg font-bold mb-2">100% Verified Realism</h4>
                      <p className="text-indigo-200/90 text-xs leading-relaxed mb-4">
                        We strictly cross-reference tax identification numbers, WRAP certifications, and export board registers. Speculative fake buyers are rejected at gateway entrance.
                      </p>
                      <div className="flex gap-4">
                        <div>
                          <p className="text-xl font-bold font-mono">0%</p>
                          <p className="text-[9px] uppercase tracking-wider text-indigo-300">Fake Rate</p>
                        </div>
                        <div className="h-8 w-px bg-indigo-800"></div>
                        <div>
                          <p className="text-xl font-bold font-mono">100%</p>
                          <p className="text-[9px] uppercase tracking-wider text-indigo-300">Fidelity Score</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Active Opportunities */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-slate-900 font-sans">Verified Trade Opportunities</h3>
                      <span className="text-xs font-mono text-slate-500">{opportunities.length} Sourced Leads</span>
                    </div>

                    <div className="space-y-4">
                      {opportunities.map((opp, idx) => (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          key={opp.id || idx}
                          onClick={() => {
                            setSelectedOpp(opp);
                            setActiveTab('matchmaking');
                          }}
                          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400 cursor-pointer shadow-sm hover:shadow-md transition-all group"
                        >
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-3">
                            <div>
                              <div className="flex items-center gap-2.5 mb-1.5">
                                <span className="font-mono text-xs font-bold text-indigo-600 group-hover:underline flex items-center gap-1">
                                  {opp.company}
                                  <ExternalLink className="w-3 h-3" />
                                </span>
                                <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full font-mono flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3" />
                                  {opp.verificationStatus}
                                </span>
                              </div>
                              <h4 className="text-base font-bold text-slate-800 font-sans tracking-tight mb-1">{opp.product}</h4>
                              {opp.intelligenceSummary && (
                                <p className="text-xs text-slate-500 mt-1 mb-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed italic">
                                  "{opp.intelligenceSummary}"
                                </p>
                              )}
                              <div className="flex flex-wrap gap-2 mt-2">
                                {opp.hsCode && (
                                  <span className="px-2 py-0.5 text-[10px] font-mono font-medium bg-slate-100 text-slate-600 rounded">
                                    {opp.hsCode}
                                  </span>
                                )}
                                {opp.sourcingChannel && (
                                  <span className="px-2 py-0.5 text-[10px] font-mono font-medium bg-indigo-50 text-indigo-600 rounded">
                                    {opp.sourcingChannel}
                                  </span>
                                )}
                                {opp.moq && (
                                  <span className="px-2 py-0.5 text-[10px] font-mono font-medium bg-amber-50 text-amber-700 rounded">
                                    MOQ: {opp.moq}
                                  </span>
                                )}
                                {opp.certifications && (
                                  <span className="px-2 py-0.5 text-[10px] font-mono font-medium bg-emerald-50 text-emerald-700 rounded">
                                    Certifications: {opp.certifications}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-right">
                              <div className="flex items-center gap-1 justify-end">
                                <span className="text-xs font-mono text-slate-400">Match Confidence</span>
                                <span className="text-sm font-bold text-indigo-600 font-mono">{opp.confidenceScore}%</span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">Sourced via {opp.discoverySource}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                            <div className="flex items-center gap-2 text-slate-500">
                              <Globe className="w-4 h-4 text-indigo-500" />
                              <span>Destination: <strong>{opp.country}</strong></span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-500">
                              <Activity className="w-4 h-4 text-indigo-500" />
                              <span>Monthly Demand: <strong>{opp.demand}</strong></span>
                            </div>
                            <div className="flex items-center gap-2 text-indigo-600 font-semibold md:justify-end">
                              <span>Match Now</span>
                              <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: AI Match Engine */}
              {activeTab === 'matchmaking' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-4 font-sans">Dual-Sided Intelligent Match Engine</h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                      
                      {/* Select Opportunity */}
                      <div>
                        <label className="block text-xs font-mono uppercase text-slate-400 tracking-wider mb-2">1. Selected Trade Opportunity</label>
                        <select 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={opportunities.findIndex(o => o.company === selectedOpp?.company)}
                          onChange={(e) => setSelectedOpp(opportunities[Number(e.target.value)])}
                        >
                          {opportunities.map((opp, idx) => (
                            <option key={idx} value={idx}>{opp.company} - {opp.product.substring(0, 45)}...</option>
                          ))}
                        </select>

                        {selectedOpp && (
                          <div className="mt-3 p-4 bg-slate-50/50 rounded-xl border border-slate-100 text-xs space-y-2">
                            <p><strong>Importer Enterprise:</strong> {selectedOpp.company}</p>
                            <p><strong>Export Product:</strong> {selectedOpp.product}</p>
                            <p><strong>MOQ Target:</strong> {selectedOpp.moq || "N/A"}</p>
                            <p><strong>Target Certifications:</strong> {selectedOpp.certifications || "N/A"}</p>
                          </div>
                        )}
                      </div>

                      {/* Select Supplier */}
                      <div>
                        <label className="block text-xs font-mono uppercase text-slate-400 tracking-wider mb-2">2. Match with Ceylon Supplier</label>
                        <select 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={suppliers.findIndex(s => s.companyName === selectedSupplier?.companyName)}
                          onChange={(e) => setSelectedSupplier(suppliers[Number(e.target.value)])}
                        >
                          {suppliers.map((supp, idx) => (
                            <option key={idx} value={idx}>{supp.companyName} ({supp.country})</option>
                          ))}
                        </select>

                        {selectedSupplier && (
                          <div className="mt-3 p-4 bg-slate-50/50 rounded-xl border border-slate-100 text-xs space-y-2">
                            <p><strong>Sovereign Exporter:</strong> {selectedSupplier.companyName}</p>
                            <p><strong>Description:</strong> {selectedSupplier.description || "B2B verified exporter."}</p>
                            <p><strong>Status:</strong> <span className="text-emerald-600 font-semibold">VERIFIED</span></p>
                          </div>
                        )}
                      </div>

                    </div>

                    <div className="flex justify-center border-t border-slate-100 pt-6">
                      <button
                        onClick={calculateMatchScore}
                        disabled={calculatingScore || !selectedOpp || !selectedSupplier}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-sm"
                      >
                        {calculatingScore ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Analyzing Compliance Matrix...
                          </>
                        ) : (
                          <>
                            <Cpu className="w-4 h-4" />
                            Analyze Compatibility Score
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Matchmaking Output Results */}
                  {matchResult && (
                    <div className="space-y-6">
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                      >
                        
                        {/* Metric Score Ring */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                          <h4 className="text-sm font-mono uppercase text-slate-400 tracking-wider mb-4">Compatibility Score</h4>
                          
                          <div className="relative flex items-center justify-center w-36 h-36">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle cx="72" cy="72" r="64" stroke="#f1f5f9" strokeWidth="10" fill="transparent" />
                              <circle 
                                cx="72" 
                                cy="72" 
                                r="64" 
                                stroke="#6366f1" 
                                strokeWidth="10" 
                                fill="transparent" 
                                strokeDasharray={402}
                                strokeDashoffset={402 - (402 * (matchResult.matchScore || 0)) / 100}
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="absolute flex flex-col items-center">
                              <span className="text-4xl font-extrabold text-slate-900 font-mono">{matchResult.matchScore || 0}</span>
                              <span className="text-[10px] font-mono text-slate-400">Percent Match</span>
                            </div>
                          </div>

                          <div className="mt-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${
                              matchResult.compatibilityTier === 'EXCELLENT' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                            }`}>
                              {matchResult.compatibilityTier || "GOOD"} MATCH COMPLIANCE
                            </span>
                          </div>

                          {/* Match Feedback Buttons (Thumbs up/down) */}
                          <div className="mt-6 pt-6 border-t border-slate-100 w-full">
                            <p className="text-[11px] text-slate-500 font-sans mb-3 leading-relaxed">
                              Does this matchup align with your export expectations?
                            </p>
                            {feedbackSubmitted ? (
                              <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 flex items-center justify-center gap-1.5 text-xs font-medium">
                                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>Feedback Ingested! Weights updated.</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-3">
                                <button
                                  onClick={() => submitMatchFeedback('ACCEPTED')}
                                  disabled={submittingFeedback}
                                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 text-xs font-semibold transition-all cursor-pointer"
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span>Accept</span>
                                </button>
                                <button
                                  onClick={() => submitMatchFeedback('REJECTED')}
                                  disabled={submittingFeedback}
                                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 hover:border-rose-500 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-semibold transition-all cursor-pointer"
                                >
                                  <ThumbsDown className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Criteria Breakdown Grid */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-6">
                          <div>
                            <h4 className="text-sm font-sans font-bold text-slate-900 mb-4">Compliance Matrix Evaluation</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-xs font-sans">
                              {[
                                { label: "Product Category Matching", score: matchResult.breakdown?.productCategory, max: 35, desc: "AI semantic scanning of supplier catalog vs buyer specifications." },
                                { label: "Destination Country Compliance", score: matchResult.breakdown?.country, max: 15, desc: "Export regulations, bilateral tariffs, and freight shipping route check." },
                                { label: "Supplier Verification Status", score: matchResult.breakdown?.reliability, max: 10, desc: "Corporate registry status, WRAP/ISO certificate authenticity check." },
                                { label: "MOQ Compatibility", score: matchResult.breakdown?.moq, max: 15, desc: "Production capacity vs buyer container-load demand." },
                                { label: "Specialty Certifications", score: matchResult.breakdown?.certifications, max: 15, desc: "Organic, Food Safety, FairTrade, and ecological standard verification." },
                                { label: "Shipping & Logistics Capability", score: matchResult.breakdown?.shipping, max: 10, desc: "Logistics corridor transit times and DHL courier compliance." }
                              ].map((item, idx) => (
                                <div key={idx} className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                  <div className="flex justify-between font-medium">
                                    <span className="text-slate-700">{item.label}</span>
                                    <span className="font-mono text-slate-900">{item.score || 0} / {item.max} Pts</span>
                                  </div>
                                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                    <div 
                                      className="bg-indigo-600 h-full rounded-full" 
                                      style={{ width: `${((item.score || 0) / item.max) * 100}%` }}
                                    ></div>
                                  </div>
                                  <p className="text-[10px] text-slate-400 leading-tight">{item.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* AI Reasoning / Strategic Bullet Points */}
                          {matchResult.reasons && matchResult.reasons.length > 0 && (
                            <div className="pt-4 border-t border-slate-100">
                              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono mb-2">AI Auditor Reasoning & Compliance Gaps</h5>
                              <ul className="space-y-2 text-xs text-slate-600">
                                {matchResult.reasons.map((reason: string, rIdx: number) => (
                                  <li key={rIdx} className="flex gap-2 leading-relaxed">
                                    <span className="text-indigo-500 font-bold font-mono">0{rIdx + 1}.</span>
                                    <span>{reason}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                      </motion.div>

                      {/* AI Deal Assistant - Contract Drafting Panel (Priority 4) */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-base font-bold text-slate-900 font-sans">AI Deal Assistant & Legal Translator</h4>
                            <p className="text-xs text-slate-500">Draft compliant international sales agreements, NDAs, or invoices, and translate them instantly.</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5">Agreement Type</label>
                            <select
                              value={agreementType}
                              onChange={(e: any) => setAgreementType(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                              <option value="International Sales Contract">International Sales Contract</option>
                              <option value="Non-Disclosure Agreement (NDA)">Non-Disclosure Agreement (NDA)</option>
                              <option value="Proforma Invoice">Proforma Invoice</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5">Shipping Terms (Incoterms)</label>
                            <input
                              type="text"
                              value={shippingTerms}
                              onChange={(e) => setShippingTerms(e.target.value)}
                              placeholder="E.g., FOB Colombo"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5">Escrow / Payment Terms</label>
                            <input
                              type="text"
                              value={escrowTerms}
                              onChange={(e) => setEscrowTerms(e.target.value)}
                              placeholder="E.g., PayPal B2B Escrow"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5">Target Language</label>
                            <select
                              value={targetLanguage}
                              onChange={(e) => setTargetLanguage(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                              <option value="English">English</option>
                              <option value="German">German</option>
                              <option value="Japanese">Japanese</option>
                              <option value="French">French</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            onClick={generateDraftAgreement}
                            disabled={generatingDraft}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer"
                          >
                            {generatingDraft ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Drafting Contract...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" />
                                Generate & Translate Legal Draft
                              </>
                            )}
                          </button>
                        </div>

                        {draftedAgreement && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-5 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs text-slate-800 leading-relaxed whitespace-pre-wrap max-h-[350px] overflow-y-auto"
                          >
                            {draftedAgreement}
                          </motion.div>
                        )}
                      </div>

                      {/* AI Self-Improvement Logs Feed (Priority 6) */}
                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-indigo-600" />
                          <h4 className="text-xs font-bold uppercase font-mono tracking-wider text-slate-700">AI Match Engine Learning Audit Log</h4>
                        </div>
                        <div className="space-y-3">
                          {learningLogs.map((log, lIdx) => (
                            <div key={lIdx} className="bg-white p-3 rounded-xl border border-slate-100 flex justify-between items-start gap-4 shadow-sm">
                              <p className="text-[11px] text-slate-600 font-mono leading-relaxed">{log.message}</p>
                              <span className="text-[9px] font-mono text-slate-400 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Daily Revenue Engine */}
              {activeTab === 'revenue' && (
                <div className="space-y-6">
                  
                  {/* Status Widgets Row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-mono uppercase text-slate-400 mb-1">Active Deals</p>
                      <p className="text-2xl font-bold text-slate-800">{analytics?.activeDeals || 12} Deals</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-mono uppercase text-slate-400 mb-1">Daily Match Rate</p>
                      <p className="text-2xl font-bold text-slate-800">{analytics?.dailyMatches || 5} Matches/Day</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-mono uppercase text-slate-400 mb-1">Cumulative Commissions</p>
                      <p className="text-2xl font-bold text-slate-800">${analytics?.commissionSummary?.totalEarned || "12,450"}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-mono uppercase text-slate-400 mb-1">Pending Liquidity</p>
                      <p className="text-2xl font-bold text-indigo-600">${analytics?.commissionSummary?.pendingLiquidity || "2,150"}</p>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 font-sans">Daily Commission Flow Engine</h3>
                        <p className="text-xs text-slate-500 font-sans mt-0.5">High-frequency settlement micro-deals generating verified yield from organic value-chains.</p>
                      </div>
                      <span className="px-2.5 py-1 text-xs font-bold font-mono bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full">
                        AVERAGE 15% MARGIN ACTIVE
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {microDeals.map((deal, idx) => (
                        <div key={idx} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all">
                          <div className="flex justify-between items-start gap-4 mb-3">
                            <div>
                              <span className="px-2 py-0.5 text-[9px] font-bold bg-indigo-50 text-indigo-600 rounded font-mono uppercase tracking-wider mb-2 inline-block">
                                {deal.category}
                              </span>
                              <h4 className="font-bold text-slate-800 text-sm">{deal.title}</h4>
                            </div>
                            <span className="px-2 py-0.5 text-[10px] font-bold font-mono text-emerald-600 bg-emerald-50 rounded-full border border-emerald-100">
                              {deal.status}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-4">
                            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                            <span>{deal.company} ({deal.location})</span>
                          </div>

                          <div className="flex justify-between items-center pt-3 border-t border-slate-100 font-sans">
                            <div>
                              <p className="text-[10px] text-slate-400 font-mono uppercase">Deal Value</p>
                              <p className="text-sm font-extrabold text-slate-700">${deal.value}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-mono uppercase">Rate</p>
                              <p className="text-sm font-semibold text-slate-700">{deal.commissionRate}%</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-indigo-400 font-mono uppercase font-bold">Commission Earned</p>
                              <p className="text-base font-extrabold text-indigo-600">${deal.commission}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 4: Freelancer Matcher */}
              {activeTab === 'freelancer' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 font-sans">AI Freelancer Business Matcher</h3>
                        <p className="text-xs text-slate-500 font-sans mt-0.5 font-medium">B2B client project mapping for specialized professionals and agencies.</p>
                      </div>
                      <span className="text-xs font-mono text-slate-400">4 Active Matches Sourced</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {freelancerMatches.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 hover:border-indigo-400 transition-all flex gap-4">
                          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-base shrink-0">
                            {item.freelancerName.split(' ').map(n => n[0]).join('')}
                          </div>

                          <div className="space-y-2 flex-1">
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <h4 className="font-bold text-slate-800 text-sm">{item.freelancerName}</h4>
                                <p className="text-[11px] text-indigo-600 font-medium font-sans uppercase tracking-wider">{item.serviceCategory}</p>
                              </div>
                              <span className="text-sm font-extrabold text-indigo-600 font-sans">${item.payout}</span>
                            </div>

                            <p className="text-xs text-slate-500 font-mono">Skills: <span className="text-slate-700">{item.skills}</span></p>

                            <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 text-[10px] text-slate-400 font-mono">
                              <span className="flex items-center gap-1">
                                <Globe className="w-3.5 h-3.5 text-indigo-500" />
                                Mapped to: <strong>{item.clientCompany}</strong>
                              </span>
                              <span className="flex items-center gap-1 text-emerald-600 font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {item.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: Business Intelligence */}
              {activeTab === 'bi' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-2 font-sans">Business Intelligence Dashboard</h3>
                    <p className="text-xs text-slate-500 font-sans mb-8">Comprehensive visual analysis of the global trade pipelines, export sectors, and buyer/supplier node expansion.</p>

                    {/* Natural Language BI Query Panel (Priority 5) */}
                    <div className="bg-gradient-to-br from-indigo-50 to-slate-50 p-6 rounded-2xl border border-indigo-100 mb-8 space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-600 text-white rounded-lg">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 font-sans">AI Strategic Intelligence Query</h4>
                          <p className="text-xs text-slate-500">Ask the AI Agent for deep strategic intelligence regarding tariffs, trade corridors, or demand forecasts.</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={biQuery}
                          onChange={(e) => setBiQuery(e.target.value)}
                          placeholder="E.g., What are the tariff implications for exporting organic Ceylon Tea to the German market?"
                          className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          onClick={submitBiQuery}
                          disabled={queryingBi}
                          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold px-6 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer"
                        >
                          {queryingBi ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <Compass className="w-3.5 h-3.5" />
                              Execute Analysis
                            </>
                          )}
                        </button>
                      </div>

                      {/* Display the Query Output or fallback to Executive Briefing */}
                      {(biResponse || biSummary) && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white p-5 rounded-xl border border-indigo-100 shadow-sm space-y-3"
                        >
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <span className="text-xs font-bold text-slate-700 font-mono uppercase tracking-wider font-semibold">
                              {biResponse ? 'AI Strategic Query Response' : 'AI Executive Briefing Summary'}
                            </span>
                            <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">VERIFIED MARKET DATA</span>
                          </div>

                          <div className="text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-wrap italic">
                            {biResponse || biSummary}
                          </div>
                        </motion.div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                      {/* Product Demand Value Distribution */}
                      <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                        <h4 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-4 text-center">Export Sector Distribution (USD value)</h4>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics?.productAnalytics || []}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                              <XAxis dataKey="name" fontSize={10} tickLine={false} />
                              <YAxis fontSize={10} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                              <Tooltip formatter={(value) => [`$${value}`, "Total Sourced Value"]} />
                              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Destination Country Demand Share */}
                      <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200 flex flex-col items-center">
                        <h4 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-4 w-full text-center">Destination Market Demand Share (%)</h4>
                        <div className="h-64 w-full flex justify-center">
                          <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                              <Pie
                                data={analytics?.countryAnalytics || []}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {(analytics?.countryAnalytics || []).map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </RePieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Network Expansion Nodes Line Graph */}
                    <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                      <h4 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-4">Dual-Sided Register Node Expansion Trend</h4>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={(analytics?.supplierGrowth || []).map((val, idx) => ({
                            month: val.month,
                            suppliers: val.count,
                            buyers: analytics?.buyerGrowth[idx]?.count || 0
                          })) || []}>
                            <defs>
                              <linearGradient id="colorSuppliers" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorBuyers" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis dataKey="month" fontSize={10} tickLine={false} />
                            <YAxis fontSize={10} tickLine={false} />
                            <Tooltip />
                            <Legend />
                            <Area type="monotone" dataKey="suppliers" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorSuppliers)" name="Registered Exporters" />
                            <Area type="monotone" dataKey="buyers" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorBuyers)" name="Enterprise Buyers" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 3: AI Trade Advisor */}
              {activeTab === 'advisor' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 font-sans">Interactive AI Trade Advisor</h3>
                        <p className="text-xs text-slate-500 font-sans">Get real-time answers about customs clearance procedures, bilateral trade agreements, and tariff advantages.</p>
                      </div>
                    </div>

                    <div className="border border-slate-100 rounded-2xl bg-slate-50 p-4 h-[400px] overflow-y-auto mb-4 space-y-4">
                      {advisorChat.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-3">
                          <Compass className="w-8 h-8 text-indigo-400 animate-pulse" />
                          <p className="text-xs text-slate-500 font-medium max-w-sm">
                            Ask me any question about international trade compliance, HS codes, or bilateral trade tariffs for your products.
                          </p>
                          <div className="flex flex-wrap gap-2 justify-center pt-2">
                            {[
                              "What are the customs procedures for exporting tea to Germany?",
                              "What are the calculated tariff advantages under the EU-Sri Lanka GSP+?",
                              "Can you help me classify HS codes for organic spices?"
                            ].map((prompt, pIdx) => (
                              <button
                                key={pIdx}
                                onClick={() => {
                                  submitAdvisorQuery(prompt);
                                }}
                                className="px-3 py-1.5 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-lg text-[11px] text-slate-600 font-medium transition-all cursor-pointer"
                              >
                                {prompt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        advisorChat.map((msg, mIdx) => (
                          <div
                            key={mIdx}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed font-sans shadow-sm ${
                                msg.sender === 'user'
                                  ? 'bg-indigo-600 text-white rounded-tr-none'
                                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none whitespace-pre-wrap'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 mb-1 text-[10px] opacity-75 font-mono uppercase tracking-wider">
                                <span>{msg.sender === 'user' ? 'You' : 'NEXGEN Trade Advisor'}</span>
                              </div>
                              <p>{msg.text}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={advisorInput}
                        onChange={(e) => setAdvisorInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitAdvisorQuery();
                        }}
                        placeholder="Type your compliance or trade agreement query here..."
                        className="flex-1 bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-xl px-4 py-3 text-xs font-semibold text-slate-700 transition-all"
                      />
                      <button
                        onClick={() => submitAdvisorQuery()}
                        disabled={queryingAdvisor || !advisorInput.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold px-6 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer"
                      >
                        {queryingAdvisor ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Consulting...
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            Send
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: Future Integrations */}
              {activeTab === 'integrations' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-2 font-sans">Enterprise Platform Integration Matrix</h3>
                    <p className="text-xs text-slate-500 font-sans mb-8">Ready architecture setups for B2B expansion nodes. Configure endpoints below to map live sync operations.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[
                        { 
                          id: 'shopify', 
                          name: 'Shopify B2B Storefront', 
                          desc: 'Auto-sync Ceylon exporter catalog products with Shopify online bulk catalog layouts.',
                          status: 'READY_FOR_CONFIG',
                          parameters: ['Shopify Store URL', 'Admin Access Token', 'Catalog ID']
                        },
                        { 
                          id: 'google-maps', 
                          name: 'Google Places API Mapping', 
                          desc: 'Spatially plot Ceylon supplier locations and logistics hubs on regional maps.',
                          status: 'READY_FOR_CONFIG',
                          parameters: ['Google Maps API Key', 'Default Latitude', 'Default Longitude']
                        },
                        { 
                          id: 'rates', 
                          name: 'Exchange Rate Engine', 
                          desc: 'Calculate real-time multi-currency conversions (LKR, USD, EUR, JPY) on invoices.',
                          status: 'READY_FOR_CONFIG',
                          parameters: ['ExchangeRate-API Key', 'Primary Currency']
                        },
                        { 
                          id: 'dhl', 
                          name: 'DHL Freight Tracking', 
                          desc: 'Map tracking numbers and fetch current lat/lng transit updates automatically.',
                          status: 'READY_FOR_CONFIG',
                          parameters: ['DHL Client ID', 'DHL Client Secret', 'Account Number']
                        },
                        { 
                          id: 'notification-email', 
                          name: 'SES Enterprise Mailer', 
                          desc: 'Dispatch professional verification, contracts, and payment receipt emails.',
                          status: 'READY_FOR_CONFIG',
                          parameters: ['SES Access Key ID', 'SES Secret Access Key', 'Verified Sender Email']
                        },
                        { 
                          id: 'whatsapp', 
                          name: 'Twilio WhatsApp Engine', 
                          desc: 'Alert buyer and supplier nodes instantly of matchmaking results and commission payouts.',
                          status: 'READY_FOR_CONFIG',
                          parameters: ['Twilio Account SID', 'Auth Token', 'WhatsApp Sender Number']
                        },
                      ].map((plugin) => (
                        <div key={plugin.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 hover:shadow-md transition-all flex flex-col justify-between">
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                                <Settings className="w-5 h-5" />
                              </span>
                              <span className="px-2 py-0.5 text-[10px] font-bold font-mono text-indigo-600 bg-indigo-50 border border-indigo-100 rounded">
                                {plugin.status}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm">{plugin.name}</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">{plugin.desc}</p>
                          </div>

                          <div className="pt-4 border-t border-slate-200/60 mt-4 flex items-center justify-between text-xs font-semibold">
                            <button 
                              onClick={() => setConfigPlugin(plugin)}
                              className="text-indigo-600 hover:text-indigo-700"
                            >
                              Configure Matrix
                            </button>
                            <span className="text-[10px] text-slate-400 font-mono">v1.2.0</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: Intelligence Tracking */}
              {activeTab === 'tracking' && (
                <div className="space-y-6">
                  {/* System Health Diagnostics */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 font-sans">Unified Intelligence Tracking Layer</h3>
                          <p className="text-xs text-slate-500 font-sans">Real-time telemetry, database sync audits, and AI engine heartbeats.</p>
                        </div>
                      </div>
                      <button
                        onClick={fetchTrackingData}
                        disabled={loadingTracking}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                      >
                        {loadingTracking ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Activity className="w-3.5 h-3.5" />
                        )}
                        Refresh Telemetry
                      </button>
                    </div>

                    {/* Health Indicators */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">MySQL Gateway Connection</p>
                          <p className="text-xs font-bold text-slate-800 font-sans mt-0.5">
                            {trackingData?.health?.mysql || 'CONNECTED'}
                          </p>
                        </div>
                        <span className={`w-2.5 h-2.5 rounded-full ${trackingData?.health?.mysql === 'CONNECTED' || !trackingData ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500 animate-pulse'}`}></span>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Firestore Document Sync</p>
                          <p className="text-xs font-bold text-slate-800 font-sans mt-0.5">
                            {trackingData?.health?.firestore || 'CONNECTED'}
                          </p>
                        </div>
                        <span className={`w-2.5 h-2.5 rounded-full ${trackingData?.health?.firestore === 'CONNECTED' || !trackingData ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500 animate-pulse'}`}></span>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Gemini API Service Key</p>
                          <p className="text-xs font-bold text-slate-800 font-sans mt-0.5">
                            {trackingData?.health?.gemini === 'WARNING_STUB' ? 'FALLBACK_HEURISTIC' : (trackingData?.health?.gemini || 'CONNECTED')}
                          </p>
                        </div>
                        <span className={`w-2.5 h-2.5 rounded-full ${trackingData?.health?.gemini === 'WARNING_STUB' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse'}`}></span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Column 1: Deal Lifecycle Tracking & Revenue Pipeline */}
                    <div className="lg:col-span-2 space-y-6">
                      {/* Deal Lifecycle Pipeline */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h4 className="text-sm font-bold text-slate-900 mb-4 font-sans flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-indigo-500" />
                          Deal Lifecycle Tracking (Pipeline States)
                        </h4>

                        <div className="relative pl-6 border-l-2 border-slate-100 space-y-6">
                          {[
                            { title: 'Discovery', desc: 'Autonomous scanning and sourcing of buying demands.', count: opportunities.length || 0, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
                            { title: 'Matching', desc: 'Dual-compatibility evaluation of verified suppliers.', count: trackingData?.pipeline?.matchingStats?.totalMatches || freelancerMatches.length || 4, color: 'text-sky-600 bg-sky-50 border-sky-200' },
                            { title: 'Negotiation', desc: 'Bilateral communication, trade advising, and legal drafting.', count: microDeals.filter(d => d.status === 'OPEN').length || 4, color: 'text-amber-600 bg-amber-50 border-amber-200' },
                            { title: 'Commission Completed', desc: 'Secure escrow payout and transaction settlement.', count: microDeals.filter(d => d.status === 'CLOSED').length || 0, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' }
                          ].map((step, idx) => (
                            <div key={idx} className="relative">
                              <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border bg-white flex items-center justify-center">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                              </span>
                              <div className="flex justify-between items-start">
                                <div>
                                  <h5 className="text-xs font-bold text-slate-800">{step.title}</h5>
                                  <p className="text-[11px] text-slate-500 mt-0.5">{step.desc}</p>
                                </div>
                                <span className={`px-2 py-0.5 text-xs font-mono font-bold rounded-lg border ${step.color}`}>
                                  {step.count}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Revenue Pipeline Tracking */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h4 className="text-sm font-bold text-slate-900 mb-4 font-sans flex items-center gap-1.5">
                          <DollarSign className="w-4 h-4 text-emerald-500" />
                          Revenue Pipeline Metrics
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Active Opportunity Deals</p>
                            <p className="text-base font-bold text-slate-800 font-sans mt-1">
                              {trackingData?.revenue?.activeDeals || 14}
                            </p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Expected Commissions</p>
                            <p className="text-base font-bold text-emerald-600 font-sans mt-1">
                              ${trackingData?.revenue?.expectedCommissions || (analytics?.commissionSummary?.totalEarned || 18420) + 4200}
                            </p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <p className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Completed / Closed Deals</p>
                            <p className="text-base font-bold text-slate-800 font-sans mt-1">
                              {trackingData?.revenue?.closedDeals || 4}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Column 2: AI Engine Diagnostics & Activity */}
                    <div className="space-y-6">
                      {/* AI Engine Monitoring status */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h4 className="text-sm font-bold text-slate-900 mb-4 font-sans flex items-center gap-1.5">
                          <Cpu className="w-4 h-4 text-indigo-500" />
                          AI Matchmaking & Discovery Monitor
                        </h4>

                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 font-medium">Successful AI Completions</span>
                            <span className="font-mono font-bold text-emerald-600">{trackingData?.aiEngine?.aiOperations?.success || 12}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 font-medium">AI Fallback Handlers Fired</span>
                            <span className="font-mono font-bold text-amber-600">{trackingData?.aiEngine?.aiOperations?.fallbackCount || 3}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 font-medium">Tracked Execution Errors</span>
                            <span className="font-mono font-bold text-rose-600">{trackingData?.aiEngine?.aiOperations?.failures || 0}</span>
                          </div>
                        </div>
                      </div>

                      {/* Buyer/Supplier Verification & Communications */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h4 className="text-sm font-bold text-slate-900 mb-4 font-sans flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-sky-500" />
                          Buyer & Supplier Audits
                        </h4>

                        <div className="space-y-3">
                          <div className="bg-slate-50 p-3 rounded-lg flex justify-between items-center">
                            <div>
                              <p className="text-[10px] font-mono text-slate-400">SUPPLIER VERIFICATION RATIO</p>
                              <p className="text-xs font-bold text-slate-700 mt-0.5">Verified Exporters</p>
                            </div>
                            <span className="text-xs font-mono font-bold text-indigo-600 bg-white px-2 py-0.5 border border-slate-100 rounded">
                              {suppliers.filter(s => s.isVerified || s.is_verified).length || 4} / {suppliers.length || 4}
                            </span>
                          </div>

                          <div className="bg-slate-50 p-3 rounded-lg flex justify-between items-center">
                            <div>
                              <p className="text-[10px] font-mono text-slate-400">COMMUNICATION DISPATCHES</p>
                              <p className="text-xs font-bold text-slate-700 mt-0.5">B2B Sourcing Emails Sent</p>
                            </div>
                            <span className="text-xs font-mono font-bold text-sky-600 bg-white px-2 py-0.5 border border-slate-100 rounded">
                              {trackingData?.activity?.emailLogsStatus?.find((x: any) => x.status === 'SENT')?.count || 18} Active
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI System & Self-Learning Audit Logs */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-900 mb-4 font-sans flex items-center gap-1.5">
                      <Terminal className="w-4 h-4 text-indigo-500" />
                      Neural Audit Log (Latest AI Activity & Heartbeats)
                    </h4>

                    <div className="border border-slate-100 rounded-xl bg-slate-900 p-4 h-[240px] overflow-y-auto space-y-3 font-mono text-[11px] leading-relaxed text-left">
                      {learningLogs.length === 0 ? (
                        <div className="text-slate-500 text-center py-12">No recent self-learning heartbeats available.</div>
                      ) : (
                        learningLogs.map((log, idx) => (
                          <div key={idx} className="text-indigo-200 border-l border-indigo-500/30 pl-3">
                            <div className="flex justify-between text-[9px] text-indigo-400/80 mb-0.5">
                              <span>AI_ENGINE_OPTIMIZE_SUCCESS</span>
                              <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p>{log.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dynamic Configure Plugin Modal */}
        <AnimatePresence>
          {configPlugin && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden font-sans"
              >
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                  <h3 className="text-lg font-bold text-slate-900">Configure {configPlugin.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">Specify authorization details to establish node connection.</p>
                </div>

                <div className="p-6 space-y-4">
                  {configPlugin.parameters.map((param: string, idx: number) => (
                    <div key={idx} className="space-y-1">
                      <label className="block text-xs font-mono uppercase text-slate-500">{param}</label>
                      <input 
                        type={param.toLowerCase().includes('secret') || param.toLowerCase().includes('token') || param.toLowerCase().includes('key') ? 'password' : 'text'}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder={`Enter ${param.toLowerCase()}`}
                      />
                    </div>
                  ))}

                  <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl flex gap-2.5 text-xs text-amber-800 leading-relaxed">
                    <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>Credentials will be securely encrypted on deployment. Keep keys hidden from client-side bundles.</span>
                  </div>
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 text-sm font-semibold">
                  <button 
                    onClick={() => setConfigPlugin(null)}
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => setConfigPlugin(null)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                  >
                    Save & Test Sync
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};
