import React from 'react';
import { RealityTruthEngine, RealityStatus } from '../../lib/realityTruthEngine';
import { DataEnvironmentMode } from '../../types';
import { RealityBadge } from './RealityBadge';
import { 
  ShieldCheck, 
  AlertTriangle, 
  PlayCircle, 
  FlaskConical, 
  FileCheck, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Lock,
  Layers
} from 'lucide-react';

interface RealityStatusPanelProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
}

export const RealityStatusPanel: React.FC<RealityStatusPanelProps> = ({
  tenantId,
  dataMode
}) => {
  const summary = RealityTruthEngine.getCommercialSummary(tenantId, dataMode);
  const liveVerifiedCount = summary.realLeadsCount || 0;
  const liveUnverifiedCount = summary.unverifiedLeadsCount || 0;
  const contractedCount = summary.contractedDealsCount || 0;
  const paidCount = summary.paidDealsCount || 0;
  const demoCount = summary.demoRecordsCount || 0;
  const testCount = summary.testRecordsCount || 0;
  const unknownCount = summary.unknownRecordsCount || 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5" id="reality-status-panel">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              REALITY STATUS PANEL™
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              AUTHORITATIVE TRUTH LAYER
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time reality distribution. DEMO and TEST records are strictly quarantined from LIVE metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">ENVIRONMENT:</span>
          <RealityBadge status={dataMode === 'LIVE' ? 'LIVE_VERIFIED' : 'DEMO'} size="sm" />
        </div>
      </div>

      {/* Warning Banner if REALITY_UNKNOWN > 0 */}
      {unknownCount > 0 && (
        <div className="p-4 bg-rose-500/15 border border-rose-500/40 rounded-xl text-rose-200 flex items-start gap-3 shadow-lg shadow-rose-950/40">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-sm text-rose-300 uppercase tracking-wide flex items-center gap-2">
              <span>⚠️ REALITY UNKNOWN — COMMERCIAL ACTIONS BLOCKED</span>
              <span className="px-2 py-0.5 bg-rose-500/30 rounded text-xs font-mono">{unknownCount} UNCLASSIFIED</span>
            </div>
            <p className="text-xs text-rose-200/90 leading-relaxed">
              Unclassified or ambiguous records detected in the workspace. All automated outreach, status promotions, and commercial transactions are hard-locked until explicit source verification is completed by the operator.
            </p>
          </div>
        </div>
      )}

      {/* Reality Status Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {/* LIVE PRODUCTION */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-slate-400">LIVE PROD</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-emerald-400">
              {dataMode === 'LIVE' ? (liveVerifiedCount + liveUnverifiedCount + contractedCount + paidCount) : 0}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">Live Entities</div>
          </div>
        </div>

        {/* LIVE VERIFIED */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-emerald-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-emerald-400">VERIFIED</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-emerald-300">
              {liveVerifiedCount}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">Source Proven</div>
          </div>
        </div>

        {/* LIVE UNVERIFIED */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-amber-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-amber-400">UNVERIFIED</span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-amber-300">
              {liveUnverifiedCount}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">Pending Evidence</div>
          </div>
        </div>

        {/* CONTRACTED */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-orange-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-orange-400">CONTRACTED</span>
            <FileCheck className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-orange-300">
              {contractedCount}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">Signed Scope</div>
          </div>
        </div>

        {/* PAID & SETTLED */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-emerald-400/40 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-emerald-300 font-bold">PAID</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-emerald-300">
              {paidCount}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">Settled Cash</div>
          </div>
        </div>

        {/* DEMO FIXTURES */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-cyan-500/30 flex flex-col justify-between opacity-80">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-cyan-400">DEMO</span>
            <PlayCircle className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-cyan-300">
              {demoCount}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">Quarantined</div>
          </div>
        </div>

        {/* TEST FIXTURES */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-purple-500/30 flex flex-col justify-between opacity-80">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-purple-400">TEST</span>
            <FlaskConical className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold font-mono text-purple-300">
              {testCount}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">Sandbox Only</div>
          </div>
        </div>
      </div>

      {/* Isolation Guardrail Note */}
      <div className="text-[11px] text-slate-400 font-mono bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-indigo-400" />
          <span>ZERO-FABRICATION PROTOCOL: DEMO and TEST records can NEVER become LIVE through AI inference.</span>
        </div>
        <span className="text-emerald-400 font-bold">100% ISOLATED</span>
      </div>
    </div>
  );
};
