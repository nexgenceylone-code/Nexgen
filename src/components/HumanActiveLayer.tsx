import React, { useState, useEffect } from 'react';
import { 
  ConversionEngine, 
  ConversionDeal, 
  FunnelMetrics 
} from '../lib/conversionEngine';
import { 
  Zap, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  PhoneCall, 
  FileText, 
  DollarSign, 
  Clock, 
  AlertCircle, 
  Send, 
  Check, 
  RefreshCw, 
  Lock, 
  Building2, 
  Globe2, 
  ExternalLink,
  MessageSquare,
  CreditCard,
  Layers,
  Sparkles,
  Inbox
} from 'lucide-react';
import { useLanguage } from './LanguageSwitcher';

export const HumanActiveLayer: React.FC = () => {
  const { t } = useLanguage();
  const [deals, setDeals] = useState<ConversionDeal[]>([]);
  const [metrics, setMetrics] = useState<FunnelMetrics | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<ConversionDeal | null>(null);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Form states for human actions
  const [outreachEmail, setOutreachEmail] = useState<string>('');
  const [outreachSubject, setOutreachSubject] = useState<string>('');
  const [outreachBody, setOutreachBody] = useState<string>('');
  const [responseText, setResponseText] = useState<string>('');
  const [negotiatedValue, setNegotiatedValue] = useState<number>(0);
  const [tradeTerms, setTradeTerms] = useState<string>('FOB / CIF Escrow');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [settlementInfo, setSettlementInfo] = useState<any>(null);

  const loadData = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const [dealsData, metricsData] = await Promise.all([
        ConversionEngine.getTopPriorityDeals(),
        ConversionEngine.getFunnelMetrics()
      ]);
      setDeals(dealsData);
      setMetrics(metricsData);
      if (dealsData.length > 0) {
        // Retain selection if exists, else first
        setSelectedDeal(prev => {
          if (!prev) return dealsData[0];
          const found = dealsData.find(d => d.id === prev.id);
          return found || dealsData[0];
        });
      }
    } catch (err: any) {
      console.error("[HumanActiveLayer] Load error:", err);
      setStatusMessage({ type: 'error', text: 'Failed to load real-time revenue pipeline from database.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update action form defaults when selected deal changes
  useEffect(() => {
    if (selectedDeal) {
      const sanitizedCompany = selectedDeal.company.toLowerCase().replace(/[^a-z0-9]/g, '');
      setOutreachEmail(`procurement@${sanitizedCompany || 'enterprise'}.com`);
      setOutreachSubject(`Commercial Trade Inquiry & Quotation: ${selectedDeal.product} (Ref: ${selectedDeal.id})`);
      setOutreachBody(
        `Dear Procurement Team at ${selectedDeal.company},\n\n` +
        `We are contacting you from the NEXGEN Commercial B2B Brokerage Desk regarding your verified requirement for ${selectedDeal.requirement}.\n\n` +
        `Our verified trade matrix has verified stock availability and matching export capacity ready for prompt fulfillment under secure escrow terms.\n\n` +
        `Estimated Target Value: $${selectedDeal.estimatedValue.toLocaleString()} USD\n` +
        `Quality Compliance: Export Grade Verified\n\n` +
        `Please confirm your current delivery schedule and target landed pricing so we may issue the formal commercial proforma invoice.\n\n` +
        `Sincerely,\nNEXGEN Supreme Revenue Execution Desk\nTrade Ref: ${selectedDeal.id}`
      );
      setNegotiatedValue(selectedDeal.estimatedValue || 35000);
      setPaymentAmount(selectedDeal.estimatedValue || 35000);
      setSettlementInfo(null);
    }
  }, [selectedDeal]);

  const handleAuthorizeOutreach = async () => {
    if (!selectedDeal) return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      const res = await ConversionEngine.authorizeOutreach(
        selectedDeal.id,
        outreachEmail,
        outreachSubject,
        outreachBody
      );
      if (res.success) {
        setStatusMessage({ 
          type: 'success', 
          text: `Outreach authorized successfully! Message ID: ${res.messageId || 'N/A'}. Status: ${res.sendStatus}.` 
        });
        await loadData();
        setActiveStep(3);
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to authorize outreach.' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Outreach authorization failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordResponse = async () => {
    if (!selectedDeal || !responseText) return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      const res = await ConversionEngine.recordResponse(selectedDeal.id, responseText, 'POSITIVE');
      if (res.success) {
        setStatusMessage({ type: 'success', text: `Counterparty response recorded into Cloud SQL audit log!` });
        await loadData();
        setActiveStep(4);
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to record response.' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to record response.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleMoveNegotiation = async () => {
    if (!selectedDeal) return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      const res = await ConversionEngine.moveToNegotiation(selectedDeal.id, {
        dealValue: negotiatedValue,
        tradeTerms,
        notes: `Advanced to active NEGOTIATION by operator. Target Value: $${negotiatedValue} USD.`
      });
      if (res.success) {
        setStatusMessage({ type: 'success', text: `Deal successfully moved to NEGOTIATION stage in persistent rfqs ledger!` });
        await loadData();
        setActiveStep(5);
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to advance negotiation.' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to advance negotiation.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkPaymentReady = async () => {
    if (!selectedDeal) return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      const res = await ConversionEngine.markPaymentReady(selectedDeal.id, {
        amount: paymentAmount,
        paymentMethod: 'STRIPE'
      });
      if (res.success) {
        setStatusMessage({ type: 'success', text: `Checkout intent created for $${paymentAmount.toLocaleString()} USD! Deal marked PAYMENT_READY.` });
        await loadData();
        setActiveStep(6);
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to mark payment ready.' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to mark payment ready.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckSettlement = async () => {
    if (!selectedDeal) return;
    setActionLoading(true);
    try {
      const res = await ConversionEngine.getSettlementStatus(selectedDeal.id);
      setSettlementInfo(res);
      setStatusMessage({ 
        type: 'info', 
        text: res.realizedSettlement 
          ? `Settlement confirmed! Realized funds cleared.` 
          : `Authoritative Ledger Status: ${res.paymentStatus}. Realized Settlement: $0.00 (Zero fabrication standard enforced).` 
      });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'Failed to query settlement ledger.' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-800 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              FIRST REVENUE — WORK NOW • LIVE CONVERSION FUNNEL
            </span>
            <span className="px-2.5 py-0.5 bg-slate-900 text-slate-400 border border-slate-800 rounded-full text-[11px] font-mono">
              CLOUD SQL BACKED
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Human Active Layer™</h1>
          <p className="text-slate-400 mt-1 text-sm sm:text-base">
            Authoritative operational engine prioritizing the Top 5 real opportunities most likely to produce the <strong className="text-emerald-400">First Settled Commission</strong>.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            Sync Database
          </button>
          <div className="bg-slate-950 border border-slate-800 px-5 py-2.5 rounded-2xl">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Top Priority Queue</div>
            <div className="text-base font-black text-emerald-400">5 Real Live Opportunities</div>
          </div>
        </div>
      </div>

      {/* Real-time 10-Bucket Funnel Display */}
      {metrics && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              Real-Time Conversion Funnel (Authoritative Database Counts)
            </span>
            <span className="text-[11px] text-slate-500 font-mono">Zero Synthetic Data Standard</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 text-center">
            <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">1. LIVE VERIFIED</div>
              <div className="text-sm sm:text-base font-black text-white">{metrics.TOTAL_LIVE_VERIFIED.toLocaleString()}</div>
            </div>
            <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">2. INTENT</div>
              <div className="text-sm sm:text-base font-black text-indigo-400">{metrics.COMMERCIAL_INTENT.toLocaleString()}</div>
            </div>
            <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">3. MICRO-DEAL</div>
              <div className="text-sm sm:text-base font-black text-cyan-400">{metrics.MICRO_DEALS.toLocaleString()}</div>
            </div>
            <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">4. CONTACT READY</div>
              <div className="text-sm sm:text-base font-black text-blue-400">{metrics.CONTACT_READY.toLocaleString()}</div>
            </div>
            <div className="p-2.5 bg-indigo-950/60 border border-indigo-800 rounded-xl">
              <div className="text-[10px] text-indigo-300 font-bold uppercase truncate">5. TODAY'S TOP</div>
              <div className="text-sm sm:text-base font-black text-indigo-300">{metrics.TODAY_PRIORITY}</div>
            </div>
            <div className="p-2.5 bg-amber-950/40 border border-amber-800/60 rounded-xl">
              <div className="text-[10px] text-amber-300 font-bold uppercase truncate">6. HUMAN ACTION</div>
              <div className="text-sm sm:text-base font-black text-amber-400">{metrics.HUMAN_ACTION_REQUIRED}</div>
            </div>
            <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">7. PENDING</div>
              <div className="text-sm sm:text-base font-black text-slate-300">{metrics.RESPONSE_PENDING}</div>
            </div>
            <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">8. NEGOTIATION</div>
              <div className="text-sm sm:text-base font-black text-purple-400">{metrics.NEGOTIATION}</div>
            </div>
            <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">9. PAY READY</div>
              <div className="text-sm sm:text-base font-black text-emerald-400">{metrics.PAYMENT_READY}</div>
            </div>
            <div className="p-2.5 bg-emerald-950/60 border border-emerald-800 rounded-xl">
              <div className="text-[10px] text-emerald-400 font-bold uppercase truncate">10. SETTLED</div>
              <div className="text-sm sm:text-base font-black text-emerald-400">${metrics.REALIZED_REVENUE.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}

      {statusMessage && (
        <div className={`p-4 rounded-2xl border text-sm font-bold flex items-center justify-between ${
          statusMessage.type === 'success' ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300' :
          statusMessage.type === 'error' ? 'bg-red-950/60 border-red-800 text-red-300' :
          'bg-indigo-950/60 border-indigo-800 text-indigo-300'
        }`}>
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="text-xs uppercase font-mono px-2 py-1 bg-black/40 rounded">Dismiss</button>
        </div>
      )}

      {/* Top 5 To Work Now Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Top 5 Real Deals List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              Top 5 To Work Now
            </h2>
            <span className="text-xs text-slate-500 font-mono">Ranked by Conversion Score</span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-28 bg-slate-950 border border-slate-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : deals.length === 0 ? (
            <div className="p-8 text-center bg-slate-950 border border-slate-800 rounded-2xl">
              <Inbox className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-400">No verified opportunities available in queue.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {deals.map((deal, idx) => {
                const isSelected = selectedDeal?.id === deal.id;
                return (
                  <button
                    key={deal.id}
                    onClick={() => {
                      setSelectedDeal(deal);
                      setActiveStep(1);
                      setStatusMessage(null);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      isSelected 
                        ? 'bg-indigo-950/60 border-indigo-500 shadow-xl shadow-indigo-950/50 ring-1 ring-indigo-500/50' 
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-black text-slate-400 bg-slate-900 px-2 py-0.5 rounded">#{idx + 1}</span>
                        <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded-full border border-indigo-900/50">
                          {deal.id}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-900/50">
                        Score: {deal.revenueConversionScore}/100
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white mb-1 truncate flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {deal.company}
                    </div>
                    <div className="text-xs text-slate-400 line-clamp-1 mb-2">
                      {deal.requirement}
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                      <span className="text-slate-400">{deal.country} • {deal.verifiedContactMethod}</span>
                      <span className="text-emerald-400 font-bold">
                        {deal.estimatedCommission > 0 ? `Est. Comm: $${deal.estimatedCommission.toLocaleString()}` : 'Micro-Deal Qualified'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Interactive Deal Action Workspace */}
        {selectedDeal ? (
          <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            {/* Opportunity Banner */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-5 gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950 px-3 py-1 rounded-full border border-indigo-900">
                    {selectedDeal.id}
                  </span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-900 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {selectedDeal.evidenceStatus}
                  </span>
                  <span className="text-xs font-bold text-cyan-400 bg-cyan-950 px-3 py-1 rounded-full border border-cyan-900">
                    STAGE: {selectedDeal.currentLifecycleStage}
                  </span>
                  <span className="text-xs font-bold text-purple-400 bg-purple-950 px-3 py-1 rounded-full border border-purple-900">
                    OUTREACH: {selectedDeal.communicationState.sendStatus}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white">{selectedDeal.company}</h2>
                <p className="text-sm text-slate-400 flex items-center gap-2 mt-0.5">
                  <Globe2 className="w-4 h-4 text-slate-500" />
                  {selectedDeal.country} • Source: <strong className="text-slate-300">{selectedDeal.evidenceSourceReference}</strong> • Freshness: <span className="text-emerald-400">{selectedDeal.freshness}</span>
                </p>
              </div>
              <div className="text-right sm:border-l sm:border-slate-800 sm:pl-6">
                <div className="text-xs text-slate-500 font-bold uppercase">Estimated Commission</div>
                <div className="text-2xl font-black text-emerald-400">
                  {selectedDeal.estimatedCommission > 0 ? `$${selectedDeal.estimatedCommission.toLocaleString()} USD` : '5% Trade Fee'}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">Est. Value: ${selectedDeal.estimatedValue.toLocaleString()}</div>
              </div>
            </div>

            {/* AI Next Best Action Box */}
            <div className="p-5 bg-indigo-950/40 border border-indigo-800/60 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
                <Zap className="w-4 h-4 text-indigo-400" />
                <span>Exact Next Human Action (Revenue Optimization Directive)</span>
              </div>
              <p className="text-base font-bold text-white">{selectedDeal.exactNextHumanAction}</p>
              <p className="text-xs text-slate-400">Commercial Justification: {selectedDeal.actionReason}</p>
            </div>

            {/* 6-Step Human Action Workflow Navigator */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                <span>Human Operator Execution Steps</span>
                <span className="text-indigo-400 font-mono">Active Step: {activeStep}/6</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {[
                  { num: 1, label: '1. Review Evidence' },
                  { num: 2, label: '2. Authorize Outreach' },
                  { num: 3, label: '3. Record Response' },
                  { num: 4, label: '4. Negotiation' },
                  { num: 5, label: '5. Payment Ready' },
                  { num: 6, label: '6. Settlement Status' }
                ].map(step => (
                  <button
                    key={step.num}
                    onClick={() => setActiveStep(step.num)}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all ${
                      activeStep === step.num 
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-950' 
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {step.label}
                  </button>
                ))}
              </div>

              {/* Step 1: Review Evidence */}
              {activeStep === 1 && (
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    Verified Commercial Evidence & Scoring Breakdown
                  </h3>
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                    <div className="text-xs text-slate-400 uppercase font-bold">Requirement Specification</div>
                    <div className="text-sm font-bold text-white">{selectedDeal.requirement}</div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block mb-1 font-bold uppercase">Commercial Intent</span>
                      <span className="text-indigo-400 font-bold text-sm">{selectedDeal.scoreBreakdown.commercialIntent}/25</span>
                    </div>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block mb-1 font-bold uppercase">Specificity</span>
                      <span className="text-indigo-400 font-bold text-sm">{selectedDeal.scoreBreakdown.requirementSpecificity}/20</span>
                    </div>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block mb-1 font-bold uppercase">Freshness</span>
                      <span className="text-emerald-400 font-bold text-sm">{selectedDeal.scoreBreakdown.freshness}/15</span>
                    </div>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block mb-1 font-bold uppercase">Total Score</span>
                      <span className="text-emerald-400 font-bold text-sm">{selectedDeal.revenueConversionScore}/100</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveStep(2)}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    Proceed to Authorize Outreach <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Step 2: Authorize Outreach */}
              {activeStep === 2 && (
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Send className="w-5 h-5 text-indigo-400" />
                      Authorize Commercial Outreach
                    </h3>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                      selectedDeal.communicationState.sendStatus === 'SENT' ? 'bg-emerald-950 border-emerald-800 text-emerald-400' :
                      selectedDeal.communicationState.sendStatus === 'AUTHORIZED' ? 'bg-indigo-950 border-indigo-800 text-indigo-400' :
                      'bg-slate-950 border-slate-800 text-slate-400'
                    }`}>
                      Current: {selectedDeal.communicationState.sendStatus}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Recipient Procurement Email</label>
                      <input
                        type="email"
                        value={outreachEmail}
                        onChange={(e) => setOutreachEmail(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Subject Line</label>
                      <input
                        type="text"
                        value={outreachSubject}
                        onChange={(e) => setOutreachSubject(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Commercial Draft Body</label>
                      <textarea
                        rows={6}
                        value={outreachBody}
                        onChange={(e) => setOutreachBody(e.target.value)}
                        className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleAuthorizeOutreach}
                      disabled={actionLoading}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      {actionLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Authorize & Dispatch Official B2B Outreach
                    </button>
                    <button
                      onClick={() => setActiveStep(3)}
                      className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Record Response */}
              {activeStep === 3 && (
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <PhoneCall className="w-5 h-5 text-amber-400" />
                    Record Inbound Counterparty Response
                  </h3>
                  <p className="text-xs text-slate-300">
                    Log authoritative inbound email/portal replies or confirmed price acceptance from {selectedDeal.company}.
                  </p>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Inbound Communication Notes</label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Buyer confirmed requirement for 500 units, requested CIF quotation with 30-day payment term."
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleRecordResponse}
                      disabled={actionLoading || !responseText}
                      className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                    >
                      {actionLoading ? 'Recording...' : '✓ Record Positive Response into Cloud SQL'}
                    </button>
                    <button
                      onClick={() => setActiveStep(4)}
                      className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Move to Negotiation */}
              {activeStep === 4 && (
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-400" />
                    Active Trade Negotiation & Agreement
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Final Agreed Deal Value (USD)</label>
                      <input
                        type="number"
                        value={negotiatedValue}
                        onChange={(e) => setNegotiatedValue(parseFloat(e.target.value) || 0)}
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Trade Incoterms</label>
                      <select
                        value={tradeTerms}
                        onChange={(e) => setTradeTerms(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:border-indigo-500 outline-none"
                      >
                        <option value="FOB / CIF Escrow">FOB / CIF Escrow</option>
                        <option value="EXW Factory Gate">EXW Factory Gate</option>
                        <option value="DDP Door Delivery">DDP Door Delivery</option>
                      </select>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold uppercase">Calculated Commission (5%)</span>
                    <span className="text-emerald-400 font-black text-sm">${Math.round(negotiatedValue * 0.05).toLocaleString()} USD</span>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleMoveNegotiation}
                      disabled={actionLoading}
                      className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                    >
                      {actionLoading ? 'Updating...' : 'Advance Deal to NEGOTIATION'}
                    </button>
                    <button
                      onClick={() => setActiveStep(5)}
                      className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 5: Mark Payment Ready */}
              {activeStep === 5 && (
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-cyan-400" />
                    Mark Payment Ready & Issue Checkout Intent
                  </h3>
                  <p className="text-xs text-slate-300">
                    Prepare Stripe/PayPal escrow settlement intent for buyer verification.
                  </p>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">Escrow Lock Amount (USD)</label>
                    <input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleMarkPaymentReady}
                      disabled={actionLoading}
                      className="flex-1 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                    >
                      {actionLoading ? 'Creating Checkout...' : 'Generate Checkout & Mark PAYMENT_READY'}
                    </button>
                    <button
                      onClick={() => setActiveStep(6)}
                      className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 6: View Settlement Status */}
              {activeStep === 6 && (
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-400" />
                    Authoritative Settlement Verification (Zero Fabrication)
                  </h3>
                  <p className="text-xs text-slate-300">
                    Real-time verification against Cloud SQL payments and commissions ledger.
                  </p>

                  <button
                    onClick={handleCheckSettlement}
                    disabled={actionLoading}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw className={`w-4 h-4 ${actionLoading ? 'animate-spin' : ''}`} />
                    Query Merchant Settlement Ledger
                  </button>

                  {settlementInfo && (
                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Deal Reference:</span>
                        <span className="text-white font-bold">{settlementInfo.dealId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Payment Status:</span>
                        <span className="text-indigo-400 font-bold">{settlementInfo.paymentStatus}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Provider Status:</span>
                        <span className="text-indigo-400">{settlementInfo.providerStatus}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Commission Recorded:</span>
                        <span className={settlementInfo.commissionRecorded ? "text-emerald-400 font-bold" : "text-amber-400"}>
                          {settlementInfo.commissionRecorded ? "YES (SETTLED)" : "NO (ESTIMATED)"}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-slate-800 font-bold">
                        <span className="text-slate-400">Realized Revenue:</span>
                        <span className="text-emerald-400">
                          {settlementInfo.realizedSettlement ? `$${settlementInfo.commissionAmount.toFixed(2)} USD` : '$0.00 USD'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-3xl p-12 text-center flex flex-col items-center justify-center">
            <Inbox className="w-12 h-12 text-slate-600 mb-3" />
            <h3 className="text-lg font-bold text-white">Select a Top Opportunity</h3>
            <p className="text-sm text-slate-400 max-w-sm mt-1">Choose from the top 5 ranked opportunities on the left to review evidence and authorize commercial action.</p>
          </div>
        )}
      </div>
    </div>
  );
};
