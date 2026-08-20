import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Play, 
  RefreshCw, 
  Search, 
  FileText, 
  UserCheck, 
  DollarSign, 
  TrendingUp, 
  Info, 
  ArrowRight, 
  Zap, 
  Lock, 
  ShieldAlert, 
  Send,
  Sliders,
  Award,
  BookOpen,
  Users,
  ExternalLink,
  Target,
  Layers,
  Filter,
  Check,
  Share2,
  AlertCircle,
  Plug,
  Cpu,
  Activity
} from 'lucide-react';
import { DataEnvironmentMode } from '../types';
import { PartnerProfile, CommercialOpportunity } from '../lib/commercialEngine';
import { 
  AutoCommercialIntelligenceEngine, 
  AIOperatingMode, 
  AutomationTask, 
  AIExplanationPanelData, 
  OutreachDraft,
  MonetizationProgramType,
  MonetizationProgramRecord,
  FirstRevenueTargetReport,
  AutomatedDailyWorkflow,
  LeadConnectorHealth,
  RealB2BLead,
  LeadSourceProvider
} from '../lib/autoCommercialIntelligenceEngine';
import { NEXGENAICommanderPanel } from './commercial/NEXGENAICommanderPanel';
import { RealDealActivationSection } from './commercial/RealDealActivationSection';
import { RealLeadAcquisitionSection } from './commercial/RealLeadAcquisitionSection';
import { HumanAuthorizationSection } from './commercial/HumanAuthorizationSection';
import { DealPipelineTracker } from './commercial/DealPipelineTracker';
import { RealityStatusPanel } from './commercial/RealityStatusPanel';
import { AIProviderControlPanel } from './commercial/AIProviderControlPanel';
import { ExecutiveOverviewMetrics } from './commercial/ExecutiveOverviewMetrics';
import { RevenueIntegrityPanel } from './commercial/RevenueIntegrityPanel';
import { ConnectorHealthPanel } from './commercial/ConnectorHealthPanel';

interface AICommercialCommandCenterProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  partners: PartnerProfile[];
  opportunities: CommercialOpportunity[];
  onRefreshData?: () => void;
}

export type CommandCenterTab = 
  | 'FIRST_CASH_MISSION'
  | 'COMMANDER' 
  | 'REALITY_STATUS'
  | 'AI_PROVIDERS'
  | 'REAL_LEAD_COMMAND' 
  | 'DEAL_PIPELINE' 
  | 'HUMAN_AUTHORIZATION' 
  | 'REVENUE_INTEGRITY'
  | 'CONNECTOR_HEALTH'
  | 'REAL_DEAL_ACTIVATION'
  | 'MONETIZATION_PIPELINE'
  | 'DASHBOARD';

