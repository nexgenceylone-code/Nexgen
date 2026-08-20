import React, { useState, useEffect } from 'react';
import { 
  GitCommit, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  ChevronRight, 
  Building2, 
  DollarSign, 
  ShieldCheck, 
  FileText, 
  Send,
  MessageSquare,
  Users,
  Award,
  Lock,
  Layers
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { CommercialOpportunity, CommercialEngineService } from '../../lib/commercialEngine';
import { AutoCommercialIntelligenceEngine } from '../../lib/autoCommercialIntelligenceEngine';
import { RealityBadge } from './RealityBadge';

interface DealPipelineTrackerProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  opportunities?: CommercialOpportunity[];
  onRefreshData?: () => void;
}

export const DealPipelineTracker: React.FC<DealPipelineTrackerProps> = ({
  tenantId,
  dataMode,
  opportunities: propOpps,
  onRefreshData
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
        console.warn("Failed to fetch pipeline stats", e);
      }
    };
    fetchStats();
    const timer = setInterval(fetchStats, 5000);
    return () => clearInterval(timer);
  }, []);

  const opps = propOpps || CommercialEngineService.getOpportunities(dataMode, tenantId);
  const leads = AutoCommercialIntelligenceEngine.getRealLeads(tenantId, dataMode);
  const commissions = CommercialEngineService.getVerifiedCommissions(dataMode, tenantId);

  const stages = [
    { id: 'LEAD_DISCOVERED', name: 'Discovered', code: '01', desc: 'Sourced & domain proven', color: 'border-slate-700 text-slate-300' },
    { id: 'QUALIFIED', name: 'Qualified', code: '02', desc: '11-factor validated', color: 'border-blue-500/40 text-blue-300' },
    { id: 'OPPORTUNITY_CREATED', name: 'Opportunity', code: '03', desc: 'Scope mapped', color: 'border-cyan-500/40 text-cyan-300' },
    { id: 'OUTREACH_DRAFT', name: 'Draft Ready', code: '04', desc: 'Awaiting human sign-off', color: 'border-amber-500/40 text-amber-300' },
    { id: 'OUTREACH_AUTHORIZED', name: 'Authorized', code: '05', desc: 'Operator signed off', color: 'border-indigo-500/40 text-indigo-300' },
    { id: 'OUTREACH_SENT', name: 'Dispatched', code: '06', desc: 'Outreach delivered', color: 'border-purple-500/40 text-purple-300' },
    { id: 'RESPONSE_RECEIVED', name: 'Responded', code: '07', desc: 'Customer engaged', color: 'border-pink-500/40 text-pink-300' },
    { id: 'MEETING', name: 'Meeting', code: '08', desc: 'Discussion held', color: 'border-yellow-500/40 text-yellow-300' },
    { id: 'PROPOSAL', name: 'Proposal', code: '09', desc: 'Scope presented', color: 'border-orange-500/40 text-orange-300' },
    { id: 'NEGOTIATION', name: 'Negotiation', code: '10', desc: 'Terms review', color: 'border-rose-500/40 text-rose-300' },
    { id: 'CONTRACTED', name: 'Contracted', code: '11', desc: 'Signed agreement', color: 'border-orange-400/50 text-orange-400 font-bold' },
    { id: 'PAYMENT_PENDING', name: 'Payment Due', code: '12', desc: 'Invoice issued', color: 'border-amber-400/50 text-amber-300' },
    { id: 'PAYMENT_VERIFIED', name: 'Cash Settled', code: '13', desc: 'Bank wire verified', color: 'border-emerald-500/40 text-emerald-300 font-bold' },
    { id: 'CLOSED_SUCCESS', name: 'Closed Won', code: '14', desc: 'Lifecycle complete', color: 'border-emerald-400 text-emerald-300 font-black' }
  ];

  // Stage distribution
  const stageCounts: Record<string, number> = {};
  stages.forEach(s => stageCounts[s.id] = 0);

  if (dbStats) {
    stageCounts['LEAD_DISCOVERED'] = dbStats.totalDiscovered;
    stageCounts['QUALIFIED'] = dbStats.totalVerified;
    stageCounts['OPPORTUNITY_CREATED'] = dbStats.totalVerified;
    stageCounts['OUTREACH_DRAFT'] = 0; // removed math.floor approximation
    stageCounts['OUTREACH_AUTHORIZED'] = dbStats.contactable;
    stageCounts['OUTREACH_SENT'] = dbStats.contacted;
    stageCounts['RESPONSE_RECEIVED'] = dbStats.positiveResponse;
    stageCounts['MEETING'] = dbStats.negotiation;
    stageCounts['PROPOSAL'] = dbStats.negotiation;
    stageCounts['NEGOTIATION'] = dbStats.negotiation;
    stageCounts['CONTRACTED'] = dbStats.settled;
    stageCounts['PAYMENT_PENDING'] = dbStats.paymentReady;
    stageCounts['PAYMENT_VERIFIED'] = dbStats.settled;
    stageCounts['CLOSED_SUCCESS'] = dbStats.settled;
  } else {
    leads.forEach(l => {
      if (l.outreachStatus === 'OUTREACH_SENT') stageCounts['OUTREACH_SENT'] = (stageCounts['OUTREACH_SENT'] || 0) + 1;
      else if (l.outreachStatus === 'OUTREACH_AUTHORIZED') stageCounts['OUTREACH_AUTHORIZED'] = (stageCounts['OUTREACH_AUTHORIZED'] || 0) + 1;
      else if (l.outreachStatus === 'DRAFT — USER REVIEW REQUIRED') stageCounts['OUTREACH_DRAFT'] = (stageCounts['OUTREACH_DRAFT'] || 0) + 1;
      else if (l.qualificationStatus === 'QUALIFIED') stageCounts['QUALIFIED'] = (stageCounts['QUALIFIED'] || 0) + 1;
      else stageCounts['LEAD_DISCOVERED'] = (stageCounts['LEAD_DISCOVERED'] || 0) + 1;

      if (l.responseStatus && l.responseStatus !== 'NO_RESPONSE') {
        stageCounts['RESPONSE_RECEIVED'] = (stageCounts['RESPONSE_RECEIVED'] || 0) + 1;
      }
    });

    opps.forEach(o => {
      if (o.deal_stage === 'CONTRACTED') stageCounts['CONTRACTED'] = (stageCounts['CONTRACTED'] || 0) + 1;
      else if (o.deal_stage === 'NEGOTIATION') stageCounts['NEGOTIATION'] = (stageCounts['NEGOTIATION'] || 0) + 1;
      else if (o.deal_stage === 'PROPOSAL') stageCounts['PROPOSAL'] = (stageCounts['PROPOSAL'] || 0) + 1;
      else if (o.deal_stage === 'MEETING') stageCounts['MEETING'] = (stageCounts['MEETING'] || 0) + 1;
      else stageCounts['OPPORTUNITY_CREATED'] = (stageCounts['OPPORTUNITY_CREATED'] || 0) + 1;
    });

    const settled = commissions.filter(c => c.status === 'COMMISSION_RECEIVED' && (c.source_evidence_hash || c.payment_reference));
    stageCounts['PAYMENT_VERIFIED'] = settled.length;
    stageCounts['CLOSED_SUCCESS'] = settled.length;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6" id="deal-pipeline-tracker">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <GitCommit className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              14-STAGE COMMERCIAL DEAL LIFECYCLE PIPELINE™
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              ZERO-UNILATERAL PROMOTION
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            End-to-end deal execution path from discovery to settlement. AI evaluation never silently advances lifecycle stages without human verification.
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-slate-950 text-indigo-300 border border-slate-800 self-start md:self-auto">
          {leads.length} LEADS • {opps.length} OPPS • {commissions.length} SETTLED
        </span>
      </div>

      {/* 14-Stage Visual Stepper Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {stages.map((stage) => {
          const count = stageCounts[stage.id] || 0;
          return (
            <div
              key={stage.id}
              className={`p-3 rounded-xl bg-slate-950/80 border ${stage.color} flex flex-col justify-between space-y-2 relative overflow-hidden`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-slate-500">{stage.code}</span>
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                  count > 0 ? 'bg-indigo-500/30 text-indigo-200' : 'bg-slate-900 text-slate-600'
                }`}>
                  {count}
                </span>
              </div>
              <div>
                <div className="text-xs font-bold truncate text-white">{stage.name}</div>
                <div className="text-[9.5px] text-slate-400 leading-tight truncate mt-0.5">{stage.desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pipeline Opportunities List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
          <span>ACTIVE PIPELINE ENTITIES & LIFECYCLE STAGES</span>
          <span className="text-[11px] font-mono text-slate-400">{opps.length + leads.length} TOTAL ENTITIES</span>
        </h4>

        {opps.length === 0 && leads.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs font-mono bg-slate-950 rounded-xl border border-slate-800">
            NO ACTIVE OPPORTUNITIES IN PIPELINE — Ingest source-verified leads in the Real Lead Acquisition portal.
          </div>
        ) : (
          <div className="space-y-2">
            {leads.map((lead) => (
              <div
                key={lead.leadId}
                className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{lead.companyName}</span>
                      <span className="text-xs font-mono text-indigo-300">({lead.companyDomain})</span>
                      <RealityBadge status={lead.dataMode === 'LIVE' ? 'LIVE_VERIFIED' : 'DEMO'} size="sm" />
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {lead.requirementSummary} • Source: {lead.sourceProvider}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right font-mono">
                    <span className="text-[10px] uppercase text-slate-500 block">Fit Score</span>
                    <span className="text-xs font-bold text-emerald-400">
                      {lead.matchScore}/100 ({lead.confidence})
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-mono text-slate-500 block">Lifecycle Stage</span>
                    <span className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold ${
                      lead.outreachStatus === 'OUTREACH_SENT'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : lead.outreachStatus === 'OUTREACH_AUTHORIZED'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {lead.outreachStatus}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
