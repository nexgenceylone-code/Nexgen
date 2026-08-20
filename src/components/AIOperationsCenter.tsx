import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BrainCircuit, Shield, Activity, RefreshCw, Play, Clock, 
  CheckCircle, AlertTriangle, ChevronRight, Cpu, HelpCircle, 
  Layers, Terminal, Zap, ArrowRight, CornerDownRight, Mic, ShieldCheck, Volume2
} from 'lucide-react';

interface AIOperationsCenterProps {
  onClose: () => void;
}

export const AIOperationsCenter: React.FC<AIOperationsCenterProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'router' | 'voice'>('router');

  // Router states
  const [stats, setStats] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Playground Form State
  const [testPrompt, setTestPrompt] = useState('Verify model availability and latency benchmark.');
  const [testCategory, setTestCategory] = useState('GENERAL');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  // Voice States
  const [voiceLogs, setVoiceLogs] = useState<any[]>([]);
  const [voiceLoading, setVoiceLoading] = useState(false);

  const fetchStatsAndLogs = async () => {
    try {
      const res = await fetch('/api/admin/ai-stats');
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setStats(data.stats);
      setRecords(data.records || []);
      setError(null);
    } catch (err: any) {
      console.error("Failed to load AI statistics:", err);
      setError(err.message || "Unable to fetch AI metrics.");
    } finally {
      setLoading(false);
    }
  };

  const fetchVoiceLogs = async () => {
    setVoiceLoading(true);
    try {
      const res = await fetch('/api/admin/voice-logs');
      if (res.ok) {
        const data = await res.json();
        setVoiceLogs(data || []);
      }
    } catch (err) {
      console.error("Failed to load Voice AI Logs:", err);
    } finally {
      setVoiceLoading(false);
    }
  };

  useEffect(() => {
    fetchStatsAndLogs();
    fetchVoiceLogs();
    const interval = setInterval(() => {
      fetchStatsAndLogs();
      fetchVoiceLogs();
    }, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const runDiagnostic = async (e: React.FormEvent) => {
    e.preventDefault();
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/ai-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: testPrompt, category: testCategory })
      });
      const data = await res.json();
      setTestResult(data);
      fetchStatsAndLogs(); // Instantly update stats
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
    } finally {
      setTesting(false);
    }
  };

  const categories = [
    { id: 'GENERAL', name: 'General Routing' },
    { id: 'TRADE_RESEARCH', name: 'Trade Research & Inquiries' },
    { id: 'DOCUMENT_ANALYSIS', name: 'Document & Legal Analysis' },
    { id: 'CUSTOMER_INTELLIGENCE', name: 'Customer Success & Outreach' },
    { id: 'FAST_CLASSIFICATION', name: 'Fast Classification (Lite)' }
  ];

  // Derive voice analytics summary
  const totalVoiceCalls = voiceLogs.length;
  const successfulVoiceCalls = voiceLogs.filter(log => !log.message?.toLowerCase().includes("failed") && !log.message?.toLowerCase().includes("denied")).length;
  const failedVoiceCalls = voiceLogs.filter(log => log.message?.toLowerCase().includes("failed") || log.severity === "WARNING").length;
  const safetyGateAudits = voiceLogs.filter(log => log.message?.toLowerCase().includes("confirmation_required") || log.message?.toLowerCase().includes("confirm")).length;
  const voiceSuccessRate = totalVoiceCalls > 0 ? Math.round((successfulVoiceCalls / totalVoiceCalls) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-violet-500/10 rounded-xl border border-violet-500/20">
            <BrainCircuit className="w-6 h-6 text-violet-400" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-wider">Multi-Model AI Orchestration Layer</h2>
            <p className="text-[10px] font-mono text-white/40 uppercase font-bold tracking-widest">Global Provider Router & Live Failover Log</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Tabs */}
          <div className="bg-black border border-white/10 rounded-xl p-1 flex items-center mr-4">
            <button
              onClick={() => setActiveTab('router')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'router'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-[#a0a7b1]/60 hover:text-white'
              }`}
            >
              Model Router
            </button>
            <button
              onClick={() => setActiveTab('voice')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'voice'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-[#a0a7b1]/60 hover:text-white'
              }`}
            >
              <Mic className="w-3 h-3" /> Voice AI Dashboard
            </button>
          </div>

          <button 
            onClick={() => { 
              setLoading(true); 
              fetchStatsAndLogs(); 
              fetchVoiceLogs();
            }}
            className="p-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl border border-white/5 hover:border-white/15 active:scale-95 transition-all outline-none cursor-pointer"
            title="Refresh logs and health"
          >
            <RefreshCw className={`w-4 h-4 ${loading || voiceLoading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={onClose} 
            className="px-3 py-1.5 bg-[#a0a7b1]/10 text-white/70 hover:text-white font-bold font-mono text-xs border border-white/5 rounded-xl cursor-pointer hover:bg-white/15 transition-all"
          >
            Close (×)
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-500" />
          <div className="text-xs text-rose-300 font-mono font-bold uppercase tracking-wider">{error}</div>
        </div>
      )}

      {activeTab === 'router' ? (
        // ================== MODEL ROUTER TAB ==================
        <>
          {/* Grid: Health Status & Multi-model mapping */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Core Provider Registry */}
            <div className="bg-[#08080a] border border-white/5 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan" />
                <span className="text-xs font-black uppercase text-white/80 tracking-wider">Active Providers</span>
              </div>
              
              <div className="space-y-3">
                {/* Google Gemini */}
                <div className="p-3.5 bg-white/3 border border-white/5 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-cyan animate-pulse"></span>
                    <div>
                      <h4 className="text-xs font-black text-white uppercase font-mono">Google Gemini</h4>
                      <span className="text-[9px] text-[#a0a7b1]/60 font-semibold uppercase">gemini-3.6-flash, gemini-3.1-pro</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-cyan/10 border border-cyan/20 text-cyan text-[8px] font-mono font-black uppercase rounded-lg">PRIMARY</span>
                </div>

                {/* OpenAI */}
                <div className="p-3.5 bg-white/3 border border-white/5 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <div>
                      <h4 className="text-xs font-black text-white uppercase font-mono">OpenAI Layer</h4>
                      <span className="text-[9px] text-[#a0a7b1]/60 font-semibold uppercase">gpt-4o, gpt-4o-mini</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-mono font-black uppercase rounded-lg">STANDBY</span>
                </div>
              </div>
            </div>

            {/* Realtime Health Metric Summary */}
            <div className="bg-[#08080a] border border-white/5 rounded-2xl p-5 lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
              
              <div className="p-4 bg-white/3 border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[9px] text-white/40 uppercase font-bold tracking-widest font-mono">TOTAL CALLS</span>
                <div>
                  <span className="text-2xl font-black text-white font-sans">{stats?.total || 0}</span>
                  <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">Requests processed</span>
                </div>
              </div>

              <div className="p-4 bg-white/3 border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[9px] text-emerald-400 uppercase font-bold tracking-widest font-mono">SUCCESS RATE</span>
                <div>
                  <span className="text-2xl font-black text-emerald-400 font-sans">
                    {stats?.total > 0 ? Math.round((stats.successes / stats.total) * 100) : 100}%
                  </span>
                  <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">{stats?.successes || 0} successful hits</span>
                </div>
              </div>

              <div className="p-4 bg-white/3 border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[9px] text-rose-500 uppercase font-bold tracking-widest font-mono">FAILURES</span>
                <div>
                  <span className="text-2xl font-black text-rose-500 font-sans">{stats?.failures || 0}</span>
                  <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">Outage-handled fallbacks</span>
                </div>
              </div>

              <div className="p-4 bg-white/3 border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[9px] text-violet-400 uppercase font-bold tracking-widest font-mono">AVG LATENCY</span>
                <div>
                  <span className="text-2xl font-black text-violet-400 font-sans">{Math.round(stats?.avgLatency || 0)}ms</span>
                  <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">Full pipeline response</span>
                </div>
              </div>

            </div>

          </div>

          {/* Main Panel Content: Playground vs Logs */}
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

            {/* Live Router Diagnostic Playground */}
            <div className="bg-[#08080a] border border-white/5 rounded-2xl p-5 xl:col-span-2 space-y-4 flex flex-col">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-black uppercase text-white/80 tracking-wider">Live Diagnostic Terminal</span>
              </div>

              <form onSubmit={runDiagnostic} className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#a0a7b1]/40 block mb-1.5">Intelligent Category Routing</label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setTestCategory(cat.id)}
                          className={`w-full text-left p-2.5 rounded-xl border text-[10px] font-mono font-bold flex items-center justify-between transition-all outline-none cursor-pointer ${
                            testCategory === cat.id 
                              ? 'bg-violet-500/10 border-violet-500/30 text-violet-300' 
                              : 'bg-white/3 border-white/5 text-[#a0a7b1]/60 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <span className="uppercase">{cat.name}</span>
                          {testCategory === cat.id && <Zap className="w-3 h-3 text-violet-400" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#a0a7b1]/40 block mb-1.5">Custom Diagnostic Prompt</label>
                    <textarea
                      value={testPrompt}
                      onChange={(e) => setTestPrompt(e.target.value)}
                      placeholder="Enter diagnostic query..."
                      className="w-full h-24 bg-black border border-white/5 hover:border-white/10 focus:border-violet-500/30 rounded-xl p-3 text-xs font-mono font-semibold text-white/80 placeholder:text-white/20 outline-none resize-none focus:ring-0 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <button
                    type="submit"
                    disabled={testing}
                    className="w-full py-3 bg-violet-500 hover:bg-violet-600 disabled:bg-violet-500/50 text-black font-black uppercase text-[10px] tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    {testing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Executing Route Diagnostics...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Trigger AI Diagnostic Check</span>
                      </>
                    )}
                  </button>

                  <AnimatePresence mode="wait">
                    {testResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="p-4 bg-black border border-white/5 rounded-xl space-y-2"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                          <span className="uppercase text-white/50">Diagnostic result:</span>
                          {testResult.success ? (
                            <span className="text-emerald-400 flex items-center gap-1 uppercase">
                              <CheckCircle className="w-3 h-3" /> SUCCESS
                            </span>
                          ) : (
                            <span className="text-rose-500 flex items-center gap-1 uppercase">
                              <AlertTriangle className="w-3 h-3" /> FAILED
                            </span>
                          )}
                        </div>

                        {testResult.success ? (
                          <div className="space-y-2">
                            <div className="text-[10px] font-mono text-[#a0a7b1]/60 flex flex-wrap items-center gap-x-4 gap-y-1">
                              <span className="flex items-center gap-1">
                                <Cpu className="w-3 h-3" /> {testResult.response.provider} ({testResult.response.model})
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {testResult.response.latencyMs}ms
                              </span>
                              {testResult.response.isFallback && (
                                <span className="text-amber-400 font-bold uppercase tracking-wider bg-amber-400/10 px-1 rounded">FAILOVER ACTIVE</span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono bg-[#0c0c0e] p-2.5 rounded-lg text-[#a0a7b1]/80 max-h-32 overflow-y-auto border border-white/3 leading-relaxed whitespace-pre-wrap">
                              {testResult.response.text}
                            </div>
                          </div>
                        ) : (
                          <div className="text-[10px] font-mono text-rose-400/80 bg-rose-500/5 p-2 rounded border border-rose-500/10">
                            {testResult.error}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </form>
            </div>

            {/* AI Router Realtime Auditing Stream */}
            <div className="bg-[#08080a] border border-white/5 rounded-2xl p-5 xl:col-span-3 space-y-4 flex flex-col h-[520px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan" />
                  <span className="text-xs font-black uppercase text-white/80 tracking-wider">Live Router Activity Logs</span>
                </div>
                <span className="text-[9px] font-mono font-bold uppercase bg-white/5 text-[#a0a7b1]/40 px-2 py-0.5 rounded-lg">POLLING</span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
                {records.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-xs text-[#a0a7b1]/30 font-mono">
                    <BrainCircuit className="w-10 h-10 mb-3 opacity-20" />
                    <span>Waiting for system events to route...</span>
                  </div>
                ) : (
                  records.map((rec) => (
                    <div 
                      key={rec.id} 
                      className={`p-3 bg-black border rounded-xl space-y-1.5 transition-all hover:bg-white/1 ${
                        rec.success ? 'border-white/3' : 'border-rose-500/20 bg-rose-500/[0.01]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-mono text-[10px]">
                          <span className={`font-bold ${rec.success ? 'text-white' : 'text-rose-400'}`}>
                            {rec.provider} ({rec.model})
                          </span>
                          {rec.isFallback && (
                            <span className="px-1 py-0.2 bg-amber-400/10 text-amber-400 text-[8px] font-black tracking-widest uppercase rounded">FALLBACK</span>
                          )}
                        </div>
                        <span className="text-[9px] text-[#a0a7b1]/30 font-mono">
                          {new Date(rec.timestamp).toLocaleTimeString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-[#a0a7b1]/50">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-cyan" /> {rec.latencyMs}ms
                        </span>
                        {rec.success ? (
                          <span className="text-emerald-500 font-bold flex items-center gap-0.5 uppercase text-[9px]">
                            <CheckCircle className="w-3 h-3" /> ACTIVE
                          </span>
                        ) : (
                          <span className="text-rose-500 font-bold flex items-center gap-0.5 uppercase text-[9px]">
                            <AlertTriangle className="w-3 h-3" /> OUTAGE
                          </span>
                        )}
                      </div>

                      {rec.error && (
                        <div className="text-[9px] font-mono text-rose-400/80 bg-rose-500/5 p-1.5 rounded border border-rose-500/10 leading-normal flex items-start gap-1">
                          <CornerDownRight className="w-3 h-3 shrink-0 text-rose-500/50 mt-0.5" />
                          <span>{rec.error}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </>
      ) : (
        // ================== VOICE AI DASHBOARD TAB ==================
        <>
          {/* Voice Analytics metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            <div className="p-5 bg-[#08080a] border border-white/5 rounded-2xl flex flex-col justify-between h-28">
              <span className="text-[9px] text-white/40 uppercase font-bold tracking-widest font-mono flex items-center gap-1.5">
                <Mic className="w-3 h-3 text-violet-400 animate-pulse" /> TOTAL VOICE COMMANDS
              </span>
              <div>
                <span className="text-3xl font-black text-white font-sans">{totalVoiceCalls}</span>
                <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">Parsed across user sessions</span>
              </div>
            </div>

            <div className="p-5 bg-[#08080a] border border-white/5 rounded-2xl flex flex-col justify-between h-28">
              <span className="text-[9px] text-emerald-400 uppercase font-bold tracking-widest font-mono">VOICE SUCCESS RATE</span>
              <div>
                <span className="text-3xl font-black text-emerald-400 font-sans">{voiceSuccessRate}%</span>
                <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">{successfulVoiceCalls} fully executed</span>
              </div>
            </div>

            <div className="p-5 bg-[#08080a] border border-white/5 rounded-2xl flex flex-col justify-between h-28">
              <span className="text-[9px] text-amber-400 uppercase font-bold tracking-widest font-mono flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> SAFETY GATES AUDITED
              </span>
              <div>
                <span className="text-3xl font-black text-amber-400 font-sans">{safetyGateAudits}</span>
                <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">Transactional confirmations</span>
              </div>
            </div>

            <div className="p-5 bg-[#08080a] border border-white/5 rounded-2xl flex flex-col justify-between h-28">
              <span className="text-[9px] text-rose-500 uppercase font-bold tracking-widest font-mono">VOICE ERRORS</span>
              <div>
                <span className="text-3xl font-black text-rose-500 font-sans">{failedVoiceCalls}</span>
                <span className="text-[9px] text-[#a0a7b1]/40 block uppercase">Outages / unparsed inputs</span>
              </div>
            </div>

          </div>

          {/* Core Voice Audit Log List */}
          <div className="bg-[#08080a] border border-white/5 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-black uppercase text-white/80 tracking-wider">Voice AI Operations Audit Trail</span>
              </div>
              <span className="text-[9px] font-mono font-bold text-[#a0a7b1]/40 bg-white/5 px-2 py-0.5 rounded-lg uppercase">
                Enterprise Ledger Sync
              </span>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {voiceLogs.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center text-center text-xs text-[#a0a7b1]/30 font-mono">
                  <Mic className="w-10 h-10 mb-3 opacity-20 animate-pulse text-violet-400" />
                  <span>No user voice events logged in secure audit trial yet.</span>
                </div>
              ) : (
                voiceLogs.map((log: any) => {
                  const isWarning = log.severity === "WARNING" || log.message?.toLowerCase().includes("denied");
                  const isConfirm = log.message?.toLowerCase().includes("confirmation_required");

                  return (
                    <div 
                      key={log.id}
                      className={`p-4 bg-black border rounded-xl space-y-2 transition-all hover:bg-white/1 ${
                        isWarning 
                          ? 'border-rose-500/20 bg-rose-500/[0.01]' 
                          : isConfirm 
                            ? 'border-amber-400/20 bg-amber-400/[0.01]'
                            : 'border-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 font-mono text-[10px]">
                          <span className="font-bold text-white uppercase tracking-wider">{log.eventType}</span>
                          <span className="text-white/30">|</span>
                          <span className="text-violet-400 font-bold">{log.provider || 'VOICE_AI'}</span>
                        </div>
                        <span className="text-[9px] text-[#a0a7b1]/40 font-mono">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-xs text-[#a0a7b1]/80 leading-relaxed font-mono">
                        {log.message}
                      </p>

                      <div className="flex items-center gap-4 text-[9px] font-mono text-white/30 pt-1 border-t border-white/3">
                        <span>User Ref: <strong className="text-white/60">{log.userId || "Global Session"}</strong></span>
                        <span>Severity: 
                          <strong className={`ml-1 font-black ${
                            isWarning ? 'text-rose-400' : isConfirm ? 'text-amber-400' : 'text-cyan'
                          }`}>{log.severity}</strong>
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
