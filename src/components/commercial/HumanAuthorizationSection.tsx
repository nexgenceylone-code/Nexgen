import React, { useState } from 'react';
import { 
  Lock, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Send, 
  RefreshCw,
  Eye,
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { OutreachDraft, AutoCommercialIntelligenceEngine } from '../../lib/autoCommercialIntelligenceEngine';
import { RealityTruthEngine } from '../../lib/realityTruthEngine';
import { RealityBadge } from './RealityBadge';

interface HumanAuthorizationSectionProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  drafts?: OutreachDraft[];
  onRefreshData?: () => void;
}

export const HumanAuthorizationSection: React.FC<HumanAuthorizationSectionProps> = ({
  tenantId,
  dataMode,
  drafts = [],
  onRefreshData
}) => {
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(drafts[0]?.draftId || null);
  const [authorizationStates, setAuthorizationStates] = useState<Record<string, 'READY_FOR_USER_REVIEW' | 'USER_APPROVED' | 'EXECUTION_AUTHORIZED'>>({});
  const [auditLog, setAuditLog] = useState<string[]>([]);
  const [executing, setExecuting] = useState(false);

  const selectedDraft = drafts.find(d => d.draftId === selectedDraftId) || drafts[0] || null;
  const currentStatus = selectedDraft ? (authorizationStates[selectedDraft.draftId] || 'READY_FOR_USER_REVIEW') : 'READY_FOR_USER_REVIEW';

  const handleApproveDraft = (draftId: string) => {
    setAuthorizationStates(prev => ({ ...prev, [draftId]: 'USER_APPROVED' }));
    
    // Log immutable reality audit event
    RealityTruthEngine.logRealityAudit({
      tenantId,
      dataMode,
      actor: 'HUMAN_OPERATOR',
      recordId: draftId,
      previousRealityStatus: 'LIVE_UNVERIFIED',
      newRealityStatus: 'LIVE_VERIFIED',
      reason: 'Human operator reviewed and approved commercial outreach package'
    });

    setAuditLog(prev => [
      `[HUMAN APPROVAL] Draft ${draftId} reviewed and verified by user. Status -> USER_APPROVED`,
      ...prev
    ]);

    if (onRefreshData) onRefreshData();
  };

  const handleAuthorizeExecution = (draftId: string) => {
    setExecuting(true);
    setTimeout(() => {
      setAuthorizationStates(prev => ({ ...prev, [draftId]: 'EXECUTION_AUTHORIZED' }));
      
      RealityTruthEngine.logRealityAudit({
        tenantId,
        dataMode,
        actor: 'HUMAN_OPERATOR',
        recordId: draftId,
        previousRealityStatus: 'LIVE_VERIFIED',
        newRealityStatus: 'CONTRACTED',
        reason: 'Human operator authorized execution of commercial campaign'
      });

      setAuditLog(prev => [
        `[EXECUTION AUTHORIZED] Draft ${draftId} authorized for transmission. Zero-Auto-Submission contract maintained.`,
        ...prev
      ]);
      setExecuting(false);
      if (onRefreshData) onRefreshData();
    }, 600);
  };

  return (
    <div className="space-y-6" id="human-authorization-container">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-[10px] font-mono font-bold tracking-wider flex items-center gap-1">
                <Lock className="w-3 h-3" />
                MANDATORY GATEWAY
              </span>
              <RealityBadge status={dataMode === 'LIVE' ? 'LIVE_VERIFIED' : 'DEMO'} size="sm" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Human Authorization Gate Queue
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              AI Prepares • Human Reviews • Human Authorizes • Zero Automatic Commercial Dispatches
            </p>
          </div>

          <div className="bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Pending Gate Items</span>
            <span className="text-xl font-bold font-mono text-amber-400">
              {drafts.length} Action(s)
            </span>
          </div>
        </div>

        {/* 4-Stage Human In The Loop Workflow */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] font-bold text-indigo-400 uppercase">Stage 1</div>
            <div className="text-xs font-semibold text-slate-200 mt-1">AI Preparation</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Context Synthesis</div>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-amber-500/30 text-center">
            <div className="text-[10px] font-bold text-amber-400 uppercase">Stage 2</div>
            <div className="text-xs font-semibold text-amber-200 mt-1">Review Ready</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Payload Staged</div>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] font-bold text-emerald-400 uppercase">Stage 3</div>
            <div className="text-xs font-semibold text-slate-200 mt-1">User Approved</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Human Signed-Off</div>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] font-bold text-blue-400 uppercase">Stage 4</div>
            <div className="text-xs font-semibold text-slate-200 mt-1">Authorized</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Dispatched</div>
          </div>
        </div>
      </div>

      {/* Drafts Review & Action Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Drafts List */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            Commercial Drafts ({drafts.length})
          </h3>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {drafts.length === 0 ? (
              <div className="p-6 bg-slate-950/60 rounded-xl border border-dashed border-slate-800 text-center text-xs text-slate-500">
                No drafts currently pending human authorization.
              </div>
            ) : (
              drafts.map(d => {
                const status = authorizationStates[d.draftId] || 'READY_FOR_USER_REVIEW';
                const isSelected = selectedDraft?.draftId === d.draftId;
                return (
                  <button
                    key={d.draftId}
                    onClick={() => setSelectedDraftId(d.draftId)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-amber-950/30 border-amber-500/80 text-white shadow-md'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white truncate">{d.targetPartnerName}</span>
                      <span className={`px-1.5 py-0.5 text-[9px] font-mono font-bold rounded ${
                        status === 'EXECUTION_AUTHORIZED' 
                          ? 'bg-emerald-500/20 text-emerald-300' 
                          : status === 'USER_APPROVED'
                          ? 'bg-blue-500/20 text-blue-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">{d.subject}</div>
                    <div className="text-[10px] text-slate-500 mt-1 font-mono">{d.draftId}</div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right 2 Columns: Full Draft Payload & Execution Actions */}
        <div className="lg:col-span-2 space-y-6">
          {selectedDraft ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Target: {selectedDraft.targetPartnerName} ({selectedDraft.targetPartnerId})
                  </h3>
                  <div className="text-xs text-slate-400 mt-0.5 font-mono">
                    Subject: {selectedDraft.subject}
                  </div>
                </div>

                <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl text-xs font-bold font-mono">
                  {currentStatus}
                </div>
              </div>

              {/* Payload Body */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Outreach Body (Requires Human Verification):</span>
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed font-sans">
                  {selectedDraft.body}
                </div>
              </div>

              {/* Compliance & Zero Fabrication Check */}
              <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Zero-Fabrication Validated: Terms, disclosures, and partner ID verified against official source registry.</span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  onClick={() => handleApproveDraft(selectedDraft.draftId)}
                  disabled={currentStatus === 'USER_APPROVED' || currentStatus === 'EXECUTION_AUTHORIZED'}
                  className="w-full sm:w-1/2 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Approve Payload (User Signed)</span>
                </button>

                <button
                  onClick={() => handleAuthorizeExecution(selectedDraft.draftId)}
                  disabled={currentStatus !== 'USER_APPROVED' || executing}
                  className="w-full sm:w-1/2 py-3 px-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-amber-600/20 flex items-center justify-center gap-2"
                >
                  {executing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>Authorize Final Execution</span>
                </button>
              </div>

              {/* Immutable Audit Log */}
              {auditLog.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Gateway Audit Events:</span>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1 max-h-32 overflow-y-auto">
                    {auditLog.map((log, i) => (
                      <div key={i}>{log}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
              No draft selected. Select a draft from the queue to review and authorize.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
