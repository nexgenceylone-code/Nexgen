import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, RefreshCw, Key, DollarSign, Database, Plus, CheckCircle, 
  AlertTriangle, RotateCw, Trash2, Eye, EyeOff, Lock, TrendingUp, Activity, 
  Server, Zap, FileText, Check, AlertCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authFetch, safeParseJson } from '../lib/authFetch';

export interface MaskedKeyCredential {
  id: string;
  providerId: string;
  providerName: string;
  category: 'AI' | 'DATA' | 'COMMUNICATION' | 'BUSINESS';
  credentialId: string;
  maskedValue: string;
  keyVersion: number;
  status: 'ACTIVE' | 'INVALID' | 'EXPIRED' | 'REVOKED' | 'PENDING_VALIDATION';
  dataMode: 'LIVE' | 'DEMO';
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
  lastValidatedAt: string | null;
  createdBy: string;
  tenantId: string;
}

export interface KeyAuditLog {
  id: string;
  credentialId: string;
  providerName: string;
  action: string;
  performedBy: string;
  tenantId: string;
  dataMode: 'LIVE' | 'DEMO';
  timestamp: string;
  keyVersion: number;
  statusResult?: string;
}

export function AdminControlCenter() {
  const { user } = useAuth();
  
  // Environment Mode State ('LIVE' | 'DEMO')
  const [environmentMode, setEnvironmentMode] = useState<'LIVE' | 'DEMO'>('LIVE');

  // Key Wallet State
  const [keys, setKeys] = useState<MaskedKeyCredential[]>([]);
  const [keyAuditLogs, setKeyAuditLogs] = useState<KeyAuditLog[]>([]);
  const [loadingKeys, setLoadingKeys] = useState<boolean>(false);
  const [showAddKeyModal, setShowAddKeyModal] = useState<boolean>(false);
  const [newKeyForm, setNewKeyForm] = useState({
    providerId: 'google_gemini',
    providerName: 'Google Gemini AI',
    category: 'AI' as const,
    secretKey: ''
  });
  const [rotatingKeyId, setRotatingKeyId] = useState<string | null>(null);
  const [rotateSecret, setRotateSecret] = useState<string>('');

  // Revenue Engine State
  const [revenueMetrics, setRevenueMetrics] = useState<any>(null);
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);
  const [renewals, setRenewals] = useState<any[]>([]);
  const [selectedTargetUSD, setSelectedTargetUSD] = useState<number>(100);
  const [dailyTarget, setDailyTarget] = useState<any>(null);
  const [loadingRevenue, setLoadingRevenue] = useState<boolean>(false);

  // Isolation Test Runner State
  const [runningTests, setRunningTests] = useState<boolean>(false);
  const [testReport, setTestReport] = useState<any>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchKeyWallet = async (mode = environmentMode) => {
    setLoadingKeys(true);
    try {
      const [resKeys, resAudits] = await Promise.all([
        authFetch(`/api/admin/key-wallet?mode=${mode}`),
        authFetch(`/api/admin/key-wallet/audit-logs?mode=${mode}`)
      ]);
      const data = await safeParseJson(resKeys);
      if (data) setKeys(data.keys || []);
      
      const auditData = await safeParseJson(resAudits);
      if (auditData) setKeyAuditLogs(auditData.logs || []);
    } catch (e) {
      console.error("Failed to fetch App Key Wallet data", e);
    } finally {
      setLoadingKeys(false);
    }
  };

  const fetchRevenueData = async (mode = environmentMode) => {
    setLoadingRevenue(true);
    try {
      const [resRev, resLedger, resRenewals, resTarget] = await Promise.all([
        authFetch(`/api/admin/revenue-command-center?mode=${mode}`),
        authFetch(`/api/admin/revenue-ledger?mode=${mode}`),
        authFetch(`/api/admin/renewals?mode=${mode}`),
        authFetch('/api/admin/revenue/target', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetUSD: selectedTargetUSD, dataMode: mode })
        })
      ]);

      const dRev = await safeParseJson(resRev);
      if (dRev) setRevenueMetrics(dRev.metrics);

      const dLedger = await safeParseJson(resLedger);
      if (dLedger) setLedgerEntries(dLedger.entries || []);

      const dRenewals = await safeParseJson(resRenewals);
      if (dRenewals) setRenewals(dRenewals.renewals || []);

      const dTarget = await safeParseJson(resTarget);
      if (dTarget) setDailyTarget(dTarget.target);
    } catch (e) {
      console.error("Failed to fetch Revenue Engine data", e);
    } finally {
      setLoadingRevenue(false);
    }
  };

  useEffect(() => {
    fetchKeyWallet(environmentMode);
    fetchRevenueData(environmentMode);
  }, [selectedTargetUSD, environmentMode]);

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/key-wallet/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newKeyForm,
          createdBy: user?.email || 'admin',
          dataMode: environmentMode
        })
      });
      if (res.ok) {
        showToast(`Key credential added securely to ${environmentMode} environment.`);
        setShowAddKeyModal(false);
        setNewKeyForm({ providerId: 'google_gemini', providerName: 'Google Gemini AI', category: 'AI', secretKey: '' });
        fetchKeyWallet();
      } else {
        showToast("Failed to add key credential.");
      }
    } catch (err) {
      showToast("Error adding key credential.");
    }
  };

  const handleValidateKey = async (id: string) => {
    try {
      const res = await authFetch('/api/admin/key-wallet/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, performedBy: user?.email || 'admin', dataMode: environmentMode })
      });
      if (res.ok) {
        const d = await res.json();
        showToast(`Validation Result [${environmentMode}]: ${d.validationResult}`);
        fetchKeyWallet();
      }
    } catch (err) {
      showToast("Validation failed.");
    }
  };

  const handleRotateKey = async (id: string) => {
    if (!rotateSecret) return;
    try {
      const res = await authFetch('/api/admin/key-wallet/rotate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, newSecretKey: rotateSecret, performedBy: user?.email || 'admin', dataMode: environmentMode })
      });
      if (res.ok) {
        showToast(`Key rotated successfully in ${environmentMode}. Version incremented.`);
        setRotatingKeyId(null);
        setRotateSecret('');
        fetchKeyWallet();
      }
    } catch (err) {
      showToast("Key rotation failed.");
    }
  };

  const handleRevokeKey = async (id: string) => {
    if (!window.confirm(`Are you sure you want to revoke this API credential in ${environmentMode}?`)) return;
    try {
      const res = await authFetch('/api/admin/key-wallet/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, performedBy: user?.email || 'admin', dataMode: environmentMode })
      });
      if (res.ok) {
        showToast(`Key credential revoked in ${environmentMode}.`);
        fetchKeyWallet();
      }
    } catch (err) {
      showToast("Key revocation failed.");
    }
  };

  const runIsolationTests = async () => {
    setRunningTests(true);
    try {
      const res = await authFetch('/api/admin/environment-isolation-tests');
      if (res.ok) {
        const data = await res.json();
        setTestReport(data);
        showToast(data.allPassed ? "All Environment Isolation Tests Passed! ✅" : "Environment Isolation Warning ⚠️");
      }
    } catch (err) {
      showToast("Failed to execute isolation tests.");
    } finally {
      setRunningTests(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 text-white font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-black to-slate-900 p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="px-3 py-1 bg-cyan/10 border border-cyan/30 text-cyan text-[10px] font-mono font-bold uppercase tracking-widest rounded-full flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-cyan" /> SUPER ADMIN CONTROL CENTER
            </span>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold uppercase rounded-full">
              AES-256-GCM ACTIVE
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white">NEXGEN ADMIN CONTROL CENTER™</h1>
          <p className="text-xs text-white/50 font-mono">Centralized Governance, App Key Wallet, Revenue Ledger & Subscription Engine</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Environment Mode Switcher */}
          <div className="flex items-center bg-black/60 border border-white/10 rounded-2xl p-1 gap-1">
            <button
              onClick={() => setEnvironmentMode('LIVE')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                environmentMode === 'LIVE'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              🟢 LIVE
            </button>
            <button
              onClick={() => setEnvironmentMode('DEMO')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                environmentMode === 'DEMO'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              🟡 DEMO SIMULATOR
            </button>
          </div>

          <button
            onClick={runIsolationTests}
            disabled={runningTests}
            className="p-2.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-xl text-purple-300 hover:text-white transition-all flex items-center gap-2 text-xs font-mono font-bold"
          >
            <Zap className={`w-4 h-4 ${runningTests ? 'animate-spin' : ''}`} /> Verify Isolation
          </button>

          <button 
            onClick={() => { fetchKeyWallet(environmentMode); fetchRevenueData(environmentMode); }}
            className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 hover:text-white transition-all flex items-center gap-2 text-xs font-mono"
          >
            <RefreshCw className={`w-4 h-4 ${(loadingKeys || loadingRevenue) ? 'animate-spin' : ''}`} /> Refresh State
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-2xl flex items-center justify-between shadow-lg text-sm font-mono animate-fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-white/50 hover:text-white text-xs">✕</button>
        </div>
      )}

      {/* Test Report Modal / Card */}
      {testReport && (
        <div className="bg-slate-900 border border-purple-500/30 p-5 rounded-2xl space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-purple-400 font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> ENVIRONMENT ISOLATION AUDIT REPORT
            </span>
            <span className={`px-2 py-0.5 rounded-full font-bold uppercase ${testReport.allPassed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
              {testReport.allPassed ? 'VERIFIED PASSED ✅' : 'FAILURES DETECTED ⚠️'}
            </span>
          </div>
          <div className="space-y-2">
            {testReport.results?.map((res: any, idx: number) => (
              <div key={idx} className="bg-black/40 p-3 rounded-xl border border-white/5 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-white/90">{res.testName}</div>
                  <div className="text-white/60 text-[11px] mt-0.5">{res.details}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${res.passed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                  {res.passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Revenue Command Center Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-white/10 p-5 rounded-2xl shadow-xl space-y-1">
          <div className="text-white/50 text-xs font-mono uppercase tracking-wider flex items-center justify-between">
            <span>Authoritative Live MRR</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            ${revenueMetrics?.streamA_Platform?.mrrUSD ? (revenueMetrics.streamA_Platform.mrrUSD / 100).toFixed(2) : '0.00'}
          </div>
          <p className="text-[10px] text-white/40 font-mono">Recurring Revenue ({environmentMode})</p>
        </div>

        <div className="bg-slate-900/80 border border-white/10 p-5 rounded-2xl shadow-xl space-y-1">
          <div className="text-white/50 text-xs font-mono uppercase tracking-wider flex items-center justify-between">
            <span>Ledger Settled Revenue</span>
            <TrendingUp className="w-4 h-4 text-cyan" />
          </div>
          <div className="text-2xl font-black text-cyan font-mono">
            ${revenueMetrics?.ledgerTotalReceivedUSD ? (revenueMetrics.ledgerTotalReceivedUSD / 100).toFixed(2) : '0.00'}
          </div>
          <p className="text-[10px] text-white/40 font-mono">Webhooks Audited ({environmentMode})</p>
        </div>

        <div className="bg-slate-900/80 border border-white/10 p-5 rounded-2xl shadow-xl space-y-1">
          <div className="text-white/50 text-xs font-mono uppercase tracking-wider flex items-center justify-between">
            <span>Active Paid Subscriptions</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-400 font-mono">
            {revenueMetrics?.streamA_Platform?.activeSubscriptionsCount || 0}
          </div>
          <p className="text-[10px] text-white/40 font-mono">Paying Customers ({environmentMode})</p>
        </div>

        <div className="bg-slate-900/80 border border-white/10 p-5 rounded-2xl shadow-xl space-y-1">
          <div className="text-white/50 text-xs font-mono uppercase tracking-wider flex items-center justify-between">
            <span>Daily $100 Target Engine</span>
            <Server className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {dailyTarget ? `${dailyTarget.percentageAchieved.toFixed(1)}%` : '0%'}
          </div>
          <p className="text-[10px] text-white/40 font-mono">
            ${dailyTarget?.achievedUSD ? (dailyTarget.achievedUSD / 100).toFixed(2) : '0.00'} / ${selectedTargetUSD} Target
          </p>
        </div>
      </div>

      {/* Target Selector Bar */}
      <div className="bg-black/40 border border-white/10 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-2 text-white/70">
          <DollarSign className="w-4 h-4 text-amber-400" />
          <span>Supreme Revenue Executor Daily Target Pace:</span>
        </div>
        <div className="flex items-center gap-2">
          {[100, 250, 500, 1000].map(amt => (
            <button
              key={amt}
              onClick={() => setSelectedTargetUSD(amt)}
              className={`px-3 py-1.5 rounded-xl border text-xs transition-all font-bold ${
                selectedTargetUSD === amt 
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-sm' 
                  : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
              }`}
            >
              ${amt}/hr Pace
            </button>
          ))}
        </div>
      </div>

      {/* APP KEY WALLET SECTION */}
      <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-cyan uppercase font-bold">
              <Key className="w-4 h-4" /> App Key Wallet & Encryption Vault
            </div>
            <h2 className="text-xl font-bold text-white mt-1">Encrypted Credential Storage [{environmentMode}]</h2>
            <p className="text-xs text-white/50 font-mono">All secrets stored with AES-256-GCM authenticated hardware-level encryption.</p>
          </div>
          <button
            onClick={() => setShowAddKeyModal(true)}
            className="px-4 py-2.5 bg-cyan hover:bg-cyan/90 text-black font-bold rounded-xl flex items-center gap-2 text-xs transition-all shadow-lg"
          >
            <Plus className="w-4 h-4" /> Add Key Credential
          </button>
        </div>

        {/* Keys Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-white/50 uppercase">
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Masked Secret</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-white/40">
                    No credentials stored in {environmentMode} App Key Wallet.
                  </td>
                </tr>
              ) : (
                keys.map((k) => (
                  <tr key={k.id} className="hover:bg-white/5 transition-all">
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-cyan" />
                      {k.providerName}
                    </td>
                    <td className="py-3 px-4 text-white/70">
                      <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded-md text-[10px]">
                        {k.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-cyan/90 font-mono">{k.maskedValue}</td>
                    <td className="py-3 px-4 text-white/70">v{k.keyVersion}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        k.dataMode === 'LIVE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {k.dataMode}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        k.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {k.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleValidateKey(k.id)}
                          className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-[10px]"
                          title="Validate Credential"
                        >
                          Validate
                        </button>
                        <button
                          onClick={() => setRotatingKeyId(rotatingKeyId === k.id ? null : k.id)}
                          className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg text-[10px]"
                          title="Rotate Secret"
                        >
                          Rotate
                        </button>
                        <button
                          onClick={() => handleRevokeKey(k.id)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-[10px]"
                          title="Revoke Credential"
                        >
                          Revoke
                        </button>
                      </div>

                      {/* Rotate Input Inline */}
                      {rotatingKeyId === k.id && (
                        <div className="mt-2 flex items-center gap-2 bg-black/60 p-2 rounded-xl border border-white/10">
                          <input
                            type="password"
                            placeholder="New Secret Key..."
                            value={rotateSecret}
                            onChange={(e) => setRotateSecret(e.target.value)}
                            className="bg-slate-800 border border-white/20 px-2 py-1 rounded text-xs text-white focus:outline-none focus:border-cyan w-full"
                          />
                          <button
                            onClick={() => handleRotateKey(k.id)}
                            className="px-2 py-1 bg-amber-500 text-black font-bold text-[10px] rounded"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Audit Trail Preview */}
        <div className="border-t border-white/10 pt-4 space-y-2">
          <div className="text-xs font-mono text-white/50 uppercase font-bold flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-white/70" /> Key Wallet Audit Logs [{environmentMode}]
          </div>
          <div className="bg-black/50 rounded-2xl border border-white/5 p-3 max-h-40 overflow-y-auto space-y-1 font-mono text-[11px]">
            {keyAuditLogs.length === 0 ? (
              <div className="text-white/40 italic">No audit trail entries for {environmentMode}.</div>
            ) : (
              keyAuditLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-center justify-between text-white/70 border-b border-white/5 py-1">
                  <div className="flex items-center gap-2">
                    <span className="text-cyan font-bold">[{log.action}]</span>
                    <span>{log.providerName} (v{log.keyVersion})</span>
                  </div>
                  <div className="text-white/40 text-[10px]">
                    By {log.performedBy} at {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Key Modal */}
      {showAddKeyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-cyan/40 p-6 rounded-3xl max-w-md w-full space-y-4 font-sans text-white shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Lock className="w-5 h-5 text-cyan" /> Add Encrypted Key [{environmentMode}]
              </h3>
              <button onClick={() => setShowAddKeyModal(false)} className="text-white/50 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddKey} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-white/70 mb-1">Provider ID</label>
                <input
                  type="text"
                  required
                  value={newKeyForm.providerId}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, providerId: e.target.value })}
                  placeholder="e.g. google_gemini"
                  className="w-full bg-black/60 border border-white/20 p-2.5 rounded-xl text-white focus:outline-none focus:border-cyan"
                />
              </div>

              <div>
                <label className="block text-white/70 mb-1">Provider Name</label>
                <input
                  type="text"
                  required
                  value={newKeyForm.providerName}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, providerName: e.target.value })}
                  placeholder="e.g. Google Gemini AI"
                  className="w-full bg-black/60 border border-white/20 p-2.5 rounded-xl text-white focus:outline-none focus:border-cyan"
                />
              </div>

              <div>
                <label className="block text-white/70 mb-1">Category</label>
                <select
                  value={newKeyForm.category}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, category: e.target.value as any })}
                  className="w-full bg-black/60 border border-white/20 p-2.5 rounded-xl text-white focus:outline-none focus:border-cyan"
                >
                  <option value="AI">AI Platform</option>
                  <option value="DATA">Data Integration</option>
                  <option value="COMMUNICATION">Communication Service</option>
                  <option value="BUSINESS">Business Engine</option>
                </select>
              </div>

              <div>
                <label className="block text-white/70 mb-1">Secret Key / API Token</label>
                <input
                  type="password"
                  required
                  value={newKeyForm.secretKey}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, secretKey: e.target.value })}
                  placeholder="Secret key string..."
                  className="w-full bg-black/60 border border-white/20 p-2.5 rounded-xl text-white focus:outline-none focus:border-cyan"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddKeyModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-white/70"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan text-black font-bold rounded-xl hover:bg-cyan/90"
                >
                  Encrypt & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
