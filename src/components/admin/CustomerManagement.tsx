import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, MoreVertical, Shield, 
  Mail, Phone, Globe, ChevronLeft, ChevronRight,
  Download, UserPlus, Trash2, CheckCircle, XCircle, Clock,
  Activity, TrendingUp, AlertCircle, Zap, Award, Check, RefreshCw, Star
} from 'lucide-react';
import { authFetch } from '../../lib/authFetch';

interface User {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  subscriptionPlan: string;
  subscriptionStatus: string;
  totalRevenue: string;
  createdAt: string;
  is_admin?: boolean;
}

interface CustomerHealthResult {
  userId: string;
  email: string;
  displayName: string | null;
  companyName: string | null;
  role: string | null;
  healthScore: number;
  category: 'Healthy' | 'Needs Attention' | 'At Risk';
  metrics: {
    totalDeals: number;
    completedDeals: number;
    failedDeals: number;
    totalVolume: number;
    messageCount: number;
    lastActivityDaysAgo: number;
  };
  aiInsights: {
    satisfactionScore: number;
    retentionRiskPercent: number;
    relationshipSummary: string;
    keyStrengths: string[];
    keyWeaknesses: string[];
    recommendedActions: string[];
  };
}

interface RiskDetectionResult {
  userId: string;
  email: string;
  companyName: string | null;
  riskType: 'Inactive' | 'Declining Activity' | 'Failed Negotiation' | 'Support Issue';
  severity: 'High' | 'Medium' | 'Low';
  details: string;
  recommendations: string[];
}

interface RepeatOrderPrediction {
  userId: string;
  email: string;
  companyName: string | null;
  reorderProbability: number;
  suggestedTiming: string;
  predictedCategory: string;
  recommendedActions: string[];
  insights: string;
}

