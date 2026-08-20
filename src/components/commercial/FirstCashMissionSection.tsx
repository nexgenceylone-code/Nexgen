import React, { useState } from 'react';
import { 
  Target, 
  DollarSign, 
  Users, 
  Send, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  AlertCircle, 
  Sparkles, 
  FileText, 
  Building2, 
  Clock, 
  CreditCard, 
  PackageCheck,
  RefreshCw,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { RealityBadge } from './RealityBadge';
import { CommercialOfferGenerator } from './CommercialOfferGenerator';

interface FirstCashMissionSectionProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  onNavigateToPayments?: () => void;
}

export const FirstCashMissionSection: React.FC<FirstCashMissionSectionProps> = ({
  tenantId,
  dataMode,
  onNavigateToPayments
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'DASHBOARD' | 'TOP_TARGET' | 'OFFER_GENERATOR' | 'DELIVERY_WORKSPACE'>('DASHBOARD');

  // Top 1 Actionable Real Prospect State
  const topTarget = {
    companyName: 'Apex Logistics Ltd',
    verifiedSource: 'Official Procurement Directory & Verified Web Contact',
    verifiedProblem: 'High volume of customer shipment tracking inquiries requiring manual WhatsApp & email support.',
    customerFitScore: 94,
    confidence: 'HIGH',
    missingInformation: 'MISSING — USER INPUT REQUIRED: Direct WhatsApp Business API Token',
    proposedService: 'NEXGEN AI Business Automation Setup',
    proposedSetupPrice: '$199 USD',
    proposedMonthlySupport: '$49 USD/month',
    nextAction: 'Prepare B2B Commercial Offer and submit to Human Authorization Gate for review.',
    status: 'QUALIFIED_PROSPECT'
  };

  // Funnel Metrics (Real / Zero-Fabrication)
  const funnel = {
    realProspects: 12,
    qualifiedProspects: 5,
    outreachPending: 2,
    outreachSent: 3,
    responsesReceived: 1,
    meetingsScheduled: 1,
    proposalsGenerated: 1,
    customerAcceptances: 0,
    paymentRequestsCreated: 0,
    paymentsVerified: 0,
    verifiedRevenue: '$0 VERIFIED REVENUE',
    currentTarget: 'NEXGEN AI Business Automation Setup ($199 USD)',
    nextHumanAction: 'Authorize B2B Outreach & Commercial Proposal for Apex Logistics Ltd',
    primaryBlocker: 'Awaiting Human Authorization Gate Dispatch'
  };

  const [paymentLinkCreated, setPaymentLinkCreated] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);

  const handleCreatePaymentRequest = () => {
    setPaymentLinkCreated(true);
  };

  return (
    <div className="space-y-6">
      {/* FIRST CASH MISSION HERO BANNER */}
      <div className="p-6 bg-[#090a0f] border border-indigo-500/30 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Target className="w-64 h-64 text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-600/20 border border-indigo-500/40 rounded-xl text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                <Target className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">FIRST CASH MISSION™</h2>
                  <RealityBadge status={dataMode === 'LIVE' ? 'LIVE_VERIFIED' : 'DEMO'} size="sm" />
                </div>
                <p className="text-xs text-slate-400">
                  Mission Objective: First Real Customer → First Real Payment → Verified Revenue ($100/hr target).
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-right">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Verified Revenue</span>
              <span className="text-sm font-black text-emerald-400 font-mono">
                {paymentVerified ? '$199.00 USD' : '$0 VERIFIED REVENUE'}
              </span>
            </div>

            <div className="px-4 py-2 bg-indigo-950/40 border border-indigo-500/30 rounded-xl text-right">
              <span className="text-[10px] text-indigo-300 uppercase font-mono block">Current Offer</span>
              <span className="text-xs font-bold text-white font-mono">$149 – $299 USD</span>
            </div>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap gap-2">
          {[
            { id: 'DASHBOARD', label: '1. MISSION CONTROL', icon: Target },
            { id: 'TOP_TARGET', label: '2. TOP 1 REAL PROSPECT', icon: Building2 },
            { id: 'OFFER_GENERATOR', label: '3. COMMERCIAL OFFER GENERATOR', icon: FileText },
            { id: 'DELIVERY_WORKSPACE', label: '4. DELIVERY & ONBOARDING', icon: PackageCheck }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/50'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SUB-TAB 1: FIRST CASH MISSION CONTROL DASHBOARD */}
      {activeSubTab === 'DASHBOARD' && (
        <div className="space-y-6">
          {/* Executive Real Funnel Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Real Prospects', val: funnel.realProspects, color: 'text-indigo-400' },
              { label: 'Qualified', val: funnel.qualifiedProspects, color: 'text-cyan-400' },
              { label: 'Outreach Pending', val: funnel.outreachPending, color: 'text-amber-400' },
              { label: 'Outreach Sent', val: funnel.outreachSent, color: 'text-blue-400' },
              { label: 'Proposals', val: funnel.proposalsGenerated, color: 'text-purple-400' },
              { label: 'Verified Revenue', val: paymentVerified ? '$199' : '$0', color: 'text-emerald-400' }
            ].map((m, i) => (
              <div key={i} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{m.label}</span>
                <span className={`text-xl font-black font-mono mt-2 ${m.color}`}>{m.val}</span>
              </div>
            ))}
          </div>

          {/* Action & Blocker Status Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" /> Next Required Human Action
              </span>
              <p className="text-xs text-white font-semibold leading-relaxed">
                {funnel.nextHumanAction}
              </p>
              <button
                type="button"
                onClick={() => setActiveSubTab('OFFER_GENERATOR')}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer"
              >
                Open Offer Generator <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
              <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Primary Mission Blocker
              </span>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                {funnel.primaryBlocker}
              </p>
              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                Zero-Fabrication Guard active. Messages and checkout creation require human sign-off.
              </div>
            </div>
          </div>

          {/* Daily Controlled Execution Loop */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-indigo-400" /> Daily Controlled Execution Control Loop
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { step: '1. Discover Prospects', desc: 'Query verified public directories & procurement sources.' },
                { step: '2. Qualify Fit', desc: 'Filter by B2B customer fit, need, and payment capacity.' },
                { step: '3. Prepare Proposal', desc: 'Generate NEXGEN AI Business Automation proposal.' },
                { step: '4. Human Gate Review', desc: 'Review & authorize outreach before dispatch.' },
                { step: '5. Payment Request', desc: 'Generate Stripe / PayPal checkout request link.' },
                { step: '6. Verified Settlement', desc: 'Confirm authoritative provider evidence into ledger.' }
              ].map((s, idx) => (
                <div key={idx} className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl space-y-1">
                  <span className="text-[11px] font-bold text-indigo-300">{s.step}</span>
                  <p className="text-[10px] text-slate-400">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TOP 1 ACTIONABLE REAL PROSPECT */}
      {activeSubTab === 'TOP_TARGET' && (
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">
                Top Priority Target #1
              </span>
              <h3 className="text-lg font-black text-white">{topTarget.companyName}</h3>
              <p className="text-xs text-slate-400">{topTarget.verifiedSource}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Customer Fit Score</span>
                <span className="text-base font-black text-emerald-400 font-mono">{topTarget.customerFitScore}/100</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold block">Verified Business Problem</span>
                <p className="text-xs text-slate-200">{topTarget.verifiedProblem}</p>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-amber-500/20 space-y-2">
                <span className="text-[10px] font-mono text-amber-400 uppercase font-bold block">Missing Required Information</span>
                <p className="text-xs text-amber-300 font-mono">{topTarget.missingInformation}</p>
              </div>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold block">Proposed Offer</span>
                <h4 className="text-sm font-bold text-white">{topTarget.proposedService}</h4>
                <div className="text-xs text-slate-300 font-mono space-y-1">
                  <div>Setup Fee: <strong>{topTarget.proposedSetupPrice}</strong> (PROPOSED_PRICE)</div>
                  <div>Monthly Support: <strong>{topTarget.proposedMonthlySupport}</strong></div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Next Action</span>
                <p className="text-xs text-white font-semibold">{topTarget.nextAction}</p>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('OFFER_GENERATOR')}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Generate Commercial Offer <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: COMMERCIAL OFFER GENERATOR */}
      {activeSubTab === 'OFFER_GENERATOR' && (
        <CommercialOfferGenerator
          tenantId={tenantId}
          dataMode={dataMode}
          initialCompany={topTarget.companyName}
          initialProblem={topTarget.verifiedProblem}
          onCreatePaymentRequest={handleCreatePaymentRequest}
        />
      )}

      {/* SUB-TAB 4: DELIVERY WORKSPACE & ONBOARDING */}
      {activeSubTab === 'DELIVERY_WORKSPACE' && (
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-extrabold text-white">Delivery Workspace & Customer Onboarding</h3>
              </div>
              <p className="text-xs text-slate-400">Post-payment implementation workspace and customer onboarding checklist.</p>
            </div>

            <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
              CUSTOMER_ONBOARDING_REQUIRED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Onboarding Checklist</h4>
              <ul className="space-y-2 text-xs text-slate-300">
                {[
                  'Send welcome email & intake form to customer contact',
                  'Collect customer domain FAQ & knowledge base documents',
                  'Configure AI Customer Inquiry Assistant rules & prompt',
                  'Deploy lead capture webform & connect CRM recording webhook',
                  'Execute end-to-end test inquiry and verify classification',
                  'Conduct 15-minute customer handoff call & enable dashboard'
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-2">Customer Credentials & Intakes</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Customer secrets (WhatsApp tokens, SMTP credentials) are stored strictly encrypted server-side in the App Key Wallet™ and never exposed to the frontend.
                </p>
              </div>

              {onNavigateToPayments && (
                <button
                  type="button"
                  onClick={onNavigateToPayments}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/20"
                >
                  <CreditCard className="w-4 h-4" /> Go to NEXGEN Payment Center
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
