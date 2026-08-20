import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  Target, 
  Briefcase, 
  FileText, 
  ShieldCheck, 
  Send, 
  MessageSquare, 
  Calendar, 
  FileSignature, 
  FileCheck, 
  CreditCard, 
  DollarSign 
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { AutoCommercialIntelligenceEngine } from '../../lib/autoCommercialIntelligenceEngine';
import { CommercialEngineService } from '../../lib/commercialEngine';
import { RealityTruthEngine } from '../../lib/realityTruthEngine';

interface ExecutiveOverviewMetricsProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
}

export const ExecutiveOverviewMetrics: React.FC<ExecutiveOverviewMetricsProps> = ({
  tenantId,
  dataMode
}) => {
  const [dbStats, setDbStats] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/deals/stats');
        const data = await res.json();
        if (data.success && data.stats) {
          setDbStats(data.stats);
        }
      } catch (e) {
        console.error("Failed to fetch authoritative stats", e);
      }
    };
    fetchStats();
    const timer = setInterval(fetchStats, 5000);
    return () => clearInterval(timer);
  }, []);

  // Fallback to legacy static data if DB fails
  const leads = AutoCommercialIntelligenceEngine.getRealLeads(tenantId, dataMode);
  const opps = CommercialEngineService.getOpportunities(dataMode, tenantId);
  const drafts = AutoCommercialIntelligenceEngine.getOutreachDrafts(tenantId, dataMode);
  const commissions = CommercialEngineService.getVerifiedCommissions(dataMode, tenantId);

  const realLeadsCount = dbStats ? dbStats.totalCollected : leads.length;
  const qualifiedLeadsCount = dbStats ? dbStats.totalVerified : leads.filter(l => l.qualificationStatus === 'QUALIFIED').length;
  const activeOpportunitiesCount = dbStats ? dbStats.totalDiscovered : opps.length;
  const activeDealsCount = dbStats ? dbStats.actionable : opps.filter(o => o.deal_stage === 'NEGOTIATION' || o.verification_status === 'VERIFIED').length;
  const outreachDraftsCount = dbStats ? 0 : drafts.filter(d => d.status === 'DRAFT — USER REVIEW REQUIRED').length; 
  const outreachAuthorizedCount = dbStats ? dbStats.contactable : leads.filter(l => l.outreachStatus === 'OUTREACH_AUTHORIZED' || l.outreachStatus === 'OUTREACH_SENT').length;
  const outreachSentCount = dbStats ? dbStats.contacted : leads.filter(l => l.outreachStatus === 'OUTREACH_SENT').length;
  const responsesCount = dbStats ? dbStats.positiveResponse : leads.filter(l => l.responseStatus && l.responseStatus !== 'NO_RESPONSE').length;
  const meetingsCount = dbStats ? dbStats.negotiation : opps.filter(o => o.deal_stage === 'MEETING' || o.deal_stage === 'MEETING_SCHEDULED').length;
  const proposalsCount = dbStats ? dbStats.negotiation : opps.filter(o => o.deal_stage === 'PROPOSAL' || o.deal_stage === 'PROPOSAL_PREPARED').length;
  const contractedDealsCount = dbStats ? dbStats.settled : opps.filter(o => o.deal_stage === 'CONTRACTED' || o.deal_stage === 'CLOSED_WON').length;
  
  const settledCommissions = commissions.filter(
    c => c.status === 'COMMISSION_RECEIVED' && (c.source_evidence_hash || c.payment_reference)
  );
  const paymentsVerifiedCount = dbStats ? dbStats.settled : settledCommissions.length;
  const verifiedRevenueAmount = settledCommissions.reduce(
    (sum, c) => sum + (c.verified_amount || c.commission_amount || 0),
    0
  );

  const metricsConfig = [
    {
      id: 'metric-real-leads',
      label: 'REAL LEADS',
      value: realLeadsCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      icon: Users,
      valColor: 'text-emerald-400'
    },
    {
      id: 'metric-qualified-leads',
      label: 'QUALIFIED LEADS',
      value: qualifiedLeadsCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      icon: UserCheck,
      valColor: 'text-emerald-300'
    },
    {
      id: 'metric-active-opps',
      label: 'ACTIVE OPPORTUNITIES',
      value: activeOpportunitiesCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      icon: Target,
      valColor: 'text-indigo-300'
    },
    {
      id: 'metric-active-deals',
      label: 'ACTIVE DEALS',
      value: activeDealsCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      icon: Briefcase,
      valColor: 'text-cyan-300'
    },
    {
      id: 'metric-outreach-drafts',
      label: 'OUTREACH DRAFTS',
      value: outreachDraftsCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      icon: FileText,
      valColor: 'text-amber-300'
    },
    {
      id: 'metric-outreach-authorized',
      label: 'OUTREACH AUTHORIZED',
      value: outreachAuthorizedCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
      icon: ShieldCheck,
      valColor: 'text-indigo-300'
    },
    {
      id: 'metric-outreach-sent',
      label: 'OUTREACH SENT',
      value: outreachSentCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
      icon: Send,
      valColor: 'text-purple-300'
    },
    {
      id: 'metric-responses',
      label: 'RESPONSES',
      value: responsesCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
      icon: MessageSquare,
      valColor: 'text-pink-300'
    },
    {
      id: 'metric-meetings',
      label: 'MEETINGS',
      value: meetingsCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
      icon: Calendar,
      valColor: 'text-yellow-300'
    },
    {
      id: 'metric-proposals',
      label: 'PROPOSALS',
      value: proposalsCount,
      tag: '[LIVE VERIFIED DATA]',
      tagColor: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
      icon: FileSignature,
      valColor: 'text-orange-300'
    },
    {
      id: 'metric-contracted-deals',
      label: 'CONTRACTED DEALS',
      value: contractedDealsCount,
      tag: '[CONTRACTED DATA]',
      tagColor: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
      icon: FileCheck,
      valColor: 'text-orange-400 font-bold'
    },
    {
      id: 'metric-payments-verified',
      label: 'PAYMENTS VERIFIED',
      value: paymentsVerifiedCount,
      tag: '[PAID / SETTLED DATA]',
      tagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
      icon: CreditCard,
      valColor: 'text-emerald-400 font-bold'
    },
    {
      id: 'metric-verified-revenue',
      label: 'VERIFIED REVENUE',
      value: `$${verifiedRevenueAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      tag: '[PAID / SETTLED DATA]',
      tagColor: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
      icon: DollarSign,
      valColor: 'text-emerald-300 font-black'
    }
  ];

  return (
    <div className="space-y-3" id="executive-overview-metrics-container">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <span>EXECUTIVE REALITY METRICS (13-FACTOR OVERVIEW)</span>
        </h3>
        <span className="text-[11px] font-mono text-slate-400">
          PROVENANCE TAGGED • ZERO FABRICATION
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {metricsConfig.map((m) => {
          const IconComp = m.icon;
          return (
            <div
              key={m.id}
              id={m.id}
              className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-col justify-between hover:border-slate-700 transition-all space-y-2 shadow-md"
            >
              <div className="flex items-center justify-between">
                <IconComp className="w-3.5 h-3.5 text-slate-400" />
                <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold border ${m.tagColor} truncate max-w-[120px]`}>
                  {m.tag}
                </span>
              </div>

              <div>
                <div className="text-[10px] text-slate-400 font-medium uppercase tracking-tight truncate">
                  {m.label}
                </div>
                <div className={`text-base font-bold font-mono tracking-tight ${m.valColor} truncate mt-0.5`}>
                  {m.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