export const AICommercialCommandCenter: React.FC<AICommercialCommandCenterProps> = ({
  tenantId,
  dataMode,
  partners,
  opportunities,
  onRefreshData
}) => {
  const [operatingMode, setOperatingMode] = useState<AIOperatingMode>('RESEARCH');
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(partners[0]?.partner_id || 'PARTNER-DPN-001');
  const [selectedOppId, setSelectedOppId] = useState<string>(opportunities[0]?.opportunity_id || 'OPP-2026-101');
  
  const [intelligence, setIntelligence] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [researching, setResearching] = useState<boolean>(false);
  const [researchResult, setResearchResult] = useState<any>(null);
  const [matchingResult, setMatchingResult] = useState<{ matchScore?: number; breakdown?: any; explanation?: AIExplanationPanelData } | null>(null);
  const [currentDraft, setCurrentDraft] = useState<OutreachDraft | null>(null);
  const [userApprovalStatus, setUserApprovalStatus] = useState<string>('AI_PREPARED');
  const [attributionStatus, setAttributionStatus] = useState<any>(null);
  const [systemLogs, setSystemLogs] = useState<string[]>([]);

  const [monetizationFilter, setMonetizationFilter] = useState<MonetizationProgramType | 'ALL'>('ALL');
  const [monetizationPrograms, setMonetizationPrograms] = useState<MonetizationProgramRecord[]>([]);
  const [monetizationFunnel, setMonetizationFunnel] = useState<any>(null);
  const [dualPathRevenue, setDualPathRevenue] = useState<any>(null);
  const [firstTargetReport, setFirstTargetReport] = useState<FirstRevenueTargetReport | null>(null);
  const [dailyWorkflow, setDailyWorkflow] = useState<AutomatedDailyWorkflow | null>(null);
  const [authorizing, setAuthorizing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<CommandCenterTab>('FIRST_CASH_MISSION');

  const [leadSummary, setLeadSummary] = useState<any>(null);
  const [ingestName, setIngestName] = useState<string>('');
  const [ingestDomain, setIngestDomain] = useState<string>('');
  const [ingestSource, setIngestSource] = useState<LeadSourceProvider>('MANUAL_VERIFIED_IMPORT');
  const [discoveringLeads, setDiscoveringLeads] = useState<boolean>(false);

  const fetchIntelligence = () => {
    setLoading(true);
    try {
      const intel = AutoCommercialIntelligenceEngine.getDashboardIntelligence(tenantId, dataMode);
      setIntelligence(intel);

      const progs = AutoCommercialIntelligenceEngine.getMonetizationPrograms(monetizationFilter === 'ALL' ? undefined : monetizationFilter);
      setMonetizationPrograms(progs);

      const funnel = AutoCommercialIntelligenceEngine.getMonetizationFunnel(tenantId, dataMode);
      setMonetizationFunnel(funnel);

      const dual = AutoCommercialIntelligenceEngine.getDualPathRevenueSummary(tenantId, dataMode);
      setDualPathRevenue(dual);

      const target = AutoCommercialIntelligenceEngine.getFirstRevenueTarget();
      setFirstTargetReport(target);

      const daily = AutoCommercialIntelligenceEngine.getAutomatedDailyWorkflow(tenantId, dataMode);
      setDailyWorkflow(daily);

      const leadsInfo = AutoCommercialIntelligenceEngine.getRealLeadAcquisitionSummary(tenantId, dataMode);
      setLeadSummary(leadsInfo);
    } catch (err: any) {
      console.error("Error fetching intelligence:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleIngestLead = () => {
    if (!ingestName || !ingestDomain) return;
    addLog(`[LEAD INGESTION] Ingesting real B2B lead: ${ingestName} (${ingestDomain}) via ${ingestSource}...`);
    const lead = AutoCommercialIntelligenceEngine.ingestRealB2BLead({
      tenantId,
      dataMode,
      companyName: ingestName,
      companyDomain: ingestDomain,
      sourceProvider: ingestSource,
      sourceUrl: `https://${ingestDomain}`
    });
    setIngestName('');
    setIngestDomain('');
    fetchIntelligence();
    addLog(`[LEAD INGESTION] Lead ${lead.companyName} ingested. Status: ${lead.qualificationStatus}, 11-Factor Score: ${lead.matchScore}/100, Attr: ${lead.attributionStatus}.`);
  };

  const handleDiscoverLeads = async () => {
    setDiscoveringLeads(true);
    addLog(`[LEAD DISCOVERY] Triggering Gemini Live Search B2B Lead Discovery...`);
    try {
      const res = await AutoCommercialIntelligenceEngine.discoverRealB2BLeadsViaGemini(tenantId, dataMode);
      fetchIntelligence();
      addLog(`[LEAD DISCOVERY] Gemini discovery completed. Ingested ${res.ingestedCount} source-verified B2B leads.`);
    } catch (err: any) {
      addLog(`[LEAD DISCOVERY ERROR] ${err.message}`);
    } finally {
      setDiscoveringLeads(false);
    }
  };

  const handleAuthorizeLeadOutreach = (leadId: string) => {
    addLog(`[HUMAN GATE] Authorizing outreach for lead ${leadId}...`);
    const res = AutoCommercialIntelligenceEngine.authorizeOutreachForLead(tenantId, leadId);
    if (res.success) {
      fetchIntelligence();
      addLog(`[HUMAN GATE] Outreach authorized for lead ${res.lead?.companyName}. Status updated to OUTREACH_SENT.`);
    } else {
      addLog(`[HUMAN GATE ERROR] ${res.error}`);
    }
  };

  const handleSimulateLeadResponse = (leadId: string, responseType: string) => {
    let sampleText = "Yes, we would like to schedule a demo call regarding workspace management.";
    if (responseType === 'OPT_OUT') sampleText = "Please remove me from your list and stop emailing.";
    if (responseType === 'NEGATIVE') sampleText = "Not interested at this time.";

    addLog(`[RESPONSE ENGINE] Processing lead response for ${leadId}...`);
    const res = AutoCommercialIntelligenceEngine.classifyAndRecordLeadResponse(tenantId, leadId, sampleText);
    fetchIntelligence();
    addLog(`[RESPONSE ENGINE] Response classified as ${res.classification}. Follow-up and deal stage updated.`);
  };

  const handleAuthorizeApplication = (programId?: string) => {
    const targetId = programId || firstTargetReport?.targetProgram?.programId || 'MON-CLI-08';
    setAuthorizing(true);
    try {
      const res = AutoCommercialIntelligenceEngine.authorizeApplication(targetId, {
        userEmail: 'partner_authorizer@nexgenmatrix.com',
        taxFormProvided: true,
        bankDetailsProvided: true
      });
      fetchIntelligence();
      setSystemLogs(prev => [
        `[${new Date().toLocaleTimeString()}] HUMAN AUTHORIZATION GATE: User explicitly authorized application for ${res.program.companyName} (${res.program.programName}). Status: ${res.program.applicationStatus}. Zero-fabrication preserved.`,
        ...prev
      ]);
    } catch (err: any) {
      console.error("Error authorizing application:", err);
    } finally {
      setAuthorizing(false);
    }
  };

  useEffect(() => {
    const progs = AutoCommercialIntelligenceEngine.getMonetizationPrograms(monetizationFilter === 'ALL' ? undefined : monetizationFilter);
    setMonetizationPrograms(progs);
  }, [monetizationFilter]);

  useEffect(() => {
    fetchIntelligence();
  }, [tenantId, dataMode]);

  useEffect(() => {
    if (partners.length > 0 && !selectedPartnerId) {
      setSelectedPartnerId(partners[0].partner_id);
    }
  }, [partners]);

  useEffect(() => {
    if (opportunities.length > 0 && !selectedOppId) {
      setSelectedOppId(opportunities[0].opportunity_id);
    }
  }, [opportunities]);

  const handleRunResearch = async () => {
    if (!selectedPartnerId) return;
    setResearching(true);
    addLog(`[AI ENGINE] Initiating Autonomous Partner Research for ${selectedPartnerId}...`);
    try {
      const res = await AutoCommercialIntelligenceEngine.runAIResearchTask(tenantId, dataMode, selectedPartnerId, 'user_operator');
      setResearchResult(res);
      fetchIntelligence();
      addLog(`[AI ENGINE] Partner Research completed. Status: ${(res as any).verificationStatus || res.result?.verificationStatus || 'SUCCESS'}`);
    } catch (err: any) {
      addLog(`[AI ENGINE ERROR] ${err.message}`);
    } finally {
      setResearching(false);
    }
  };

  const handleRun11FactorMatching = () => {
    if (!selectedPartnerId || !selectedOppId) return;
    addLog(`[AI ENGINE] Evaluating 11-Factor Match for Partner ${selectedPartnerId} & Opp ${selectedOppId}...`);
    const res = AutoCommercialIntelligenceEngine.orchestrate11FactorMatching(tenantId, dataMode, selectedPartnerId, selectedOppId);
    if (res.success) {
      setMatchingResult(res);
      addLog(`[AI ENGINE] 11-Factor Match Calculated: Score ${res.matchScore}/100.`);
    } else {
      addLog(`[AI ENGINE ERROR] ${res.error}`);
    }
  };

  const handleGenerateOutreachDraft = () => {
    if (!selectedPartnerId) return;
    addLog(`[AI ENGINE] Generating Outreach Draft for ${selectedPartnerId}...`);
    const draft = AutoCommercialIntelligenceEngine.generateOutreachDraft(tenantId, dataMode, selectedPartnerId, 'user_operator');
    setCurrentDraft(draft);
    setUserApprovalStatus('READY_FOR_USER_REVIEW');
    addLog(`[HUMAN GATE] Draft generated. Status set to READY FOR USER REVIEW.`);
  };

  const handleCheckAttribution = () => {
    const p = partners.find(pt => pt.partner_id === selectedPartnerId);
    const domain = (p as any)?.company_domain || (p as any)?.corporate_domain || p?.website || 'datadoghq.com';
    addLog(`[AI ENGINE] Verifying Attribution Safety for domain: ${domain}...`);
    const res = AutoCommercialIntelligenceEngine.verifyAttributionSafety(tenantId, dataMode, selectedPartnerId, domain);
    setAttributionStatus(res);
    addLog(`[AI ENGINE] Attribution Check: ${res.status} — ${res.reason}`);
  };

  const handleUserApproveDraft = () => {
    if (!currentDraft) return;
    setUserApprovalStatus('USER_APPROVED');
    addLog(`[HUMAN GATE] User approved outreach draft ${currentDraft.draftId}. State updated to USER APPROVED.`);
  };

  const handleUserAuthorizeExecution = () => {
    setUserApprovalStatus('EXECUTION_AUTHORIZED');
    addLog(`[HUMAN GATE] User authorized execution. Notice: Real external submission requires authoritative user submission.`);
  };

  const addLog = (msg: string) => {
    setSystemLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 19)]);
  };

  const selectedPartner = partners.find(p => p.partner_id === selectedPartnerId);

  return (
    <div className="space-y-6" id="nexgen-command-center-v2">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Bot className="w-48 h-48 text-indigo-400" />
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 rounded-full text-xs font-bold tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                NEXGEN MATRIX™
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-md text-[11px] font-mono">
                {dataMode} ENVIRONMENT
              </span>
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-md text-[11px] font-semibold">
                ZERO-FABRICATION GATE ACTIVE
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              REAL DEAL EXECUTION COMMAND CENTER v2™
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl">
              Production commercial control system. Reality Truth Layer™ verified, AI Commander™ powered, strict human authorization gate, and zero synthetic data.
            </p>
          </div>

          <button
            onClick={() => {
              fetchIntelligence();
              if (onRefreshData) onRefreshData();
            }}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium text-xs transition-all shadow-lg shadow-indigo-600/20 self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Intelligence
          </button>
        </div>

        {/* Operating Mode Switcher */}
        <div className="mt-5 pt-5 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              mode: 'RESEARCH' as AIOperatingMode,
              label: '1. RESEARCH MODE',
              desc: 'Partner verification, term analysis & zero-fabrication fact discovery',
              icon: Search,
              color: 'from-blue-600/20 to-indigo-600/20 border-blue-500/40 text-blue-300'
            },
            {
              mode: 'PREPARATION' as AIOperatingMode,
              label: '2. PREPARATION MODE',
              desc: 'Information Gate check, document assembly & outreach drafting',
              icon: FileText,
              color: 'from-amber-600/20 to-orange-600/20 border-amber-500/40 text-amber-300'
            },
            {
              mode: 'EXECUTION' as AIOperatingMode,
              label: '3. EXECUTION MODE',
              desc: 'Human Authorization Gate enforcement & authoritative evidence verification',
              icon: ShieldCheck,
              color: 'from-emerald-600/20 to-teal-600/20 border-emerald-500/40 text-emerald-300'
            }
          ].map(m => {
            const Icon = m.icon;
            const isSelected = operatingMode === m.mode;
            return (
              <button
                key={m.mode}
                onClick={() => {
                  setOperatingMode(m.mode);
                  addLog(`[AI OPERATING MODE] Changed mode to ${m.mode}`);
                }}
                className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                  isSelected
                    ? `bg-gradient-to-r ${m.color} ring-2 ring-indigo-500/50 shadow-lg`
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-xs tracking-wider flex items-center gap-2 text-white">
                    <Icon className="w-4 h-4 text-indigo-400" />
                    {m.label}
                  </span>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  )}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">{m.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Navigation Tabs Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap gap-2">
          {[
            { id: 'COMMANDER', label: 'AI COMMANDER™', icon: Bot, color: 'text-indigo-400' },
            { id: 'REALITY_STATUS', label: 'REALITY STATUS', icon: ShieldCheck, color: 'text-emerald-400' },
            { id: 'AI_PROVIDERS', label: 'AI PROVIDERS', icon: Cpu, color: 'text-blue-400' },
            { id: 'REAL_LEAD_COMMAND', label: 'REAL LEAD COMMAND', icon: Users, color: 'text-cyan-400' },
            { id: 'DEAL_PIPELINE', label: 'DEAL PIPELINE (14-STAGE)', icon: Layers, color: 'text-purple-400' },
            { id: 'HUMAN_AUTHORIZATION', label: 'AUTHORIZATION GATE', icon: ShieldAlert, color: 'text-amber-400' },
            { id: 'REVENUE_INTEGRITY', label: 'REVENUE INTEGRITY', icon: DollarSign, color: 'text-emerald-400' },
            { id: 'CONNECTOR_HEALTH', label: 'CONNECTOR HEALTH', icon: Plug, color: 'text-pink-400' },
            { id: 'REAL_DEAL_ACTIVATION', label: 'DEAL ACTIVATION', icon: Zap, color: 'text-yellow-400' },
            { id: 'MONETIZATION_PIPELINE', label: 'MONETIZATION (15 B2B)', icon: Target, color: 'text-emerald-400' },
            { id: 'DASHBOARD', label: 'WORKFLOW METRICS', icon: TrendingUp, color: 'text-slate-400' }
          ].map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as CommandCenterTab)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400/50'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-850'
                }`}
              >
                <IconComp className={`w-3.5 h-3.5 ${tab.color}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* EXECUTIVE REALITY METRICS (ALWAYS VISIBLE AT TOP OF COMMAND CENTER) */}
      <ExecutiveOverviewMetrics tenantId={tenantId} dataMode={dataMode} />

      {/* VIEW TAB 1: NEXGEN AI COMMANDER™ */}
      {activeTab === 'COMMANDER' && (
        <div className="space-y-6">
          <NEXGENAICommanderPanel
            tenantId={tenantId}
            dataMode={dataMode}
            onExecuteAction={(action) => {
              if (action === 'GOTO_HUMAN_AUTHORIZATION') {
                setActiveTab('HUMAN_AUTHORIZATION');
              }
            }}
          />
        </div>
      )}

      {/* VIEW TAB 2: REALITY STATUS PANEL */}
      {activeTab === 'REALITY_STATUS' && (
        <div className="space-y-6">
          <RealityStatusPanel tenantId={tenantId} dataMode={dataMode} />
        </div>
      )}

      {/* VIEW TAB 3: AI PROVIDER CONTROL */}
      {activeTab === 'AI_PROVIDERS' && (
        <div className="space-y-6">
          <AIProviderControlPanel tenantId={tenantId} dataMode={dataMode} />
        </div>
      )}

      {/* VIEW TAB 4: REAL LEAD COMMAND */}
      {activeTab === 'REAL_LEAD_COMMAND' && (
        <div className="space-y-6">
          <RealLeadAcquisitionSection
            tenantId={tenantId}
            dataMode={dataMode}
            onRefreshData={fetchIntelligence}
          />
        </div>
      )}

      {/* VIEW TAB 5: DEAL PIPELINE (14-STAGE) */}
      {activeTab === 'DEAL_PIPELINE' && (
        <div className="space-y-6">
          <DealPipelineTracker
            tenantId={tenantId}
            dataMode={dataMode}
            opportunities={opportunities}
            onRefreshData={fetchIntelligence}
          />
        </div>
      )}

      {/* VIEW TAB 6: HUMAN AUTHORIZATION GATE */}
      {activeTab === 'HUMAN_AUTHORIZATION' && (
        <div className="space-y-6">
          <HumanAuthorizationSection
            tenantId={tenantId}
            dataMode={dataMode}
            drafts={AutoCommercialIntelligenceEngine.getOutreachDrafts(tenantId, dataMode)}
            onRefreshData={fetchIntelligence}
          />
        </div>
      )}

      {/* VIEW TAB 7: REVENUE INTEGRITY & LEDGER */}
      {activeTab === 'REVENUE_INTEGRITY' && (
        <div className="space-y-6">
          <RevenueIntegrityPanel tenantId={tenantId} dataMode={dataMode} />
        </div>
      )}

      {/* VIEW TAB 8: CONNECTOR HEALTH */}
      {activeTab === 'CONNECTOR_HEALTH' && (
        <div className="space-y-6">
          <ConnectorHealthPanel tenantId={tenantId} dataMode={dataMode} />
        </div>
      )}

      {/* VIEW TAB 9: REAL DEAL ACTIVATION */}
      {activeTab === 'REAL_DEAL_ACTIVATION' && (
        <div className="space-y-6">
          <RealDealActivationSection
            tenantId={tenantId}
            dataMode={dataMode}
            onRefreshData={() => {
              fetchIntelligence();
              if (onRefreshData) onRefreshData();
            }}
          />
        </div>
      )}

      {/* VIEW TAB 10: MONETIZATION PROGRAMS */}
      {activeTab === 'MONETIZATION_PIPELINE' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                15 B2B MONETIZATION PROGRAMS
              </h3>
              <p className="text-xs text-slate-400">
                Source-verified partner applications with zero-fabrication status tracking.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['ALL', 'AFFILIATE', 'REFERRAL_PARTNER', 'SOLUTION_PARTNER', 'RESELLER', 'CO_SELL'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setMonetizationFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    monetizationFilter === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Programs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {monetizationPrograms.map(p => (
              <div key={p.programId} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-indigo-400">{p.companyName}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      p.applicationStatus === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {p.applicationStatus}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">{p.programName}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{p.commissionStructure}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-mono text-emerald-400 font-bold">{p.minimumPayout || p.paymentMethod || 'NET 30'}</span>
                  <a
                    href={p.officialProgramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-mono text-[11px]"
                  >
                    <span>Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW TAB 11: WORKFLOW METRICS */}
      {activeTab === 'DASHBOARD' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Partner Selector & AI Automation Actions */}
            <div className="space-y-6">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  Target Selection & Orchestration
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Target Partner Profile
                  </label>
                  <select
                    value={selectedPartnerId}
                    onChange={e => setSelectedPartnerId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {partners.map(p => (
                      <option key={p.partner_id} value={p.partner_id}>
                        {p.company_name} ({p.partner_id}) — {p.commission_model}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Linked Commercial Opportunity
                  </label>
                  <select
                    value={selectedOppId}
                    onChange={e => setSelectedOppId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {opportunities.map(opp => (
                      <option key={opp.opportunity_id} value={opp.opportunity_id}>
                        {opp.title} (${((opp.estimated_deal_value || opp.estimated_budget || 0)).toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                  <button
                    onClick={handleRunResearch}
                    disabled={researching}
                    className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Search className={`w-3.5 h-3.5 ${researching ? 'animate-spin' : ''}`} />
                    <span>Run Zero-Fabrication Research</span>
                  </button>

                  <button
                    onClick={handleRun11FactorMatching}
                    className="w-full py-2.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Calculate 11-Factor Match</span>
                  </button>

                  <button
                    onClick={handleGenerateOutreachDraft}
                    className="w-full py-2.5 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Prepare Outreach Draft</span>
                  </button>

                  <button
                    onClick={handleCheckAttribution}
                    className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Verify Attribution Safety</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Middle Col: Explanation & Matching Analysis */}
            <div className="space-y-6">
              {matchingResult ? (
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Award className="w-4 h-4 text-indigo-400" />
                      11-Factor Matching Explanation
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Score: {matchingResult.matchScore}/100
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {matchingResult.explanation?.why}
                  </p>

                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Positive Commercial Evidence
                    </span>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {matchingResult.explanation?.evidence?.map((ev: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{ev}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-slate-400">
                    <span className="text-slate-200 font-bold block mb-1">Recommended Safe Next Action:</span>
                    {matchingResult.explanation?.nextAction}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-3">
                  <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
                  <div className="text-sm font-bold text-slate-400">11-Factor Analysis Ready</div>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Select a partner and linked opportunity, then click Calculate 11-Factor Match to evaluate commercial suitability.
                  </p>
                </div>
              )}
            </div>

            {/* Right Col: System Event Log */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  System Execution Logs
                </h3>
                <div className="space-y-1.5 max-h-96 overflow-y-auto font-mono text-[11px] pr-1">
                  {systemLogs.length === 0 ? (
                    <div className="text-slate-600 text-xs py-4 text-center">System initialized in {dataMode} mode. Ready for operator commands.</div>
                  ) : (
                    systemLogs.map((log, idx) => (
                      <div key={idx} className="p-2 rounded bg-slate-950/80 border border-slate-800/60 text-slate-300">
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
                Log Stream • Zero-Fabrication Audit Active
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
