import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  FileText, 
  Sparkles, 
  RefreshCw, 
  CheckCircle, 
  Globe, 
  Tag, 
  Briefcase, 
  ArrowRight, 
  TrendingUp, 
  Activity,
  Award,
  Zap,
  Trash2,
  Lock,
  MessageSquare,
  HelpCircle,
  Truck,
  ShieldCheck,
  Check,
  AlertTriangle,
  ChevronRight,
  DollarSign
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface RFQ {
  id: string;
  buyerName: string;
  country: string;
  productRequirement: string;
  status: string;
  createdAt: string;
  dealValue: string | number;
  aiCoordinationStatus?: string;
  quantity?: string;
}

interface Match {
  id: string;
  dealId: string;
  productName: string;
  supplierName?: string;
  confidenceScore: number;
  reasoning?: string;
}

interface Bid {
  id: string;
  rfqId: string;
  buyerName: string;
  status: string;
  dealValue: string;
  commissionRate: string;
  commissionEarned: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface Deal {
  id: string;
  rfqId: string;
  buyerName: string;
  status: string;
  dealValue: string;
  commissionRate: string;
  commissionEarned: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export const BuyerWorkspace: React.FC = () => {
  const { user } = useAuth();
  
  // Tab/Section state
  const [activeSubTab, setActiveSubTab] = useState<'sourcing' | 'pipeline'>('sourcing');
  
  // RFQ Sourcing States
  const [rfqsList, setRfqsList] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [triggeringAI, setTriggeringAI] = useState<string | null>(null);
  
  // Selected RFQ details for matches & bids
  const [selectedRfq, setSelectedRfq] = useState<RFQ | null>(null);
  const [matchesList, setMatchesList] = useState<Match[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<any | null>(null);
  
  // Bids on the selected RFQ
  const [rfqBids, setRfqBids] = useState<Bid[]>([]);
  const [loadingBids, setLoadingBids] = useState(false);
  const [acceptingBidId, setAcceptingBidId] = useState<string | null>(null);

  // Confirmed Deal Pipeline States
  const [dealsList, setDealsList] = useState<Deal[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [completingDealId, setCompletingDealId] = useState<string | null>(null);

  // AI Deal Risk Analysis States
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // Form states for creating RFQ
  const [buyerName, setBuyerName] = useState(user?.companyName || '');
  const [country, setCountry] = useState(user?.country || 'Sri Lanka');
  const [productRequirement, setProductRequirement] = useState('');
  const [quantity, setQuantity] = useState('');
  const [dealValue, setDealValue] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [tradeTerms, setTradeTerms] = useState('FOB');
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Fetch RFQs
  const fetchMyRfqs = async () => {
    if (!user?.email) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/rfqs/my-rfqs?email=${encodeURIComponent(user.email)}`);
      if (res.ok) {
        const data = await res.json();
        setRfqsList(data);
        if (data.length > 0 && !selectedRfq) {
          setSelectedRfq(data[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch buyer RFQs:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Matches for RFQ
  const fetchRfqMatches = async (rfqId: string) => {
    setLoadingMatches(true);
    setAiRecommendation(null);
    try {
      const res = await fetch(`/api/rfqs/${rfqId}/matches`);
      if (res.ok) {
        const data = await res.json();
        setMatchesList(data);
      }
    } catch (err) {
      console.error("Failed to fetch RFQ matches:", err);
    } finally {
      setLoadingMatches(false);
    }
  };

  // Fetch Submitted Bids/Offers for selected RFQ
  const fetchRfqBids = async (rfqId: string) => {
    if (!user?.email) return;
    setLoadingBids(true);
    try {
      const res = await fetch(`/api/rfqs/${rfqId}/bids?email=${encodeURIComponent(user.email)}`);
      if (res.ok) {
        const data = await res.json();
        setRfqBids(data);
      }
    } catch (err) {
      console.error("Failed to fetch RFQ bids:", err);
    } finally {
      setLoadingBids(false);
    }
  };

  // Fetch Buyer's Confirmed Deals
  const fetchBuyerDeals = async () => {
    if (!user?.email) return;
    setLoadingDeals(true);
    try {
      const res = await fetch(`/api/deals/my-deals?email=${encodeURIComponent(user.email)}&role=buyer`);
      if (res.ok) {
        const data = await res.json();
        setDealsList(data);
        if (data.length > 0 && !selectedDeal) {
          setSelectedDeal(data[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch buyer deals:", err);
    } finally {
      setLoadingDeals(false);
    }
  };

  // Run AI Risk & Trade Analysis
  const runAiDealAnalysis = async (dealId: string) => {
    setLoadingAnalysis(true);
    setAiAnalysis(null);
    try {
      const res = await fetch(`/api/deals/${dealId}/ai-analysis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setAiAnalysis(data.analysis);
      }
    } catch (err) {
      console.error("AI risk analysis error:", err);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  useEffect(() => {
    fetchMyRfqs();
    fetchBuyerDeals();
  }, [user]);

  useEffect(() => {
    if (selectedRfq) {
      fetchRfqMatches(selectedRfq.id);
      fetchRfqBids(selectedRfq.id);
    }
  }, [selectedRfq]);

  useEffect(() => {
    if (selectedDeal) {
      runAiDealAnalysis(selectedDeal.id);
    }
  }, [selectedDeal]);

  // Submit RFQ
  const handleSubmitRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !productRequirement) return;
    setCreating(true);

    try {
      const res = await fetch('/api/rfqs/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerName,
          country,
          productRequirement,
          quantity,
          additionalNotes,
          userEmail: user?.email,
          createdBy: user?.uid,
          dealValue: dealValue || '0.00',
          tradeTerms,
          targetPrice: targetPrice || dealValue
        })
      });

      if (res.ok) {
        alert("ලංසුව/අවශ්‍යතාව සාර්ථකව පද්ධතියට එක් කරන ලදී (RFQ placed successfully!)");
        setProductRequirement('');
        setQuantity('');
        setDealValue('');
        setTargetPrice('');
        setAdditionalNotes('');
        await fetchMyRfqs();
      } else {
        alert("RFQ submission failed. Please try again.");
      }
    } catch (err) {
      console.error("RFQ submission error:", err);
    } finally {
      setCreating(false);
    }
  };

  // Trigger Matchmaking Agent
  const handleTriggerAI = async (rfqId: string) => {
    setTriggeringAI(rfqId);
    setAiRecommendation(null);
    try {
      const res = await fetch(`/api/rfqs/${rfqId}/trigger-match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        setAiRecommendation(data.match);
        fetchRfqMatches(rfqId);
      } else {
        alert(data.message || "No registered suppliers found matching this category yet.");
      }
    } catch (err) {
      console.error("AI recommendation error:", err);
      alert("AI Matchmaking experienced a network issue. Retrying...");
    } finally {
      setTriggeringAI(null);
    }
  };

  // Accept a Supplier Bid
  const handleAcceptBid = async (dealId: string) => {
    if (!user?.email) return;
    if (!confirm("මෙම සැපයුම්කරුගේ මිල ගණන් පිළිගෙන ගනුදෙනුව තහවුරු කිරීමට ඔබට අවශ්‍යද? (Accept this bid and confirm the B2B deal?)")) return;
    setAcceptingBidId(dealId);
    try {
      const res = await fetch(`/api/deals/${dealId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
      const data = await res.json();
      if (res.ok) {
        alert(`සාර්ථකයි! ගනුදෙනුව තහවුරු විය. 5% කොමිස් මුදල ($${parseFloat(data.commissionEarned).toFixed(2)}) Escrow ගිණුමෙහි සුරක්ෂිත කරන ලදී. (Deal confirmed!)`);
        await fetchMyRfqs();
        await fetchBuyerDeals();
        setActiveSubTab('pipeline');
      } else {
        alert(data.error || "Failed to accept bid.");
      }
    } catch (err) {
      console.error("Bid acceptance error:", err);
      alert("Network error while accepting bid.");
    } finally {
      setAcceptingBidId(null);
    }
  };

  // Complete Deal (Confirm Delivery)
  const handleCompleteDeal = async (dealId: string) => {
    if (!user?.email) return;
    if (!confirm("නැව්ගත කිරීම ලැබුණු බව තහවුරු කර Escrow මුදල් සැපයුම්කරුට නිදහස් කිරීමට ඔබට අවශ්‍යද? (Confirm delivery and release funds to supplier?)")) return;
    setCompletingDealId(dealId);
    try {
      const res = await fetch(`/api/deals/${dealId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
      const data = await res.json();
      if (res.ok) {
        alert("සාර්ථකයි! ඇණවුම සාර්ථකව අවසන් විය. ගෙවීම් සැපයුම්කරුට ලැබුණි. (Delivery confirmed and payout released!)");
        await fetchBuyerDeals();
      } else {
        alert(data.error || "Failed to complete deal.");
      }
    } catch (err) {
      console.error("Deal completion error:", err);
      alert("Network error while completing deal.");
    } finally {
      setCompletingDealId(null);
    }
  };

  const totalPipelineValue = rfqsList.reduce((acc, r) => acc + parseFloat(String(r.dealValue || 0)), 0);
  const activeDealsCount = dealsList.filter(d => d.status !== 'COMPLETED').length;

  return (
    <div className="space-y-8" id="buyer-workspace">
      
      {/* Visual Sub-navigation Switcher */}
      <div className="flex border-b border-white/10 pb-1 gap-2">
        <button
          onClick={() => setActiveSubTab('sourcing')}
          className={`pb-3 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all ${
            activeSubTab === 'sourcing'
              ? 'border-cyan text-cyan'
              : 'border-transparent text-white/50 hover:text-white/80'
          }`}
        >
          මිලදීගැනීම් මේසය (Sourcing Desk)
        </button>
        <button
          onClick={() => {
            setActiveSubTab('pipeline');
            fetchBuyerDeals();
          }}
          className={`pb-3 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === 'pipeline'
              ? 'border-cyan text-cyan'
              : 'border-transparent text-white/50 hover:text-white/80'
          }`}
        >
          ක්‍රියාකාරී ගනුදෙනු (Deal Pipeline)
          {activeDealsCount > 0 && (
            <span className="bg-cyan/20 text-cyan text-[8px] font-black px-1.5 py-0.5 rounded-full">
              {activeDealsCount}
            </span>
          )}
        </button>
      </div>

      {activeSubTab === 'sourcing' ? (
        <>
          {/* Sourcing Desk Dashboard Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase text-white/40 block font-black mb-1">Active Requirements</span>
                <span className="text-2xl font-mono text-white font-black">{rfqsList.length} RFQs</span>
              </div>
              <div className="p-3 bg-cyan/10 rounded-xl border border-cyan/20">
                <FileText className="w-5 h-5 text-cyan" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase text-white/40 block font-black mb-1">Total Trading Value</span>
                <span className="text-2xl font-mono text-white font-black">${totalPipelineValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase text-white/40 block font-black mb-1">Partner Tier</span>
                <span className="text-2xl font-black text-cyan uppercase tracking-tight">Enterprise Buyer</span>
              </div>
              <div className="p-3 bg-cyan/10 rounded-xl border border-cyan/20">
                <Award className="w-5 h-5 text-cyan animate-pulse" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Side: Create RFQ and Requirements List */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Form to submit RFQ */}
              <div className="glass-card p-6 rounded-3xl border border-white/5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-cyan/10 rounded-xl border border-cyan/20 text-cyan">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">නව මිලදීගැනීමේ අවශ්‍යතාවයක් එක් කරන්න (New RFQ Inquiry)</h3>
                    <p className="text-[9px] text-white/40 uppercase tracking-wider mt-0.5">Let AI Matchmakers broadcast your requirements instantly</p>
                  </div>
                </div>

                <form onSubmit={handleSubmitRfq} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Company / Buyer Name *</label>
                      <input
                        required
                        type="text"
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="e.g. Acme Import Group"
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Target Country *</label>
                      <input
                        required
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="e.g. USA, Germany, Japan"
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Product Requirement / Commodity *</label>
                    <input
                      required
                      type="text"
                      value={productRequirement}
                      onChange={(e) => setProductRequirement(e.target.value)}
                      placeholder="e.g. Organic Black Pepper Grade-A, Ceylon Black Tea BOPF"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Required Quantity</label>
                      <input
                        type="text"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder="e.g. 10 Tons per month"
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Estimated Budget (USD) *</label>
                      <input
                        required
                        type="number"
                        value={dealValue}
                        onChange={(e) => setDealValue(e.target.value)}
                        placeholder="e.g. 25000"
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Trade Terms (Incoterms)</label>
                      <select
                        value={tradeTerms}
                        onChange={(e) => setTradeTerms(e.target.value)}
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      >
                        <option value="FOB">FOB (Free on Board)</option>
                        <option value="CIF">CIF (Cost, Insurance, Freight)</option>
                        <option value="EXW">EXW (Ex Works)</option>
                        <option value="DDP">DDP (Delivered Duty Paid)</option>
                        <option value="CFR">CFR (Cost and Freight)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Target Unit Price (Optional)</label>
                      <input
                        type="text"
                        value={targetPrice}
                        onChange={(e) => setTargetPrice(e.target.value)}
                        placeholder="e.g. $5.50 per Kg"
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Special Instructions / Technical Certifications</label>
                    <textarea
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                      placeholder="e.g. Require ISO 22000, FDA approval, and Phytosanitary Certificates."
                      rows={2}
                      className="w-full bg-[#161619] border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-cyan/50 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={creating}
                    className="w-full bg-cyan hover:bg-cyan-400 text-black py-3 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.15)]"
                  >
                    {creating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    මිලදීගැනීමේ අවශ්‍යතාවය පල කරන්න (Post Requirement RFQ)
                  </button>
                </form>
              </div>

              {/* Requirements List */}
              <div className="glass-card p-6 rounded-3xl border border-white/5">
                <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4">මගේ සක්‍රීය ඉල්ලීම් (My Submitted Requirements)</h3>
                
                {loading ? (
                  <div className="py-8 text-center text-white/40 text-xs flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan" /> Loading requirements...
                  </div>
                ) : rfqsList.length === 0 ? (
                  <div className="py-12 text-center text-white/30 text-xs border border-dashed border-white/5 rounded-2xl">
                    මිලදීගැනීමේ අවශ්‍යතා කිසිවක් නැත. ඉහත පෝරමයෙන් අලුත් එකක් එකතු කරන්න.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {rfqsList.map((rfq) => (
                      <div 
                        key={rfq.id}
                        onClick={() => setSelectedRfq(rfq)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          selectedRfq?.id === rfq.id 
                            ? 'bg-cyan/5 border-cyan text-cyan' 
                            : 'bg-black/30 border-white/5 hover:border-white/10 text-white'
                        }`}
                      >
                        <div>
                          <h4 className="text-xs font-black uppercase leading-normal">{rfq.productRequirement}</h4>
                          <div className="flex items-center gap-2 mt-1.5 text-[9px] text-white/40 font-bold uppercase">
                            <span>{rfq.country}</span>
                            <span>•</span>
                            <span className="font-mono">${parseFloat(String(rfq.dealValue)).toLocaleString()}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                            rfq.status === 'CLOSED_SUCCESS' 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : 'bg-cyan/10 text-cyan border-cyan/20'
                          }`}>
                            {rfq.status}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-45" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Side: Matches & AI Recommendations & Supplier Bids */}
            <div className="lg:col-span-5 space-y-8">
              
              <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1 bg-cyan/10 text-cyan text-[8px] font-black uppercase px-2 py-0.5 rounded border border-cyan/20 mb-2">
                    <Sparkles className="w-2.5 h-2.5 animate-pulse" /> NexGen AI Engine
                  </div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">AI සැපයුම්කරුවන් ගැලපීම (AI Recommendation & Matchmaking)</h3>
                  <p className="text-[9px] text-white/40 uppercase tracking-wider mt-0.5">Real-time matching with certified global sellers</p>
                </div>

                {selectedRfq ? (
                  <div className="space-y-6">
                    {/* Active Selection Details */}
                    <div className="bg-[#161619] p-4 rounded-2xl border border-white/5 space-y-2">
                      <span className="text-[8px] font-black uppercase text-white/40 block">Currently Analyzing Requirement</span>
                      <div className="text-xs font-black text-white uppercase leading-normal">{selectedRfq.productRequirement}</div>
                      <div className="flex justify-between items-center text-[9px] text-white/50 font-bold uppercase pt-1 border-t border-white/5">
                        <span>Est. Budget: ${parseFloat(String(selectedRfq.dealValue)).toLocaleString()}</span>
                        <span>Status: {selectedRfq.status}</span>
                      </div>
                    </div>

                    {/* Matchmaking Trigger Button */}
                    <button
                      disabled={!!triggeringAI}
                      onClick={() => handleTriggerAI(selectedRfq.id)}
                      className="w-full py-3 bg-gradient-to-r from-cyan to-indigo-500 hover:opacity-90 text-black rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-[0_0_20px_rgba(0,229,255,0.1)]"
                    >
                      {triggeringAI ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 animate-bounce" />}
                      {triggeringAI ? "AI සහායකයා ගැලපීම් සොයමින්..." : "AI ගැලපීම් තහවුරු කරන්න (Trigger AI Match)"}
                    </button>

                    {/* AI Recommendation Highlight Card */}
                    <AnimatePresence mode="wait">
                      {aiRecommendation && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-5 rounded-2xl bg-cyan/5 border border-cyan/30 space-y-3 shadow-[0_0_15px_rgba(0,229,255,0.05)]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black text-cyan uppercase tracking-wider flex items-center gap-1">
                              <Zap className="w-3 h-3 text-cyan animate-pulse" /> Verified AI Match Found
                            </span>
                            <span className="text-xs font-mono font-black text-cyan">{aiRecommendation.confidenceScore}% Score</span>
                          </div>
                          
                          <div>
                            <span className="text-[8px] text-white/30 uppercase font-black block">Supplier Recommended</span>
                            <div className="text-xs font-black text-white uppercase mt-0.5">{aiRecommendation.supplierName}</div>
                          </div>

                          <div>
                            <span className="text-[8px] text-white/30 uppercase font-black block">AI Capability Alignment Justification</span>
                            <p className="text-[10px] text-white/70 leading-relaxed mt-1 font-medium">{aiRecommendation.reasoning}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Active Supplier Bids & Offers on this RFQ */}
                    <div className="space-y-3 pt-3 border-t border-white/10">
                      <h4 className="text-[10px] font-black uppercase text-cyan tracking-wider flex items-center gap-1">
                        <Activity className="w-3 h-3" /> ඉදිරිපත් කරන ලද මිල ගණන් (Submitted Supplier Bids)
                      </h4>

                      {loadingBids ? (
                        <div className="py-4 text-center text-white/30 text-[10px] flex items-center justify-center gap-1.5">
                          <RefreshCw className="w-3 h-3 animate-spin text-cyan" /> Querying bids...
                        </div>
                      ) : rfqBids.length === 0 ? (
                        <div className="py-4 text-center text-white/20 text-[10px] bg-white/2 rounded-xl">
                          තවම කිසිදු සැපයුම්කරුවෙකු මිල ඉදිරිපත් කර නැත. (No bids submitted yet by suppliers).
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {rfqBids.map((bid) => (
                            <div key={bid.id} className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[8px] font-black text-white/40 block uppercase">SUPPLIER DISPATCH OFFER</span>
                                  <span className="text-xs font-extrabold text-white leading-normal block mt-0.5">
                                    {bid.content.split(':')[0]}
                                  </span>
                                </div>
                                <span className="text-xs font-mono font-black text-emerald-400">
                                  ${parseFloat(bid.dealValue).toLocaleString()}
                                </span>
                              </div>

                              <p className="text-[10px] text-white/60 leading-relaxed bg-[#121214] p-2.5 rounded-lg border border-white/5">
                                {bid.content.substring(bid.content.indexOf(':') + 1 || 0).trim()}
                              </p>

                              {selectedRfq.status === 'OPEN' && (
                                <button
                                  disabled={!!acceptingBidId}
                                  onClick={() => handleAcceptBid(bid.id)}
                                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  {acceptingBidId === bid.id ? (
                                    <RefreshCw className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Check className="w-3 h-3" />
                                  )}
                                  මිල පිළිගන්න (Accept Bid & Secure Trade)
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Matches Table / List */}
                    <div className="space-y-3 pt-3 border-t border-white/10">
                      <h4 className="text-[10px] font-black uppercase text-white/40 tracking-wider">Registered Matches Ledger</h4>
                      
                      {loadingMatches ? (
                        <div className="py-4 text-center text-white/30 text-[10px] flex items-center justify-center gap-1.5">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan" /> Querying matches...
                        </div>
                      ) : matchesList.length === 0 && !aiRecommendation ? (
                        <div className="py-4 text-center text-white/20 text-[10px] border border-dashed border-white/5 rounded-xl">
                          No active matched records in database yet. Trigger AI Match above.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {matchesList.map((m) => (
                            <div key={m.id} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                              <div>
                                <span className="text-[8px] font-mono text-cyan uppercase block font-black">Matched Transaction Ledger</span>
                                <span className="text-white font-extrabold">{m.supplierName || "Broadcasting Lead..."}</span>
                              </div>
                              <span className="text-[10px] font-mono font-black text-emerald-400">{m.confidenceScore || 85}%</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  <div className="py-12 text-center text-white/30 text-xs flex flex-col items-center gap-2">
                    <HelpCircle className="w-8 h-8 opacity-40 mb-1 text-cyan" />
                    <span>ගැලපීම් සහ AI නිර්දේශ බැලීමට වම්පසින් ඇති ලංසුවක් තෝරන්න (Select a requirement from the left list to view potential matches and AI recommendations).</span>
                  </div>
                )}
              </div>

            </div>
          </div>
        </>
      ) : (
        /* Confirmed Deal Pipeline & Transaction Tracking */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-300">
          
          {/* Confirmed Deals List (Left Side) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="glass-card p-5 rounded-2xl border border-white/5">
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-cyan" /> මගේ ගනුදෙනු ලේඛනය (Confirmed Trade Log)
              </h3>

              {loadingDeals ? (
                <div className="py-8 text-center text-white/40 text-xs flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan" /> Loading trade log...
                </div>
              ) : dealsList.length === 0 ? (
                <div className="py-12 text-center text-white/30 text-xs border border-dashed border-white/5 rounded-2xl">
                  කිසිදු තහවුරු කළ ගනුදෙනුවක් තවම නැත. (No active confirmed deals yet. Accept a bid to start).
                </div>
              ) : (
                <div className="space-y-3">
                  {dealsList.map((deal) => {
                    const isSelected = selectedDeal?.id === deal.id;
                    return (
                      <div
                        key={deal.id}
                        onClick={() => setSelectedDeal(deal)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                          isSelected 
                            ? 'bg-cyan/5 border-cyan text-cyan' 
                            : 'bg-black/30 border-white/5 hover:border-white/10 text-white'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[8px] font-black text-white/40 uppercase block">DEAL ID: {deal.id.substring(0, 12)}</span>
                            <span className="text-xs font-extrabold block uppercase mt-0.5">
                              {deal.content.split(':')[0].replace("Supplier Bid by ", "")}
                            </span>
                          </div>
                          <span className="text-xs font-mono font-black text-emerald-400">
                            ${parseFloat(deal.dealValue).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[9px] uppercase font-black pt-1 border-t border-white/5 text-white/50">
                          <span>Commission: ${parseFloat(deal.commissionEarned).toFixed(2)}</span>
                          <span className={`px-1.5 py-0.5 rounded ${
                            deal.status === 'COMPLETED' 
                              ? 'bg-emerald-500/10 text-emerald-400' 
                              : 'bg-cyan/10 text-cyan animate-pulse'
                          }`}>
                            {deal.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Deal details and Fulfillment tracking (Right Side) */}
          <div className="lg:col-span-8 space-y-6">
            {selectedDeal ? (
              <div className="space-y-6">
                
                {/* Core Deal Card */}
                <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
                  
                  {/* Deal Header */}
                  <div className="flex justify-between items-start pb-4 border-b border-white/5">
                    <div>
                      <div className="text-[9px] uppercase font-black text-cyan tracking-wider flex items-center gap-1">
                        <ShieldCheck className="w-4 h-4 text-cyan" /> Secure Escrow Trade Protocol Active
                      </div>
                      <h3 className="text-base font-black text-white uppercase mt-1 tracking-tight">
                        {selectedDeal.content.split(':')[0]}
                      </h3>
                      <p className="text-[10px] text-white/40 uppercase mt-0.5 font-bold">
                        Deal value: ${parseFloat(selectedDeal.dealValue).toLocaleString()} USD • 5% Commission: ${parseFloat(selectedDeal.commissionEarned).toFixed(2)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[8px] text-white/30 uppercase font-black block">Fulfillment State</span>
                      <span className="text-sm font-mono font-black text-cyan uppercase tracking-wider animate-pulse">
                        {selectedDeal.status}
                      </span>
                    </div>
                  </div>

                  {/* Fulfillment Stages Stepper Progress Bar */}
                  <div>
                    <span className="text-[10px] font-black uppercase text-white/40 tracking-wider block mb-4">
                      නැව්ගත කිරීමේ ප්‍රගතිය (Fulfillment Tracker)
                    </span>
                    <div className="grid grid-cols-4 gap-2 relative">
                      {['CONFIRMED', 'PACKAGING', 'SHIPPED', 'DELIVERED'].map((stage, i) => {
                        const stages = ['CONFIRMED', 'PACKAGING', 'SHIPPED', 'DELIVERED', 'COMPLETED'];
                        const currentIdx = stages.indexOf(selectedDeal.status);
                        const isDone = stages.indexOf(stage) <= currentIdx || selectedDeal.status === 'COMPLETED';
                        const isActive = selectedDeal.status === stage;

                        return (
                          <div key={stage} className="flex flex-col items-center text-center space-y-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-mono text-xs font-black transition-all ${
                              isDone 
                                ? 'bg-cyan border-cyan text-black shadow-[0_0_12px_rgba(0,229,255,0.3)]' 
                                : 'bg-black/40 border-white/10 text-white/30'
                            } ${isActive ? 'animate-bounce' : ''}`}>
                              {isDone ? <Check className="w-4 h-4" /> : i + 1}
                            </div>
                            <span className={`text-[8px] font-black uppercase tracking-wider ${
                              isDone ? 'text-cyan' : 'text-white/30'
                            }`}>
                              {stage.replace('_', ' ')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action box for buyer delivery verification */}
                  {selectedDeal.status === 'DELIVERED' && (
                    <div className="bg-cyan/5 border border-cyan/30 p-5 rounded-2xl space-y-3">
                      <div className="flex items-center gap-2 text-cyan">
                        <Truck className="w-5 h-5" />
                        <span className="text-xs font-black uppercase tracking-wider">භාණ්ඩ ලැබී ඇත (Shipment Arrived!)</span>
                      </div>
                      <p className="text-[11px] text-white/70 leading-relaxed font-medium">
                        සැපයුම්කරු විසින් ඇණවුම සාර්ථකව බෙදාහැර ඇති බව තහවුරු කර ඇත. භාණ්ඩ පරික්ෂා කර ලැබුණු බව තහවුරු කරන්න. එවිට Escrow ගිණුමේ ඇති මුදල් සැපයුම්කරු වෙත නිදහස් කෙරෙනු ඇත.
                        (The supplier has marked this deal as DELIVERED. Please confirm receipt to disburse funds from Escrow to their wallet).
                      </p>

                      <button
                        disabled={!!completingDealId}
                        onClick={() => handleCompleteDeal(selectedDeal.id)}
                        className="w-full py-2.5 bg-cyan hover:bg-cyan-400 text-black rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {completingDealId ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        ලැබුණු බව තහවුරු කරන්න (Confirm Receipt & Release Escrow)
                      </button>
                    </div>
                  )}

                  {selectedDeal.status === 'COMPLETED' && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400">ගනුදෙනුව සාර්ථකව අවසන් විය (Deal Completed Successfully)</h4>
                        <p className="text-[10px] text-white/50 uppercase mt-0.5">Escrow funds fully disbursed. Transaction archived in global ledger.</p>
                      </div>
                    </div>
                  )}

                </div>

                {/* AI Trade & Fulfillment Risk Analysis Card */}
                <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan animate-pulse" />
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">AI වෙළඳ සහ අවදානම් විශ්ලේෂණය (AI Trade & Risk Intelligence)</h3>
                  </div>

                  {loadingAnalysis ? (
                    <div className="py-8 text-center text-white/40 text-xs flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-cyan" /> Running deep risk audit...
                    </div>
                  ) : aiAnalysis ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
                      {/* Gauge / Score column */}
                      <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-[#161619] border border-white/5 rounded-2xl">
                        <span className="text-[8px] font-black text-white/40 uppercase block mb-2">Deal Risk Score</span>
                        <div className={`text-3xl font-mono font-black ${
                          aiAnalysis.risk_score > 60 ? 'text-red-400' : aiAnalysis.risk_score > 30 ? 'text-yellow-400' : 'text-emerald-400'
                        }`}>
                          {aiAnalysis.risk_score}/100
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-wider mt-1.5 px-2 py-0.5 rounded ${
                          aiAnalysis.level === 'HIGH' ? 'bg-red-500/10 text-red-400' : aiAnalysis.level === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                          {aiAnalysis.level} RISK
                        </span>
                      </div>

                      {/* Content column */}
                      <div className="md:col-span-8 space-y-3">
                        <div>
                          <span className="text-[8px] font-black uppercase text-cyan block mb-1">Recommended Mitigations</span>
                          <p className="text-[11px] text-white/80 leading-relaxed font-medium bg-cyan/[0.02] border border-cyan/10 p-3 rounded-xl">
                            {aiAnalysis.mitigation}
                          </p>
                        </div>

                        <div>
                          <span className="text-[8px] font-black uppercase text-white/40 block mb-1">Trade Insights & Notes</span>
                          <p className="text-[10px] text-white/60 leading-relaxed">
                            {aiAnalysis.notes}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-center text-white/30 text-xs">
                      No AI analysis generated for this deal.
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="py-20 text-center text-white/30 text-xs flex flex-col items-center gap-2 glass-card rounded-3xl border border-white/5">
                <HelpCircle className="w-10 h-10 opacity-30 text-cyan mb-2" />
                <span>විස්තර සහ ප්‍රගතිය බැලීමට වම්පසින් ගනුදෙනුවක් තෝරන්න (Select a confirmed deal from the left log to view fulfillment details, shipping tracking, and risk analysis).</span>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
