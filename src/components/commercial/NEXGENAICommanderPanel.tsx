import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  Zap, 
  RefreshCw,
  Search,
  MessageSquare,
  FileCheck
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { AutoCommercialIntelligenceEngine } from '../../lib/autoCommercialIntelligenceEngine';
import { RealityTruthEngine } from '../../lib/realityTruthEngine';
import { RealityBadge } from './RealityBadge';

interface NEXGENAICommanderPanelProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  onExecuteAction?: (action: string) => void;
}

export const NEXGENAICommanderPanel: React.FC<NEXGENAICommanderPanelProps> = ({
  tenantId,
  dataMode,
  onExecuteAction
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [commanderResponse, setCommanderResponse] = useState<any>(null);
  const [quickActionHistory, setQuickActionHistory] = useState<string[]>([]);
  const [realitySummary, setRealitySummary] = useState<any>(null);

  useEffect(() => {
    loadInitialState();
  }, [tenantId, dataMode]);

  const loadInitialState = async () => {
    try {
      const summary = RealityTruthEngine.getCommercialSummary(tenantId, dataMode);
      setRealitySummary(summary);
      
      // Default initial status query
      const initialRes = await AutoCommercialIntelligenceEngine.queryCommander(
        'What is our current commercial status and next human action?',
        tenantId,
        dataMode
      );
      setCommanderResponse(initialRes);
    } catch (err) {
      console.error('Error loading AI Commander state:', err);
    }
  };

  const handleSendQuery = async (queryText?: string) => {
    const textToRun = queryText || query;
    if (!textToRun.trim()) return;

    setLoading(true);
    try {
      const res = await AutoCommercialIntelligenceEngine.queryCommander(textToRun, tenantId, dataMode);
      setCommanderResponse(res);
      setQuickActionHistory(prev => [textToRun, ...prev.slice(0, 4)]);
      if (!queryText) setQuery('');
    } catch (err: any) {
      setCommanderResponse({
        answer: `Error executing query: ${err.message || 'Unknown error'}`,
        evidence: [],
        confidence: 'LOW',
        risks: ['AI Engine query failed'],
        nextAction: 'Verify input parameters and retry.'
      });
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    { label: 'Check Pending Approvals', prompt: 'What drafts are waiting for human authorization?' },
    { label: 'Show Verified Leads', prompt: 'Show me all verified B2B leads with clean attribution' },
    { label: 'Summarize Commercial Blockers', prompt: 'Are there any information gates or attribution blockers?' },
    { label: 'Reality Truth Status', prompt: 'Audit all records for DEMO vs LIVE classification' }
  ];

  return (
    <div className="space-y-6" id="nexgen-ai-commander-container">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/30 rounded-xl text-indigo-400">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white tracking-tight">NEXGEN AI COMMANDER™</h2>
                  <RealityBadge 
                    status={dataMode === 'LIVE' ? 'LIVE_VERIFIED' : 'DEMO'} 
                    size="sm" 
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Zero-Fabrication Commercial Intelligence • Strictly Governed by Human Authorization Gate
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 text-right">
              <div className="text-[10px] uppercase font-bold text-slate-400">Mode Boundary</div>
              <div className="text-sm font-bold font-mono text-indigo-300">{dataMode} MODE</div>
            </div>
            <button
              onClick={loadInitialState}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-all"
              title="Refresh AI Commander"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reality Truth Metrics Pill Bar */}
        {realitySummary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800/80">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              <div className="text-[11px] text-slate-400">Verified Leads</div>
              <div className="text-lg font-bold font-mono text-emerald-400">{realitySummary.realLeadsCount}</div>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              <div className="text-[11px] text-slate-400">Contracted Deals</div>
              <div className="text-lg font-bold font-mono text-blue-400">{realitySummary.contractedDealsCount}</div>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              <div className="text-[11px] text-slate-400">Settled Paid Deals</div>
              <div className="text-lg font-bold font-mono text-amber-400">{realitySummary.paidDealsCount}</div>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
              <div className="text-[11px] text-slate-400">Verified Revenue</div>
              <div className="text-lg font-bold font-mono text-emerald-400">{realitySummary.displayVerifiedRevenue || '$0 VERIFIED REVENUE'}</div>
            </div>
          </div>
        )}
      </div>

      {/* Query Input Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          Ask Commander (Zero-Fabrication & Multi-Language Query)
        </label>

        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
            placeholder="E.g., What are our top verified deals? or මොනවාද අපගේ සත්‍යාපිත අවස්ථා?"
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all font-sans"
          />
          <button
            onClick={() => handleSendQuery()}
            disabled={loading || !query.trim()}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Execute</span>
          </button>
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2 pt-2">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSendQuery(qp.prompt)}
              className="text-xs px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 transition-all flex items-center gap-1.5"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              {qp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Commander Intelligence Output */}
      {commanderResponse && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold text-white">Commander Intelligence Synthesis</h3>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${
              commanderResponse.confidence === 'HIGH' 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              CONFIDENCE: {commanderResponse.confidence || 'HIGH'}
            </span>
          </div>

          {/* Main Answer */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
            {commanderResponse.answer}
          </div>

          {/* Evidence Grid */}
          {commanderResponse.evidence && commanderResponse.evidence.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Source Evidence & Provenance
              </span>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                {commanderResponse.evidence.map((ev: string, idx: number) => (
                  <div key={idx} className="text-xs text-slate-300 font-mono flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{ev}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risks & Recommended Next Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {commanderResponse.risks && commanderResponse.risks.length > 0 && (
              <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 space-y-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Commercial Risks Identified
                </span>
                <ul className="text-xs text-slate-300 space-y-1">
                  {commanderResponse.risks.map((risk: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {commanderResponse.nextAction && (
              <div className="bg-indigo-950/40 p-4 rounded-xl border border-indigo-500/30 space-y-2 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
                    Recommended Next Action
                  </span>
                  <p className="text-xs text-indigo-100 mt-1 leading-relaxed">
                    {commanderResponse.nextAction}
                  </p>
                </div>
                {onExecuteAction && (
                  <button
                    onClick={() => onExecuteAction('GOTO_HUMAN_AUTHORIZATION')}
                    className="mt-3 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/30"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Open Human Authorization Gate
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
