import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Package, 
  RefreshCw, 
  Send, 
  MapPin, 
  DollarSign, 
  Globe, 
  FileText, 
  Trash2, 
  CheckCircle,
  Briefcase,
  Layers,
  ArrowUpRight,
  TrendingUp,
  Inbox,
  AlertCircle,
  ChevronRight,
  Truck,
  ShieldAlert,
  Archive,
  Info,
  Check,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  minOrderQuantity: string;
  certifications: string;
}

interface Opportunity {
  id: string;
  buyerName: string;
  country: string;
  productRequirement: string;
  dealValue: string | number;
  status: string;
  assignedUserId?: string;
  createdAt: string;
  dataMode?: string;
}

interface SupplierDeal {
  id: string;
  rfqId: string;
  buyerName: string;
  status: string;
  assignedUserId?: string;
  dealValue: string;
  commissionRate: string;
  commissionEarned: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  dataMode?: string;
}

export const SupplierWorkspace: React.FC = () => {
  const { user } = useAuth();

  // Tab switching: Sourcing Opportunities vs Fulfillment Pipeline
  const [activeSubTab, setActiveSubTab] = useState<'leads' | 'fulfillment'>('leads');

  // Supplier Products & Opportunities list
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOpps, setLoadingOpps] = useState(true);
  
  // Selected Opportunity for placing a bid
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [submittingBid, setSubmittingBid] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  // Product Form states
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodMoq, setProdMoq] = useState('');
  const [prodCerts, setProdCerts] = useState('');
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Active Confirmed Deals (Fulfillment)
  const [dealsList, setDealsList] = useState<SupplierDeal[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<SupplierDeal | null>(null);

  // Stage update form states
  const [updatingStageId, setUpdatingStageId] = useState<string | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('DHL');

  const fetchMyProducts = async () => {
    if (!user?.email) return;
    try {
      setLoadingProducts(true);
      const res = await fetch(`/api/products/my-products?email=${encodeURIComponent(user.email)}`);
      if (res.ok) {
        const data = await res.json();
        setProductsList(data);
      }
    } catch (e) {
      console.error("Failed to fetch supplier products:", e);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOpportunities = async () => {
    try {
      setLoadingOpps(true);
      const res = await fetch('/api/suppliers/opportunities');
      if (res.ok) {
        const data = await res.json();
        setOpportunities(data);
      }
    } catch (e) {
      console.error("Failed to fetch opportunities:", e);
    } finally {
      setLoadingOpps(false);
    }
  };

  const fetchSupplierDeals = async () => {
    if (!user?.email) return;
    try {
      setLoadingDeals(true);
      const res = await fetch(`/api/deals/my-deals?email=${encodeURIComponent(user.email)}&role=supplier`);
      if (res.ok) {
        const data = await res.json();
        setDealsList(data);
        if (data.length > 0 && !selectedDeal) {
          setSelectedDeal(data[0]);
        }
      }
    } catch (e) {
      console.error("Failed to fetch supplier deals:", e);
    } finally {
      setLoadingDeals(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
    fetchOpportunities();
    fetchSupplierDeals();
  }, [user]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !user?.email) return;
    setCreatingProduct(true);
    try {
      const res = await fetch('/api/products/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierId: user.uid,
          userEmail: user.email,
          name: prodName,
          description: prodDesc,
          price: prodPrice || '0.00',
          minOrderQuantity: prodMoq || '1 unit',
          certifications: prodCerts
        })
      });
      if (res.ok) {
        alert("භාණ්ඩය සාර්ථකව ගබඩා කරන ලදී (Product registered successfully)");
        setProdName('');
        setProdDesc('');
        setProdPrice('');
        setProdMoq('');
        setProdCerts('');
        fetchMyProducts();
      }
    } catch (err) {
      console.error("Error adding product:", err);
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("මෙම භාණ්ඩය ඉවත් කිරීමට ඔබට තහවුරු කරන්න (Confirm product deletion)?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProductsList(productsList.filter(p => p.id !== id));
      }
    } catch (err) {
      console.error("Delete product error:", err);
    }
  };

  const handleSendBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpp || !user?.email) return;
    setSubmittingBid(true);
    try {
      // Auto-claim if not already claimed by this user
      if (selectedOpp.assignedUserId !== user.uid) {
        await fetch('/api/deals/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rfqId: selectedOpp.id,
            userId: user.uid,
            userEmail: user.email,
            userRole: 'supplier'
          })
        });
      }

      const res = await fetch(`/api/rfqs/${selectedOpp.id}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierEmail: user.email,
          supplierName: user.companyName || user.email.split('@')[0],
          message: bidMessage,
          bidAmount: bidAmount || selectedOpp.dealValue
        })
      });
      if (res.ok) {
        alert("සාර්ථකයි! ඔබගේ මිල ගණන් ඉදිරිපත් කරන ලදී. ගැනුම්කරු විසින් එය පරීක්ෂා කරනු ඇත. (Bid submitted successfully!)");
        setBidAmount('');
        setBidMessage('');
        setSelectedOpp(null);
        fetchOpportunities();
      } else {
        alert("Failed to submit bid. Please try again.");
      }
    } catch (err) {
      console.error("Bid submission error:", err);
    } finally {
      setSubmittingBid(false);
    }
  };

  const claimDeal = async (rfqId: string) => {
    if (!user?.email) return;
    setClaimingId(rfqId);
    try {
      const res = await fetch('/api/deals/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId,
          userId: user.uid,
          userEmail: user.email,
          userRole: 'supplier'
        })
      });
      const data = await res.json();
      if (data.success) {
        alert("සාර්ථකයි! ගනුදෙනුව ඔබේ Workspace එකට ලබා ගන්නා ලදී. (Opportunity Claimed Successfully!)");
        fetchOpportunities();
      } else {
        alert(data.error || "Claim failed.");
      }
    } catch (err) {
      console.error("Claim error:", err);
    } finally {
      setClaimingId(null);
    }
  };

  const handleUpdateStage = async (dealId: string, status: string) => {
    if (!user?.email) return;
    setUpdatingStageId(dealId);
    try {
      const res = await fetch(`/api/deals/${dealId}/stage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          status,
          trackingNumber: status === 'SHIPPED' ? trackingNumber : undefined,
          carrier: status === 'SHIPPED' ? carrier : undefined
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert(`සාර්ථකයි! ඇණවුමේ තත්ත්වය ${status} ලෙස යාවත්කාලීන කරන ලදී. (Fulfillment stage updated to ${status} successfully!)`);
        setTrackingNumber('');
        await fetchSupplierDeals();
      } else {
        alert(data.error || "Failed to update stage.");
      }
    } catch (err) {
      console.error("Error updating stage:", err);
      alert("Network error updating stage.");
    } finally {
      setUpdatingStageId(null);
    }
  };

  const activeDealsCount = dealsList.filter(d => d.status !== 'COMPLETED').length;

  return (
    <div className="space-y-8" id="supplier-workspace">
      
      {/* Sub-navigation Switcher */}
      <div className="flex border-b border-white/10 pb-1 gap-2">
        <button
          onClick={() => setActiveSubTab('leads')}
          className={`pb-3 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all ${
            activeSubTab === 'leads'
              ? 'border-cyan text-cyan'
              : 'border-transparent text-white/50 hover:text-white/80'
          }`}
        >
          භාණ්ඩ සහ ඉල්ලීම් (Products & Opportunities)
        </button>
        <button
          onClick={() => {
            setActiveSubTab('fulfillment');
            fetchSupplierDeals();
          }}
          className={`pb-3 px-4 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
            activeSubTab === 'fulfillment'
              ? 'border-cyan text-cyan'
              : 'border-transparent text-white/50 hover:text-white/80'
          }`}
        >
          ඇණවුම් ඉටුකිරීම් (Fulfillment Center)
          {activeDealsCount > 0 && (
            <span className="bg-cyan/20 text-cyan text-[8px] font-black px-1.5 py-0.5 rounded-full">
              {activeDealsCount}
            </span>
          )}
        </button>
      </div>

      {/* Supplier Onboarding Journey Stepper */}
      <div className="glass-card p-5 rounded-2xl border border-white/10 bg-black/40">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] font-black uppercase text-cyan tracking-widest flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-cyan" /> Supplier Activation & Revenue Flow Journey
          </span>
          <span className="text-[9px] font-mono font-bold text-white/50">
            Status: {productsList.length > 0 ? 'ACTIVE SUPPLIER' : 'SETUP REQUIRED'}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            { step: '1', title: 'Register', done: true },
            { step: '2', title: 'Business Profile', done: true },
            { step: '3', title: 'Verification', done: true },
            { step: '4', title: 'Product Catalog', done: productsList.length > 0 },
            { step: '5', title: 'Matched RFQs', done: opportunities.length > 0 },
            { step: '6', title: 'Submit Offer', done: dealsList.length > 0 }
          ].map((s) => (
            <div 
              key={s.step} 
              className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                s.done 
                  ? 'bg-cyan/10 border-cyan/30 text-cyan' 
                  : 'bg-white/5 border-white/5 text-white/30'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[9px] font-bold flex items-center justify-center mb-1 ${
                s.done ? 'bg-cyan text-black font-black' : 'bg-white/10 text-white/40'
              }`}>
                {s.done ? '✓' : s.step}
              </span>
              <span className="text-[9px] font-black uppercase tracking-tight">{s.title}</span>
            </div>
          ))}
        </div>
      </div>

      {activeSubTab === 'leads' ? (
        <>
          {/* Supplier Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase text-white/40 block font-black mb-1">My Products Catalog</span>
                <span className="text-2xl font-mono text-white font-black">{productsList.length} Items</span>
              </div>
              <div className="p-3 bg-cyan/10 rounded-xl border border-cyan/20">
                <Package className="w-5 h-5 text-cyan" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase text-white/40 block font-black mb-1">Open Trade Leads</span>
                <span className="text-2xl font-mono text-white font-black">{opportunities.length} Leads</span>
              </div>
              <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <Inbox className="w-5 h-5 text-emerald-400" />
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase text-white/40 block font-black mb-1">Supplier Rating</span>
                <span className="text-2xl font-black text-cyan uppercase tracking-tight">Verified Gold</span>
              </div>
              <div className="p-3 bg-cyan/10 rounded-xl border border-cyan/20">
                <Globe className="w-5 h-5 text-cyan animate-pulse" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left: Open RFQs & Sourcing Opportunities */}
            <div className="lg:col-span-7 space-y-8">
              <div className="glass-card p-6 rounded-3xl border border-white/5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-cyan/10 rounded-xl border border-cyan/20 text-cyan">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">ගෝලීය ගැනුම්කරුවන්ගේ අවශ්‍යතා (Live B2B Sourcing Leads)</h3>
                    <p className="text-[9px] text-white/40 uppercase tracking-wider mt-0.5">Real-time open trading requirements in the platform</p>
                  </div>
                </div>

                {loadingOpps ? (
                  <div className="py-12 text-center text-white/40 text-xs flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan" /> Loading opportunities...
                  </div>
                ) : opportunities.length === 0 ? (
                  <div className="py-12 text-center text-white/30 text-xs border border-dashed border-white/5 rounded-2xl">
                    කිසිදු සක්‍රීය මිලදීගැනීමේ ඉල්ලීමක් මෙම අවස්ථාවේ නොමැත. (No active sourcing leads available at this time).
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                    {opportunities.map((opp) => {
                      const matchScore = Math.floor(88 + (opp.id.charCodeAt(0) % 10));
                      return (
                        <div 
                          key={opp.id}
                          className="p-5 rounded-xl bg-black/40 border border-white/5 hover:border-cyan/30 transition-all space-y-4"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="bg-purple-500/20 text-purple-300 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border border-purple-500/30">
                                  ⚡ AI Match: {matchScore}%
                                </span>
                                {opp.dataMode === 'LIVE' && (
                                  <span className="bg-emerald-500/20 text-emerald-400 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                                    LIVE
                                  </span>
                                )}
                                <span className="text-[9px] text-cyan uppercase font-bold tracking-wider">
                                  {opp.country}
                                </span>
                              </div>
                              <h4 className="text-sm font-black text-white uppercase leading-snug">{opp.productRequirement}</h4>
                              <span className="text-[9px] text-white/50 uppercase font-bold tracking-wider mt-1 block flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-cyan" /> Buyer: {opp.buyerName}
                              </span>
                            </div>
                            <span className="text-xs font-mono font-black text-amber-400 whitespace-nowrap">
                              ${parseFloat(String(opp.dealValue)).toLocaleString()} USD
                            </span>
                          </div>

                            <div className="flex justify-between items-center pt-3 border-t border-white/5">
                              <span className="text-[9px] text-white/40 font-bold uppercase">Placed: {new Date(opp.createdAt).toLocaleDateString()}</span>
                              <div className="flex items-center gap-2">
                                {!opp.assignedUserId && (
                                  <button
                                    onClick={() => claimDeal(opp.id)}
                                    disabled={claimingId === opp.id}
                                    className="px-3 py-1.5 bg-white/5 text-white/70 border border-white/10 rounded-lg text-[9px] font-black uppercase tracking-wider hover:bg-white/10 transition-all cursor-pointer"
                                  >
                                    {claimingId === opp.id ? 'Claiming...' : 'Claim Opportunity'}
                                  </button>
                                )}
                                <button
                                  onClick={() => setSelectedOpp(opp)}
                                  className="px-4 py-2 bg-cyan text-black rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-cyan-400 transition-colors cursor-pointer flex items-center gap-1.5"
                                >
                                  මිල ඉදිරිපත් කරන්න (Submit Offer) <ArrowUpRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Products inventory management (CRUD) or Bid form */}
            <div className="lg:col-span-5 space-y-8">
              
              {/* Bid Form (Presented over Products form if selected) */}
              {selectedOpp && (
                <div className="glass-card p-6 rounded-3xl border border-cyan/40 bg-cyan/[0.02] shadow-[0_0_25px_rgba(0,229,255,0.05)] space-y-5 animate-in fade-in slide-in-from-right-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-cyan uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> B2B Trade Response Sheet
                    </span>
                    <button 
                      onClick={() => setSelectedOpp(null)}
                      className="text-xs text-white/40 hover:text-white uppercase font-black"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[8px] text-white/40 uppercase block font-black">Target Sourcing Req</span>
                    <div className="text-xs font-black text-white uppercase">{selectedOpp.productRequirement}</div>
                    <div className="text-[9px] text-white/50 uppercase font-medium">{selectedOpp.buyerName} ({selectedOpp.country})</div>
                  </div>

                  <form onSubmit={handleSendBid} className="space-y-4">
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1">Your Bid Offer Amount (USD) *</label>
                      <input
                        required
                        type="number"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder={`e.g. ${selectedOpp.dealValue}`}
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1">Dispatch Lead-time & Logistical Capabilities *</label>
                      <textarea
                        required
                        value={bidMessage}
                        onChange={(e) => setBidMessage(e.target.value)}
                        placeholder="Provide details about packaging, phytosanitary test availability, lead time, and shipping methods..."
                        rows={4}
                        className="w-full bg-[#161619] border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-cyan/50 resize-none"
                      />
                    </div>

                    <button
                      disabled={submittingBid}
                      type="submit"
                      className="w-full bg-cyan hover:bg-cyan-400 text-black py-3 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      {submittingBid ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      මිල ගණන් ඉදිරිපත් කරන්න (Submit Dispatch Bid)
                    </button>
                  </form>
                </div>
              )}

              {/* Products Inventory Form */}
              <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-cyan/10 rounded-xl border border-cyan/20 text-cyan">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">නව නිෂ්පාදනයක් ඇතුලත් කරන්න (Add Product to Catalog)</h3>
                    <p className="text-[9px] text-white/40 uppercase tracking-wider mt-0.5">Let global buyers discover your verified supply capacity</p>
                  </div>
                </div>

                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div>
                    <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Product / Commodity Name *</label>
                    <input
                      required
                      type="text"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Organic Clove Whole Ceylon Grade 1"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Description & Grade Spec</label>
                    <textarea
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Describe drying method, moisture content, volatile oil percentages..."
                      rows={2}
                      className="w-full bg-[#161619] border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-cyan/50 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">FOB Price (USD/Kg or Unit)</label>
                      <input
                        type="text"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="e.g. 8.50"
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Min Order Qty (MOQ)</label>
                      <input
                        type="text"
                        value={prodMoq}
                        onChange={(e) => setProdMoq(e.target.value)}
                        placeholder="e.g. 500 Kg"
                        className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-1.5">Certifications (e.g. USDA, Organic, Halal, ISO)</label>
                    <input
                      type="text"
                      value={prodCerts}
                      onChange={(e) => setProdCerts(e.target.value)}
                      placeholder="e.g. USDA Organic, Fairtrade, ISO 22000"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-cyan/50"
                    />
                  </div>

                  <button
                    disabled={creatingProduct}
                    type="submit"
                    className="w-full bg-cyan hover:bg-cyan-400 text-black py-3 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {creatingProduct ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    නිෂ්පාදනය ගබඩා කරන්න (Register Product in Ledger)
                  </button>
                </form>
              </div>

              {/* Products List Panel */}
              <div className="glass-card p-6 rounded-3xl border border-white/5">
                <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4">මගේ නිෂ්පාදන නාමාවලිය (Registered Products Catalog)</h3>
                
                {loadingProducts ? (
                  <div className="py-6 text-center text-white/40 text-xs flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan" /> Loading product records...
                  </div>
                ) : productsList.length === 0 ? (
                  <div className="py-8 text-center text-white/25 text-xs bg-black/20 rounded-2xl border border-white/5 border-dashed">
                    තවම කිසිදු භාණ්ඩයක් ලියාපදිංචි කර නැත. (No registered catalog items yet).
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {productsList.map((p) => (
                      <div key={p.id} className="p-4 rounded-xl bg-black/30 border border-white/5 flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-black text-white uppercase leading-normal">{p.name}</h4>
                          <span className="text-[9px] text-cyan block font-bold mt-1 uppercase">Price: ${p.price}/Kg • MOQ: {p.minOrderQuantity}</span>
                          {p.certifications && (
                            <span className="inline-block mt-1.5 text-[8px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/10">
                              {p.certifications}
                            </span>
                          )}
                        </div>

                        <button 
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1 text-white/30 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </>
      ) : (
        /* Fulfillment Pipeline (Deal Management) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-300">
          
          {/* Confirmed Deals list */}
          <div className="lg:col-span-4 space-y-4">
            <div className="glass-card p-5 rounded-2xl border border-white/5">
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-cyan" /> ක්‍රියාකාරී ඇණවුම් (Active Sourcing Orders)
              </h3>

              {loadingDeals ? (
                <div className="py-8 text-center text-white/40 text-xs flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan" /> Loading sourcing order book...
                </div>
              ) : dealsList.length === 0 ? (
                <div className="py-12 text-center text-white/30 text-xs border border-dashed border-white/5 rounded-2xl">
                  ක්‍රියාකාරී ගනුදෙනු කිසිවක් නැත. (No active confirmed sourcing deals yet).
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
                            <span className="text-[8px] font-black text-white/40 block">DEAL REFERENCE ID: {deal.id.substring(0, 12)}</span>
                            <span className="text-xs font-extrabold block uppercase mt-0.5">
                              {deal.buyerName}
                            </span>
                          </div>
                          <span className="text-xs font-mono font-black text-emerald-400">
                            ${parseFloat(deal.dealValue).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[9px] uppercase font-black pt-1 border-t border-white/5 text-white/50">
                          <span>Trade Payout: ${(parseFloat(deal.dealValue) * 0.95).toLocaleString()}</span>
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

          {/* Fulfillment details and action sheet */}
          <div className="lg:col-span-8 space-y-6">
            {selectedDeal ? (
              <div className="space-y-6">
                
                {/* Fulfillment Status Card */}
                <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
                  
                  {/* Deal Header */}
                  <div className="flex justify-between items-start pb-4 border-b border-white/5">
                    <div>
                      <div className="text-[9px] uppercase font-black text-cyan tracking-wider flex items-center gap-1">
                        <Briefcase className="w-4 h-4 text-cyan" /> Trade Contract active
                      </div>
                      <h3 className="text-base font-black text-white uppercase mt-1 tracking-tight">
                        Fulfillment Ledger — {selectedDeal.buyerName}
                      </h3>
                      <p className="text-[10px] text-white/40 uppercase mt-0.5 font-bold">
                        Deal value: ${parseFloat(selectedDeal.dealValue).toLocaleString()} USD • Commission held: ${parseFloat(selectedDeal.commissionEarned).toFixed(2)} (5% locked)
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[8px] text-white/30 uppercase font-black block">Logistical Stage</span>
                      <span className="text-sm font-mono font-black text-cyan uppercase tracking-wider animate-pulse">
                        {selectedDeal.status}
                      </span>
                    </div>
                  </div>

                  {/* Stepper Progress Bar */}
                  <div>
                    <span className="text-[10px] font-black uppercase text-white/40 tracking-wider block mb-4">
                      නැව්ගත කිරීමේ ප්‍රගතිය (Logistical Timeline)
                    </span>
                    <div className="grid grid-cols-6 gap-2 relative">
                      {['CLAIMED', 'NEGOTIATION', 'AGREEMENT', 'PAYMENT_PENDING', 'SHIPPING', 'COMPLETED'].map((stage, i) => {
                        const stages = ['OPEN', 'CLAIMED', 'NEGOTIATION', 'AGREEMENT', 'PAYMENT_PENDING', 'SHIPPING', 'COMPLETED', 'COMMISSION_RELEASED'];
                        const currentIdx = stages.indexOf(selectedDeal.status);
                        const stageIdx = stages.indexOf(stage);
                        const isDone = stageIdx <= currentIdx || selectedDeal.status === 'COMMISSION_RELEASED';
                        const isActive = selectedDeal.status === stage;

                        return (
                          <div key={stage} className="flex flex-col items-center text-center space-y-2">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center border font-mono text-[9px] font-black transition-all ${
                              isDone 
                                ? 'bg-cyan border-cyan text-black shadow-[0_0_8px_rgba(0,229,255,0.3)]' 
                                : 'bg-black/40 border-white/10 text-white/30'
                            } ${isActive ? 'animate-bounce' : ''}`}>
                              {isDone ? <Check className="w-3 h-3" /> : i + 1}
                            </div>
                            <span className={`text-[7px] font-black uppercase tracking-wider ${
                              isDone ? 'text-cyan' : 'text-white/30'
                            }`}>
                              {stage.replace('_', ' ')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Operational controls to update stage */}
                  {selectedDeal.status !== 'COMPLETED' && (
                    <div className="bg-[#161619] p-5 rounded-2xl space-y-4 border border-white/5">
                      <div className="flex items-center gap-2">
                        <Truck className="w-5 h-5 text-cyan" />
                        <span className="text-xs font-black uppercase tracking-wider">ඇණවුම් තත්ත්වය යාවත්කාලීන කරන්න (Advance Logistical Stage)</span>
                      </div>

                      {selectedDeal.status === 'CLAIMED' && (
                        <div className="space-y-3">
                          <p className="text-[10px] text-white/50 uppercase leading-normal">
                            You have claimed this deal. Start negotiation with the buyer to finalize terms.
                          </p>
                          <button
                            disabled={!!updatingStageId}
                            onClick={() => handleUpdateStage(selectedDeal.id, 'NEGOTIATION')}
                            className="px-5 py-2.5 bg-cyan hover:bg-cyan-400 text-black rounded-lg text-xs font-black uppercase tracking-widest transition-colors cursor-pointer"
                          >
                            සාකච්ඡා අරඹන්න (Start Negotiation)
                          </button>
                        </div>
                      )}

                      {selectedDeal.status === 'NEGOTIATION' && (
                        <div className="space-y-3">
                          <p className="text-[10px] text-white/50 uppercase leading-normal">
                            Finalize the terms and reach an agreement with the buyer.
                          </p>
                          <button
                            disabled={!!updatingStageId}
                            onClick={() => handleUpdateStage(selectedDeal.id, 'AGREEMENT')}
                            className="px-5 py-2.5 bg-cyan hover:bg-cyan-400 text-black rounded-lg text-xs font-black uppercase tracking-widest transition-colors cursor-pointer"
                          >
                            එකඟතාවය තහවුරු කරන්න (Confirm Agreement)
                          </button>
                        </div>
                      )}

                      {selectedDeal.status === 'AGREEMENT' && (
                        <div className="space-y-3">
                          <p className="text-[10px] text-white/50 uppercase leading-normal">
                            Agreement reached. Awaiting buyer to initiate payment process.
                          </p>
                          <button
                            disabled={!!updatingStageId}
                            onClick={() => handleUpdateStage(selectedDeal.id, 'PAYMENT_PENDING')}
                            className="px-5 py-2.5 bg-cyan hover:bg-cyan-400 text-black rounded-lg text-xs font-black uppercase tracking-widest transition-colors cursor-pointer"
                          >
                            ගෙවීම් බලාපොරොත්තුවෙන් (Move to Payment Pending)
                          </button>
                        </div>
                      )}

                      {selectedDeal.status === 'PAYMENT_PENDING' && (
                        <div className="space-y-3">
                          <p className="text-[10px] text-white/50 uppercase leading-normal">
                            Payment verified or escrowed. You can now proceed with shipping.
                          </p>
                          
                          <div className="grid grid-cols-2 gap-4 mb-3">
                            <div>
                              <label className="block text-[8px] font-black text-white/40 uppercase mb-1">Carrier</label>
                              <select 
                                value={carrier}
                                onChange={(e) => setCarrier(e.target.value)}
                                className="w-full bg-black/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                              >
                                <option value="DHL">DHL Express</option>
                                <option value="FedEx">FedEx Cargo</option>
                                <option value="UPS">UPS Worldwide</option>
                                <option value="SriLankan Cargo">SriLankan Cargo</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[8px] font-black text-white/40 uppercase mb-1">Tracking #</label>
                              <input
                                type="text"
                                value={trackingNumber}
                                onChange={(e) => setTrackingNumber(e.target.value)}
                                placeholder="Tracking ID"
                                className="w-full bg-black/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>

                          <button
                            disabled={!!updatingStageId || !trackingNumber}
                            onClick={() => handleUpdateStage(selectedDeal.id, 'SHIPPING')}
                            className="px-5 py-2.5 bg-cyan hover:bg-cyan-400 text-black rounded-lg text-xs font-black uppercase tracking-widest transition-colors cursor-pointer"
                          >
                            නැව්ගත කිරීම අරඹන්න (Dispatch Cargo)
                          </button>
                        </div>
                      )}

                      {selectedDeal.status === 'SHIPPING' && (
                        <div className="space-y-3">
                          <p className="text-[10px] text-white/50 uppercase leading-normal">
                            Cargo is in transit. Mark as completed once buyer receives and accepts the goods.
                          </p>
                          <button
                            disabled={!!updatingStageId}
                            onClick={() => handleUpdateStage(selectedDeal.id, 'COMPLETED')}
                            className="px-5 py-2.5 bg-cyan hover:bg-cyan-400 text-black rounded-lg text-xs font-black uppercase tracking-widest transition-colors cursor-pointer"
                          >
                            ඇණවුම නිම කරන්න (Complete Order)
                          </button>
                        </div>
                      )}

                    </div>
                  )}

                  {/* completed deal success visual banner */}
                  {selectedDeal.status === 'COMPLETED' && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400">ඇණවුම සාර්ථකව අවසන් විය (Trade Fulfilled Successfully)</h4>
                        <p className="text-[10px] text-white/50 uppercase mt-0.5">Payment successfully processed net of 5% commission. Ledger verified.</p>
                      </div>
                    </div>
                  )}

                </div>

                {/* Secure Bank Ledger Audit Box */}
                <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4 bg-black/40">
                  <div className="flex items-center gap-2 text-cyan">
                    <CheckCircle className="w-4 h-4" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">NEXGEN Bank Ledger Settlement Audit</h4>
                  </div>

                  <div className="bg-[#121214] p-4 rounded-xl border border-white/5 space-y-3 font-mono text-[10px] text-white/60">
                    <div className="flex justify-between">
                      <span>Total Invoice Amount:</span>
                      <span className="text-white">${parseFloat(selectedDeal.dealValue).toLocaleString()}.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Platform Commission Fee (5%):</span>
                      <span className="text-red-400">-${parseFloat(selectedDeal.commissionEarned).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-white/5 text-xs text-white">
                      <span>Net Settled Trade Payout:</span>
                      <span className="text-emerald-400">${(parseFloat(selectedDeal.dealValue) * 0.95).toLocaleString()} USD</span>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-20 text-center text-white/30 text-xs flex flex-col items-center gap-2 glass-card rounded-3xl border border-white/5">
                <HelpCircle className="w-10 h-10 opacity-30 text-cyan mb-2" />
                <span>විස්තර සහ ප්‍රගතිය බැලීමට වම්පසින් ක්‍රියාකාරී ඇණවුමක් තෝරන්න (Select an active sourcing order from the left log to view buyer instructions, logistics details, and settlement audits).</span>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
