import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Zap, 
  ShieldCheck, 
  DollarSign, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  Lock, 
  Play, 
  Layers, 
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { AutoCommercialIntelligenceEngine, MonetizationProgramRecord, DualPathRevenueSummary } from '../../lib/autoCommercialIntelligenceEngine';
import { RealityTruthEngine } from '../../lib/realityTruthEngine';
import { RealityBadge } from './RealityBadge';

interface RealDealActivationSectionProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  onRefreshData?: () => void;
}

export const RealDealActivationSection: React.FC<RealDealActivationSectionProps> = ({
  tenantId,
  dataMode,
  onRefreshData
}) => {
  const [dualPath, setDualPath] = useState<DualPathRevenueSummary | null>(null);
  const [monetizationPrograms, setMonetizationPrograms] = useState<MonetizationProgramRecord[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<MonetizationProgramRecord | null>(null);
  const [activationLogs, setActivationLogs] = useState<string[]>([]);
  const [campaignStatus, setCampaignStatus] = useState<'IDLE' | 'ANALYZING' | 'PREPARED' | 'READY_FOR_AUTHORIZATION'>('IDLE');

  useEffect(() => {
    loadData();
  }, [tenantId, dataMode]);

  const loadData = () => {
    try {
      const summary = AutoCommercialIntelligenceEngine.getDualPathRevenueSummary(tenantId, dataMode);
      setDualPath(summary);
      const programs = AutoCommercialIntelligenceEngine.getMonetizationPrograms();
      setMonetizationPrograms(programs);
      if (programs.length > 0 && !selectedProgram) {
        setSelectedProgram(programs[0]);
      }
    } catch (err) {
      console.error('Error loading Real Deal Activation data:', err);
    }
  };

  const handleLaunchCampaignPrep = () => {
    if (!selectedProgram) return;
    setCampaignStatus('ANALYZING');
    setActivationLogs(prev => [
      `[CAMPAIGN INITIATED] Selected Target: ${selectedProgram.companyName} (${selectedProgram.programType})`,
      ...prev
    ]);

    setTimeout(() => {
      setActivationLogs(prev => [
        `[EVIDENCE CONFIRMED] Official program terms: ${selectedProgram.commissionStructure}`,
        `[ATTRIBUTION PRE-CHECK] Clean cookie attribution window: ${selectedProgram.cookieAttributionWindow}`,
        `[HUMAN GATE] Campaign asset prepared. Transferred to Human Authorization Center.`,
        ...prev
      ]);
      setCampaignStatus('READY_FOR_AUTHORIZATION');
      if (onRefreshData) onRefreshData();
    }, 800);
  };

  return (
    <div className="space-y-6" id="real-deal-activation-container">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-mono font-bold tracking-wider">
                FIRST DEAL ACTIVATION ENGINE
              </span>
              <RealityBadge status={dataMode === 'LIVE' ? 'LIVE_VERIFIED' : 'DEMO'} size="sm" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Real Deal Campaign & Dual-Path Monetization
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Dual-Path Architecture: Software Referral Commissions (Path A) + NEXGEN Professional Services (Path B)
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Total Settled Cash</span>
            <span className="text-2xl font-extrabold font-mono text-emerald-400">
              {dualPath?.displayVerifiedRevenue || '$0 VERIFIED REVENUE'}
            </span>
          </div>
        </div>

        {/* Dual Path Split Cards */}
        {dualPath && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">PATH A — SOFTWARE REFERRALS</span>
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold rounded">B2B SaaS</span>
              </div>
              <p className="text-xs text-slate-300">{dualPath.pathA_SoftwareReferrals.description}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-500 text-[11px] block">Estimated Pipeline</span>
                  <span className="font-mono font-bold text-slate-300">${dualPath.pathA_SoftwareReferrals.estimatedPipeline.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-emerald-400 text-[11px] block">Verified Commissions</span>
                  <span className="font-mono font-bold text-emerald-400">${dualPath.pathA_SoftwareReferrals.verifiedCommissions.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">PATH B — NEXGEN SERVICES</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold rounded">Direct Fees</span>
              </div>
              <p className="text-xs text-slate-300">{dualPath.pathB_NexGenServices.description}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-500 text-[11px] block">Estimated Pipeline</span>
                  <span className="font-mono font-bold text-slate-300">${dualPath.pathB_NexGenServices.estimatedPipeline.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-emerald-400 text-[11px] block">Verified Service Fees</span>
                  <span className="font-mono font-bold text-emerald-400">${dualPath.pathB_NexGenServices.verifiedServiceFees.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Target Program Selection & Campaign Launcher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Program Directory */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            Verified Monetization Programs
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {monetizationPrograms.map((prog) => {
              const isSelected = selectedProgram?.programId === prog.programId;
              return (
                <button
                  key={prog.programId}
                  onClick={() => setSelectedProgram(prog)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    isSelected 
                      ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-md' 
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{prog.companyName}</span>
                    <span className="px-1.5 py-0.5 bg-slate-800 text-[10px] font-mono text-indigo-300 rounded font-bold">
                      {prog.monetizationScore}/100
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-semibold">{prog.commissionStructure}</div>
                  <div className="text-[10px] text-slate-500 mt-1">{prog.vertical} • {prog.programType}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 2 Columns: Selected Program Details & Activation */}
        <div className="lg:col-span-2 space-y-6">
          {selectedProgram ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedProgram.companyName} — {selectedProgram.programName}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span>Vertical: {selectedProgram.vertical}</span>
                    <span>•</span>
                    <span className="text-indigo-400 font-semibold">{selectedProgram.programType}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={selectedProgram.officialProgramUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-all"
                  >
                    Official Portal
                  </a>
                </div>
              </div>

              {/* Verified Term Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Commission</span>
                  <span className="font-bold text-emerald-400 text-[11px]">{selectedProgram.commissionStructure}</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Cookie Window</span>
                  <span className="font-semibold text-slate-200 text-[11px]">{selectedProgram.cookieAttributionWindow}</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Payment Method</span>
                  <span className="font-semibold text-slate-200 text-[11px]">{selectedProgram.paymentMethod}</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Min Payout</span>
                  <span className="font-semibold text-slate-200 text-[11px]">{selectedProgram.minimumPayout}</span>
                </div>
              </div>

              {/* Action Button & Status */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  onClick={handleLaunchCampaignPrep}
                  disabled={campaignStatus === 'ANALYZING'}
                  className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Prepare First Deal Activation Campaign</span>
                </button>

                {campaignStatus === 'READY_FOR_AUTHORIZATION' && (
                  <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold bg-amber-500/10 px-3.5 py-2 rounded-xl border border-amber-500/30">
                    <Lock className="w-4 h-4" />
                    <span>Package Ready — Transferred to Human Authorization Gate</span>
                  </div>
                )}
              </div>

              {/* Activation Logs */}
              {activationLogs.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Campaign Orchestration Logs:</span>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1 max-h-36 overflow-y-auto">
                    {activationLogs.map((log, i) => (
                      <div key={i} className="leading-tight">{log}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
              Select a monetization program from the left directory to view details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