interface SupplierRelationshipResult {
  supplierId: string;
  companyName: string;
  email: string;
  reliabilityScore: number;
  responseTimeRating: string;
  deliveryPerformance: string;
  completionRate: number;
  buyerFeedbackSentiment: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

interface SuccessCenterSummary {
  healthScores: CustomerHealthResult[];
  risks: RiskDetectionResult[];
  suppliers: SupplierRelationshipResult[];
  repeatPredictions: RepeatOrderPrediction[];
}

export const CustomerManagement: React.FC = () => {
  // Navigation & Toggle states
  const [activeTab, setActiveTab] = useState<'registry' | 'success_center'>('success_center');
  
  // Registry States
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // AI Success Center States
  const [csSummary, setCsSummary] = useState<SuccessCenterSummary | null>(null);
  const [loadingCS, setLoadingCS] = useState(true);
  const [refreshingCS, setRefreshingCS] = useState(false);
  const [approvedActions, setApprovedActions] = useState<Record<string, boolean>>({});
  const [executingActionId, setExecutingActionId] = useState<string | null>(null);

  // Detail panel state for active selection
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerHealthResult | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (planFilter) params.append('plan', planFilter);
      
      const res = await authFetch(`/api/admin/customers?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCSSummary = async () => {
    setLoadingCS(true);
    try {
      const res = await authFetch('/api/admin/customer-success-summary');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCsSummary({
            healthScores: data.healthScores || [],
            risks: data.risks || [],
            suppliers: data.suppliers || [],
            repeatPredictions: data.repeatPredictions || []
          });
          if (data.healthScores?.length > 0 && !selectedCustomer) {
            setSelectedCustomer(data.healthScores[0]);
          }
        }
      }
    } catch (err) {
      console.error("CS Summary fetch error:", err);
    } finally {
      setLoadingCS(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchCSSummary();
  }, [planFilter, search]);

  const handleRefreshCS = async () => {
    setRefreshingCS(true);
    await fetchCSSummary();
    setRefreshingCS(false);
  };

  const handleApproveAction = async (email: string, action: string, type: string, actionId: string) => {
    setExecutingActionId(actionId);
    try {
      const res = await authFetch('/api/admin/customer-success/approve-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, action, type })
      });
      if (res.ok) {
        setApprovedActions(prev => ({ ...prev, [actionId]: true }));
      } else {
        alert("Action execution declined by gateway rules.");
      }
    } catch (err) {
      console.error("Approve action error:", err);
    } finally {
      setExecutingActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Sub-Navigation Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan" /> 
            Customer Hub & Retention
          </h2>
          <p className="text-xs text-white/40 font-mono uppercase tracking-widest">
            {activeTab === 'registry' ? 'Sovereign client directory & active plans' : 'NEXGEN AI Customer Success Center'}
          </p>
        </div>

        {/* View Toggle Controls */}
        <div className="flex bg-[#0c0c10] border border-white/5 rounded-xl p-1 shrink-0 self-stretch sm:self-auto">
          <button
            onClick={() => setActiveTab('success_center')}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-[10.5px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
              activeTab === 'success_center' 
                ? 'bg-cyan text-black' 
                : 'text-white/40 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> AI Success Suite
          </button>
          <button
            onClick={() => setActiveTab('registry')}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-[10.5px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
              activeTab === 'registry' 
                ? 'bg-cyan text-black' 
                : 'text-white/40 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Registry Accounts
          </button>
        </div>
      </div>

      {activeTab === 'success_center' ? (
        // ==========================================
        // 1. AI CUSTOMER SUCCESS SUITE VIEW
        // ==========================================
        <div className="space-y-6">
          
          {/* Summary Health Scoreboard Card Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-5 border border-white/5 bg-black/40">
              <span className="text-[9px] text-white/40 font-bold uppercase tracking-widest">Global Clients Tracked</span>
              <div className="text-2xl font-mono font-black text-white mt-1">
                {loadingCS ? '...' : csSummary?.healthScores.length || 0}
              </div>
              <p className="text-[8px] text-cyan uppercase font-bold tracking-tighter mt-1">Sovereign Accounts</p>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-emerald-500/10 bg-emerald-500/3">
              <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest">Healthy Partners</span>
              <div className="text-2xl font-mono font-black text-emerald-400 mt-1">
                {loadingCS ? '...' : csSummary?.healthScores.filter(s => s.category === 'Healthy').length || 0}
              </div>
              <p className="text-[8px] text-emerald-500 uppercase font-bold tracking-tighter mt-1">Low-Risk Accounts</p>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-amber-500/10 bg-amber-500/3">
              <span className="text-[9px] text-amber-500 font-bold uppercase tracking-widest">Needs Attention</span>
              <div className="text-2xl font-mono font-black text-amber-500 mt-1">
                {loadingCS ? '...' : csSummary?.healthScores.filter(s => s.category === 'Needs Attention').length || 0}
              </div>
              <p className="text-[8px] text-amber-500 uppercase font-bold tracking-tighter mt-1">Moderate Risk Factor</p>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-rose-500/10 bg-rose-500/3">
              <span className="text-[9px] text-rose-400 font-bold uppercase tracking-widest">At-Risk Alerts</span>
              <div className="text-2xl font-mono font-black text-rose-400 mt-1">
                {loadingCS ? '...' : csSummary?.healthScores.filter(s => s.category === 'At Risk').length || 0}
              </div>
              <p className="text-[8px] text-rose-500 uppercase font-bold tracking-tighter mt-1">Retention Watchlist</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* COLUMN 1: Accounts List with Health Scores */}
            <div className="lg:col-span-2 space-y-6">
              
              <div className="glass-card rounded-3xl border border-white/5 bg-black/40 overflow-hidden">
                <div className="p-5 border-b border-white/5 flex justify-between items-center bg-black/20">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan" /> Accounts Health Index
                  </h3>
                  <button 
                    onClick={handleRefreshCS}
                    className="p-1.5 hover:bg-white/5 rounded-lg border border-white/10 text-white/50 hover:text-white transition-all flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider"
                  >
                    <RefreshCw className={`w-3 h-3 ${refreshingCS ? 'animate-spin' : ''}`} /> Refresh AI Index
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-mono">
                    <thead>
                      <tr className="border-b border-white/5 text-[9px] uppercase text-white/40 font-bold">
                        <th className="py-3 px-4">Entity Email / Company</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4 text-center">Deals</th>
                        <th className="py-3 px-4 text-right">Volume</th>
                        <th className="py-3 px-4 text-center">Health Score</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loadingCS ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-white/30">
                            <Clock className="w-5 h-5 text-cyan animate-spin inline-block mr-2" />
                            Synchronizing Customer Success Suite...
                          </td>
                        </tr>
                      ) : csSummary?.healthScores.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-white/20 italic">
                            Waiting for transactional accounts logging.
                          </td>
                        </tr>
                      ) : (
                        csSummary?.healthScores.map((h, idx) => (
                          <tr 
                            key={idx} 
                            onClick={() => setSelectedCustomer(h)}
                            className={`border-b border-white/5 cursor-pointer transition-all hover:bg-white/3 ${
                              selectedCustomer?.email === h.email ? 'bg-cyan/5 border-l-4 border-l-cyan' : ''
                            }`}
                          >
                            <td className="py-3.5 px-4">
                              <span className="text-white font-black block uppercase">{h.displayName || 'Anonymous'}</span>
                              <span className="text-[10px] text-white/40 block font-normal lowercase">{h.email}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded uppercase ${
                                h.role === 'buyer' ? 'bg-sky-500/10 text-sky-400' : 'bg-emerald-500/10 text-emerald-400'
                              }`}>
                                {h.role}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center text-white font-bold">{h.metrics.totalDeals}</td>
                            <td className="py-3 px-4 text-right text-emerald-400 font-bold">${h.metrics.totalVolume.toLocaleString()}</td>
                            <td className="py-3 px-4">
                              <div className="flex flex-col items-center justify-center">
                                <span className={`text-xs font-black ${
                                  h.category === 'Healthy' ? 'text-emerald-400' :
                                  h.category === 'Needs Attention' ? 'text-amber-500' : 'text-rose-400'
                                }`}>
                                  {h.healthScore}%
                                </span>
                                <span className="text-[7.5px] text-white/30 uppercase font-black">{h.category}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCustomer(h);
                                }}
                                className="px-2.5 py-1 bg-white/5 border border-white/10 hover:bg-cyan hover:text-black rounded-lg transition-all text-[9px] font-black uppercase"
                              >
                                Audit CS
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Customer Risk Alerts Panel */}
              <div className="glass-card rounded-3xl border border-white/5 bg-black/40 overflow-hidden">
                <div className="p-5 border-b border-white/5 bg-black/20">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500" /> Customer Risk Detection & Churn Prevention
                  </h3>
                </div>
                <div className="p-5 space-y-4">
                  {loadingCS ? (
                    <div className="text-center py-6 text-white/30">Analyzing account activity risks...</div>
                  ) : csSummary?.risks.length === 0 ? (
                    <div className="text-center py-6 text-white/20 italic">No high-risk customer churn patterns detected. All accounts stable.</div>
                  ) : (
                    csSummary?.risks.map((risk, i) => {
                      const actionId = `risk_${risk.userId}_${i}`;
                      const isApproved = approvedActions[actionId];
                      return (
                        <div key={i} className="p-4 rounded-2xl bg-white/3 border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded uppercase ${
                                risk.severity === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                              }`}>
                                {risk.severity} severity
                              </span>
                              <span className="text-xs font-black text-white uppercase">{risk.companyName || risk.email}</span>
                            </div>
                            <p className="text-xs text-white/60 font-medium">{risk.details}</p>
                            <div className="text-[10px] text-cyan mt-1 flex items-center gap-1 font-bold">
                              <Zap className="w-3 h-3 text-cyan" /> Rec: {risk.recommendations[0]}
                            </div>
                          </div>
                          
                          <button
                            disabled={isApproved || executingActionId === actionId}
                            onClick={() => handleApproveAction(risk.email, risk.recommendations[0], 'RISK_RETENTION', actionId)}
                            className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition-all ${
                              isApproved 
                                ? 'bg-emerald-500/20 text-emerald-400 cursor-default border border-emerald-500/20' 
                                : 'bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white text-rose-400 cursor-pointer'
                            }`}
                          >
                            {executingActionId === actionId ? (
                              <Clock className="w-3 h-3 animate-spin" />
                            ) : isApproved ? (
                              <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Outreach Sent</span>
                            ) : (
                              "Approve CS Outreach"
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Repeat Purchase Forecasting Panel */}
              <div className="glass-card rounded-3xl border border-white/5 bg-black/40 overflow-hidden">
                <div className="p-5 border-b border-white/5 bg-black/20">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" /> Repeat Ordering & restock Opportunity Intelligence
                  </h3>
                </div>
                <div className="p-5 space-y-4">
                  {loadingCS ? (
                    <div className="text-center py-6 text-white/30">Forecasting purchase frequencies...</div>
                  ) : csSummary?.repeatPredictions.length === 0 ? (
                    <div className="text-center py-6 text-white/20 italic">No past buying history to predict reorder timelines.</div>
                  ) : (
                    csSummary?.repeatPredictions.map((pred, i) => {
                      const actionId = `pred_${pred.userId}_${i}`;
                      const isApproved = approvedActions[actionId];
                      return (
                        <div key={i} className="p-4 rounded-2xl bg-white/3 border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-white uppercase">{pred.companyName || pred.email}</span>
                              <span className="text-[10px] text-white/40">Approaching reorder window</span>
                            </div>
                            <div className="flex items-center gap-4 text-xs mt-1">
                              <div>
                                <span className="text-white/40 uppercase text-[9px] font-bold block">Probability</span>
                                <span className={`font-mono font-black ${
                                  pred.reorderProbability >= 70 ? 'text-emerald-400' :
                                  pred.reorderProbability >= 40 ? 'text-amber-500' : 'text-white/60'
                                }`}>
                                  {pred.reorderProbability}%
                                </span>
                              </div>
                              <div>
                                <span className="text-white/40 uppercase text-[9px] font-bold block">Optimal Timing</span>
                                <span className="text-white font-bold">{pred.suggestedTiming}</span>
                              </div>
                              <div>
                                <span className="text-white/40 uppercase text-[9px] font-bold block">Target Goods</span>
                                <span className="text-cyan font-bold uppercase">{pred.predictedCategory}</span>
                              </div>
                            </div>
                            <p className="text-[11px] text-white/50 italic mt-1 leading-relaxed">"{pred.insights}"</p>
                          </div>

                          <button
                            disabled={isApproved || executingActionId === actionId}
                            onClick={() => handleApproveAction(pred.email, pred.recommendedActions[0], 'REPEAT_ORDER', actionId)}
                            className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition-all ${
                              isApproved 
                                ? 'bg-emerald-500/20 text-emerald-400 cursor-default border border-emerald-500/20' 
                                : 'bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500 hover:text-black text-emerald-400 cursor-pointer'
                            }`}
                          >
                            {executingActionId === actionId ? (
                              <Clock className="w-3 h-3 animate-spin" />
                            ) : isApproved ? (
                              <span className="flex items-center gap-1"><Check className="w-3 h-3" /> Restock Approved</span>
                            ) : (
                              "Approve restock offer"
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Supplier Relationship & Reliability Indexes */}
              <div className="glass-card rounded-3xl border border-white/5 bg-black/40 overflow-hidden">
                <div className="p-5 border-b border-white/5 bg-black/20">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-400" /> B2B Supplier reliability index & Performance audit
                  </h3>
                </div>
                <div className="p-5 space-y-4">
                  {loadingCS ? (
                    <div className="text-center py-6 text-white/30">Auditing supply chain histories...</div>
                  ) : csSummary?.suppliers.length === 0 ? (
                    <div className="text-center py-6 text-white/20 italic">No wholesale tea estates currently audited.</div>
                  ) : (
                    csSummary?.suppliers.map((sup, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-[#060608] border border-white/5 space-y-3">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <h4 className="text-xs font-black text-white uppercase">{sup.companyName}</h4>
                          </div>
                          <div className="flex items-center gap-1 text-[11px] font-mono text-purple-400 font-bold">
                            <Star className="w-3.5 h-3.5 text-purple-400 fill-purple-400" /> Score: {sup.reliabilityScore}/100
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                          <div>
                            <span className="text-white/40 uppercase text-[8px] font-bold block">Messaging Response</span>
                            <span className="text-white font-bold text-[10.5px]">{sup.responseTimeRating}</span>
                          </div>
                          <div>
                            <span className="text-white/40 uppercase text-[8px] font-bold block">Delivery Track Record</span>
                            <span className="text-white font-bold text-[10.5px]">{sup.deliveryPerformance}</span>
                          </div>
                          <div>
                            <span className="text-white/40 uppercase text-[8px] font-bold block">Contract completion</span>
                            <span className="text-emerald-400 font-bold text-[10.5px]">{sup.completionRate}% Rate</span>
                          </div>
                          <div>
                            <span className="text-white/40 uppercase text-[8px] font-bold block">Buyer Feedback Sentiment</span>
                            <span className="text-cyan font-bold text-[10.5px] uppercase">{sup.buyerFeedbackSentiment}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/3">
                          {sup.strengths.slice(0, 2).map((st, sIdx) => (
                            <span key={sIdx} className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold">✓ {st}</span>
                          ))}
                          {sup.weaknesses.slice(0, 2).map((wk, wIdx) => (
                            <span key={wIdx} className="text-[9px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full font-bold">⚠ {wk}</span>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* COLUMN 2: Selected Account Deep Audit details */}
            <div className="space-y-6">
              <div className="glass-card rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c0c12] to-transparent p-6 sticky top-24">
                <h3 className="text-xs font-black text-white uppercase tracking-widest border-b border-white/5 pb-3 mb-4 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-cyan" /> Success audit dashboard
                </h3>

                {selectedCustomer ? (
                  <div className="space-y-6">
                    <div className="text-center space-y-1.5">
                      <div className="w-16 h-16 rounded-3xl bg-cyan/10 border-2 border-cyan/20 flex items-center justify-center text-cyan text-xl font-bold mx-auto">
                        {selectedCustomer.displayName?.substring(0, 2).toUpperCase() || 'UN'}
                      </div>
                      <h4 className="text-base font-black text-white uppercase">{selectedCustomer.displayName || 'Unnamed User'}</h4>
                      <p className="text-[10px] text-white/40 font-mono lowercase">{selectedCustomer.email}</p>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan/10 border border-cyan/20 text-cyan text-[10px] font-black uppercase tracking-wider">
                        {selectedCustomer.role}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-y border-white/5 py-4 font-mono text-xs">
                      <div>
                        <span className="text-white/30 uppercase text-[8.5px] font-bold block">Account Status</span>
                        <span className={`text-[10.5px] font-bold ${
                          selectedCustomer.category === 'Healthy' ? 'text-emerald-400' :
                          selectedCustomer.category === 'Needs Attention' ? 'text-amber-500' : 'text-rose-400'
                        }`}>
                          {selectedCustomer.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-white/30 uppercase text-[8.5px] font-bold block">Satisfaction Score</span>
                        <span className="text-[10.5px] font-bold text-white">{selectedCustomer.aiInsights.satisfactionScore}/100</span>
                      </div>
                      <div>
                        <span className="text-white/30 uppercase text-[8.5px] font-bold block">Total Contracts</span>
                        <span className="text-[10.5px] font-bold text-white">{selectedCustomer.metrics.totalDeals} Deals</span>
                      </div>
                      <div>
                        <span className="text-white/30 uppercase text-[8.5px] font-bold block">Last active</span>
                        <span className="text-[10.5px] font-bold text-white">{selectedCustomer.metrics.lastActivityDaysAgo} days ago</span>
                      </div>
                    </div>

                    {/* AI Qualitative Narrative */}
                    <div className="space-y-2 bg-white/3 p-4 rounded-2xl border border-white/5">
                      <span className="text-[8px] uppercase tracking-widest text-cyan font-black block">AI Account Summary</span>
                      <p className="text-[11px] text-white/80 leading-relaxed italic">
                        "{selectedCustomer.aiInsights.relationshipSummary}"
                      </p>
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="space-y-3">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-white/40 block mb-1">Key Strengths</span>
                        <div className="space-y-1">
                          {selectedCustomer.aiInsights.keyStrengths.map((str, i) => (
                            <div key={i} className="text-xs text-emerald-400 font-bold flex items-center gap-1.5 font-mono">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /> {str}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-bold text-white/40 block mb-1">Attention Points</span>
                        <div className="space-y-1">
                          {selectedCustomer.aiInsights.keyWeaknesses.map((wk, i) => (
                            <div key={i} className="text-xs text-amber-500 font-bold flex items-center gap-1.5 font-mono">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" /> {wk}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Retention Growth Actions list */}
                    <div className="space-y-2.5 pt-2">
                      <span className="text-[9px] uppercase font-black tracking-wider text-white/40 block">Retention Growth Campaigns</span>
                      {selectedCustomer.aiInsights.recommendedActions.map((action, i) => {
                        const actionId = `detail_${selectedCustomer.userId}_${i}`;
                        const isApproved = approvedActions[actionId];
                        return (
                          <div key={i} className="p-3 bg-black/40 border border-white/5 rounded-xl flex justify-between items-center gap-2">
                            <span className="text-[10.5px] text-white/70 font-mono font-medium leading-tight">{action}</span>
                            <button
                              disabled={isApproved || executingActionId === actionId}
                              onClick={() => handleApproveAction(selectedCustomer.email, action, 'CAMPAIGN', actionId)}
                              className={`p-1.5 rounded-lg shrink-0 transition-all ${
                                isApproved 
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' 
                                  : 'bg-cyan/10 border border-cyan/20 text-cyan hover:bg-cyan hover:text-black cursor-pointer'
                              }`}
                            >
                              {executingActionId === actionId ? (
                                <Clock className="w-3.5 h-3.5 animate-spin" />
                              ) : isApproved ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-12 text-white/20 italic text-xs font-mono">
                    Select any transactional account to generate a custom qualitative Success Audit.
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      ) : (
        // ==========================================
        // 2. STANDARD REGISTRY LIST VIEW
        // ==========================================
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input 
                type="text" 
                placeholder="Search email or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs text-white outline-none focus:border-cyan/50 transition-all font-mono"
              />
            </div>
            <select 
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-xs text-white outline-none focus:border-cyan/50 transition-all font-mono uppercase font-bold"
            >
              <option value="">All Plans</option>
              <option value="STARTER">Starter</option>
              <option value="PRO">Pro</option>
              <option value="BUSINESS">Business</option>
              <option value="ENTERPRISE">Enterprise</option>
            </select>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-xs text-white outline-none focus:border-cyan/50 transition-all font-mono uppercase font-bold"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="EXPIRED">Expired</option>
            </select>
            <button className="bg-cyan/10 border border-cyan/20 text-cyan rounded-xl py-2 px-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2">
              <Filter className="w-4 h-4" /> Apply Filters
            </button>
          </div>

          {/* Users Table */}
          <div className="glass-card rounded-3xl border border-white/5 bg-black/40 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10">
                    <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase tracking-widest">User Details</th>
                    <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase tracking-widest">Plan & Status</th>
                    <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase tracking-widest">Revenue Impact</th>
                    <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase tracking-widest">Account Date</th>
                    <th className="px-6 py-4 text-[10px] font-black text-white/40 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <Clock className="w-8 h-8 text-cyan animate-spin" />
                          <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Synchronizing Client Registry...</span>
                        </div>
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <span className="text-[10px] font-mono text-white/20 uppercase tracking-widest">No matching records found</span>
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="hover:bg-white/3 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20 overflow-hidden relative">
                              <Users className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                 <p className="text-xs font-black text-white">{u.displayName || 'Unnamed Entity'}</p>
                                 {u.is_admin && <Shield className="w-3 h-3 text-cyan" />}
                              </div>
                              <p className="text-[10px] text-white/40 font-mono">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1.5">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                              u.subscriptionPlan === 'BUSINESS' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                              u.subscriptionPlan === 'PRO' ? 'bg-cyan/10 text-cyan border-cyan/20' :
                              'bg-white/10 text-white/60 border-white/10'
                            }`}>
                              {u.subscriptionPlan}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <div className={`w-1 h-1 rounded-full ${u.subscriptionStatus === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                              <span className="text-[9px] font-mono font-bold text-white/40 uppercase">{u.subscriptionStatus}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-black text-emerald-500 font-mono">${parseFloat(u.totalRevenue || '0').toLocaleString()}</p>
                          <p className="text-[8px] text-white/20 uppercase font-bold tracking-tighter">Gross Lifetime Yield</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs text-white/60 font-mono">{u.createdAt ? (isNaN(new Date(u.createdAt).getTime()) ? 'N/A' : new Date(u.createdAt).toLocaleDateString()) : 'N/A'}</p>
                          <p className="text-[8px] text-white/20 uppercase font-bold tracking-tighter">Onboarding Node</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all">
                              <Mail className="w-4 h-4" />
                            </button>
                            <button className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-rose-500 transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            <div className="p-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 bg-black/60">
              <p className="text-[10px] text-white/20 font-mono uppercase font-bold">
                Showing {users.length} of {users.length} entities discovered
              </p>
              <div className="flex gap-2">
                <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-white/30 cursor-not-allowed">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center px-4 bg-white/5 border border-white/10 rounded-xl text-xs font-mono font-bold text-cyan">
                  1
                </div>
                <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-white/30 cursor-not-allowed">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
