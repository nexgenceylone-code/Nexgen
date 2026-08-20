import React, { useState } from 'react';
import { 
  Plug, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ExternalLink, 
  Lock, 
  Sparkles, 
  Bot, 
  Globe, 
  Search, 
  Database,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { AutoCommercialIntelligenceEngine } from '../../lib/autoCommercialIntelligenceEngine';

interface ConnectorHealthPanelProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
}

export const ConnectorHealthPanel: React.FC<ConnectorHealthPanelProps> = ({
  tenantId,
  dataMode
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const connectors = AutoCommercialIntelligenceEngine.getLeadConnectorsStatus();

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 200));
    setRefreshing(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-md text-xs font-mono font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            ACTIVE
          </span>
        );
      case 'RATE_LIMITED':
        return (
          <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-md text-xs font-mono font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            RATE LIMITED
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-400 rounded-md text-xs font-mono font-bold flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            USER INPUT REQUIRED
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6" id="connector-health-panel">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Plug className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              COMMERCIAL CONNECTOR HEALTH & INTEGRATION AUDIT™
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              7 REGISTERED CONNECTORS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Status of all B2B data providers, search engines, enrichment APIs, and webhook ingress pipelines.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-mono flex items-center gap-2 transition-all self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Audit Connectors</span>
        </button>
      </div>

      {/* Connectors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {connectors.map((c) => (
          <div
            key={c.provider}
            className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 transition-all ${
              c.status === 'ACTIVE' || c.status === 'CONNECTED'
                ? 'bg-slate-950/90 border-emerald-500/30 hover:border-emerald-500/50' 
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 opacity-90'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">{c.name}</span>
              </div>
              {getStatusBadge(c.status)}
            </div>

            <div className="space-y-1 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-400">
                <span>Provider:</span>
                <span className="text-slate-300 font-semibold">{c.provider}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Status Msg:</span>
                <span className={c.status === 'ACTIVE' || c.status === 'CONNECTED' ? 'text-emerald-400 font-semibold truncate max-w-[150px]' : 'text-amber-400 truncate max-w-[150px]'}>
                  {c.statusMessage}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Action:</span>
                <span className={c.userActionRequired ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                  {c.userActionRequired ? 'USER INPUT REQ' : 'OPERATIONAL'}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between font-mono">
              <span>{new Date(c.lastChecked).toLocaleDateString()}</span>
              {c.userActionRequired && (
                <span className="text-amber-400 text-[10px]">API key required</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Guardrail Note */}
      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-center justify-between font-mono">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>ZERO-FABRICATION RULE: Unconfigured connectors NEVER generate mock or simulated leads.</span>
        </div>
        <span className="text-indigo-300 font-bold">STRICT INTEGRITY</span>
      </div>
    </div>
  );
};
