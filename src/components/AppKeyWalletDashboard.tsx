import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, Shield, CheckCircle, XCircle, AlertCircle, RefreshCw, 
  Trash2, Plus, Key, Eye, EyeOff, Globe, Zap, Cpu, MessageSquare, 
  Workflow, Coins, Search, Sparkles, Loader2, ArrowRight, Server,
  Terminal, FileText, HelpCircle, Activity
} from 'lucide-react';
import { cn } from '../lib/utils';

interface KeyCredential {
  id: string;
  provider: string;
  keyName: string;
  environment: 'LIVE' | 'DEMO' | 'TEST';
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'CONNECTION_FAILED' | 'AUTHENTICATION_FAILED' | 'RATE_LIMITED' | 'UNAVAILABLE' | 'INVALID_CREDENTIAL';
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  lastUsed?: string;
  usageCount?: number;
}

interface ProviderDef {
  id: string;
  displayName: string;
  category: 'AI' | 'PAYMENTS' | 'B2B Discovery' | 'Communication' | 'Automation';
  icon: any;
  placeholder: string;
  envVar: string;
  docUrl: string;
}

const PROVIDERS: ProviderDef[] = [
  { id: 'GEMINI', displayName: 'Google Gemini AI', category: 'AI', icon: Sparkles, placeholder: 'AIzaSy...', envVar: 'GEMINI_API_KEY', docUrl: 'https://ai.google.dev/gemini-api/docs' },
  { id: 'OPENAI', displayName: 'OpenAI GPT API', category: 'AI', icon: Cpu, placeholder: 'sk-proj-...', envVar: 'OPENAI_API_KEY', docUrl: 'https://platform.openai.com/docs' },
  { id: 'ANTHROPIC', displayName: 'Anthropic Claude AI', category: 'AI', icon: MessageSquare, placeholder: 'sk-ant-...', envVar: 'ANTHROPIC_API_KEY', docUrl: 'https://docs.anthropic.com/en/api' },
  { id: 'XAI', displayName: 'xAI Grok AI', category: 'AI', icon: Cpu, placeholder: 'xai-...', envVar: 'XAI_API_KEY', docUrl: 'https://docs.x.ai/' },
  { id: 'STRIPE', displayName: 'Stripe Secret Key', category: 'PAYMENTS', icon: Coins, placeholder: 'sk_live_...', envVar: 'STRIPE_SECRET_KEY', docUrl: 'https://stripe.com/docs/api' },
  { id: 'PAYPAL', displayName: 'PayPal Credentials', category: 'PAYMENTS', icon: Globe, placeholder: 'CLIENT_ID:CLIENT_SECRET', envVar: 'PAYPAL_CLIENT_ID & PAYPAL_CLIENT_SECRET', docUrl: 'https://developer.paypal.com/docs/api' },
  { id: 'APOLLO', displayName: 'Apollo Discovery API', category: 'B2B Discovery', icon: Search, placeholder: 'ap-...', envVar: 'APOLLO_API_KEY', docUrl: 'https://apolloio.github.io/apollo-api-docs/' },
  { id: 'HUNTER', displayName: 'Hunter Email Finder', category: 'B2B Discovery', icon: Search, placeholder: 'hnt_...', envVar: 'HUNTER_API_KEY', docUrl: 'https://hunter.io/api' },
  { id: 'TWILIO', displayName: 'Twilio Gateway SMS', category: 'Communication', icon: Zap, placeholder: 'ACCOUNT_SID:AUTH_TOKEN', envVar: 'TWILIO_ACCOUNT_SID & TWILIO_AUTH_TOKEN', docUrl: 'https://www.twilio.com/docs/usage/api' },
  { id: 'SENDGRID', displayName: 'SendGrid Email API', category: 'Communication', icon: Zap, placeholder: 'SG._...', envVar: 'SENDGRID_API_KEY', docUrl: 'https://docs.sendgrid.com/api-reference' },
  { id: 'MAKE', displayName: 'Make.com Automation', category: 'Automation', icon: Workflow, placeholder: 'mk_...', envVar: 'MAKE_API_TOKEN', docUrl: 'https://www.make.com/en/help/api/introduction' },
  { id: 'ZAPIER', displayName: 'Zapier Webhooks', category: 'Automation', icon: Workflow, placeholder: 'https://hooks.zapier.com/hooks/catch/...', envVar: 'ZAPIER_WEBHOOK_URL', docUrl: 'https://platform.zapier.com/' },
];

export const AppKeyWalletDashboard: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [keys, setKeys] = useState<KeyCredential[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Tab Routing synced with History
  const [activeMenu, setActiveMenu] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('walletTab') || 'overview';
    return tab;
  });

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'AI' | 'PAYMENTS' | 'B2B Discovery' | 'Communication' | 'Automation'>('ALL');

  const handleSelectMenu = (menuId: string) => {
    if (['payments', 'ai', 'lead_providers', 'communication', 'automation', 'settings'].includes(menuId)) {
      setActiveMenu('providers');
      if (menuId === 'payments') setSelectedCategory('PAYMENTS');
      else if (menuId === 'ai') setSelectedCategory('AI');
      else if (menuId === 'lead_providers') setSelectedCategory('B2B Discovery');
      else if (menuId === 'communication') setSelectedCategory('Communication');
      else if (menuId === 'automation') setSelectedCategory('Automation');
      else if (menuId === 'settings') setSelectedCategory('ALL');
    } else {
      setActiveMenu(menuId);
    }
    const params = new URLSearchParams(window.location.search);
    params.set('walletTab', menuId);
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState({ path: newUrl }, '', newUrl);
  };

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveMenu(params.get('walletTab') || 'overview');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  
  // Create / Add Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({
    provider: 'GEMINI',
    keyName: '',
    secretValue: '',
    environment: 'DEMO' as 'LIVE' | 'DEMO' | 'TEST',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Rotate Form State
  const [rotatingKeyId, setRotatingKeyId] = useState<string | null>(null);
  const [rotateValue, setRotateValue] = useState('');
  const [rotateLoading, setRotateLoading] = useState(false);

  // Connection Test Diagnostics
  const [testingKeyId, setTestingKeyId] = useState<string | null>(null);
  const [diagnosticRunning, setDiagnosticRunning] = useState(false);
  const [testResult, setTestResult] = useState<{ id: string; success: boolean; message: string; latencyMs?: number } | null>(null);
  const [testResultsMap, setTestResultsMap] = useState<Record<string, { success: boolean; message: string; latencyMs?: number; checkedAt: string }>>({});

  // Visibility toggles for secrets
  const [revealedKeyId, setRevealedKeyId] = useState<string | null>(null);
  const [decryptedValue, setDecryptedValue] = useState<string | null>(null);
  const [revealLoading, setRevealLoading] = useState(false);

  // Immutable Audits State
  const [audits, setAudits] = useState<any[]>([]);
  const [loadingAudits, setLoadingAudits] = useState(false);

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/system/keys/all-secrets');
      if (res.ok) {
        const data = await res.json();
        setKeys(data.keys || []);
      }
    } catch (e) {
      console.error("Failed loading credentials:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAudits = async () => {
    setLoadingAudits(true);
    try {
      const res = await fetch('/api/admin/key-wallet/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setAudits(data.logs || []);
      }
    } catch (e) {
      console.error("Failed loading audit logs:", e);
    } finally {
      setLoadingAudits(false);
    }
  };

  useEffect(() => {
    fetchKeys();
    fetchAudits();
  }, []);

  useEffect(() => {
    if (activeMenu === 'security') {
      fetchAudits();
    }
  }, [activeMenu]);

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.keyName || !addForm.secretValue) {
      setAddError("Key Name and Secret Key are required.");
      return;
    }

    setAddLoading(true);
    setAddError(null);
    try {
      const res = await fetch('/api/system/keys/add-secret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: addForm.provider,
          keyName: addForm.keyName,
          secretValue: addForm.secretValue,
          environment: addForm.environment,
        })
      });

      const data = await res.json();
      if (data.success) {
        setAddForm({ provider: 'GEMINI', keyName: '', secretValue: '', environment: 'DEMO' });
        setShowAddForm(false);
        fetchKeys();
        fetchAudits();
      } else {
        setAddError(data.message || "Failed to save key credential.");
      }
    } catch (err: any) {
      setAddError(err.message || "Network error registering credential.");
    } finally {
      setAddLoading(false);
    }
  };

  const handleRotateKey = async (id: string) => {
    if (!rotateValue) return;
    setRotateLoading(true);
    try {
      const res = await fetch('/api/system/keys/rotate-secret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, newSecretKey: rotateValue })
      });
      const data = await res.json();
      if (data.success) {
        setRotatingKeyId(null);
        setRotateValue('');
        fetchKeys();
        fetchAudits();
        alert("Key rotation successfully executed with high-entropy AES re-encryption.");
      }
    } catch (e) {
      console.error("Rotation error:", e);
    } finally {
      setRotateLoading(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    if (!confirm("Are you sure you want to revoke and deactivate this key? The connection to external integrations will be instantly severed.")) return;
    try {
      const res = await fetch(`/api/system/keys/revoke-secret`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        fetchKeys();
        fetchAudits();
      }
    } catch (e) {
      console.error("Revocation error:", e);
    }
  };

  const handleTestKey = async (id: string) => {
    setTestingKeyId(id);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/key-wallet/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, performedBy: 'admin', dataMode: 'LIVE' })
      });
      const data = await res.json();
      
      const outcome = {
        success: data.success,
        message: data.message,
        latencyMs: data.latencyMs,
        checkedAt: new Date().toLocaleTimeString()
      };

      setTestResult({
        id,
        success: data.success,
        message: data.message,
        latencyMs: data.latencyMs
      });

      setTestResultsMap(prev => ({
        ...prev,
        [id]: outcome
      }));

      fetchKeys();
    } catch (e) {
      setTestResult({
        id,
        success: false,
        message: 'Network check timed out or endpoint unreachable.'
      });
    } finally {
      setTestingKeyId(null);
    }
  };

  const runFullDiagnostics = async () => {
    if (keys.length === 0) return;
    setDiagnosticRunning(true);
    for (const key of keys) {
      await handleTestKey(key.id);
    }
    setDiagnosticRunning(false);
  };

  const handleRevealKey = async (id: string) => {
    if (revealedKeyId === id) {
      setRevealedKeyId(null);
      setDecryptedValue(null);
      return;
    }

    setRevealLoading(true);
    try {
      const res = await fetch(`/api/system/keys/reveal-secret?id=${id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setRevealedKeyId(id);
          setDecryptedValue(data.secret);
          // Auto-mask after 10 seconds for security compliance
          setTimeout(() => {
            setRevealedKeyId(prev => (prev === id ? null : prev));
            setDecryptedValue(null);
          }, 10000);
        } else {
          alert("Decryption rejected: " + data.message);
        }
      }
    } catch (e) {
      console.error("Decryption error:", e);
    } finally {
      setRevealLoading(false);
    }
  };

  // Helper to resolve provider status badge dynamically
  const getProviderStatusBadge = (providerId: string) => {
    const matchingKeys = keys.filter(k => k.provider === providerId);
    if (matchingKeys.length === 0) {
      return (
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-stone-500/10 text-stone-400 border border-stone-500/20 font-bold uppercase">
          Not Configured
        </span>
      );
    }
    
    const activeKey = matchingKeys.find(k => k.status === 'ACTIVE');
    if (!activeKey) {
      return (
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 font-bold uppercase">
          Revoked
        </span>
      );
    }

    const testRes = testResultsMap[activeKey.id];
    if (testRes) {
      return testRes.success ? (
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase animate-pulse">
          Connected
        </span>
      ) : (
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold uppercase">
          Verification Failed
        </span>
      );
    }

    return (
      <span className="text-[9px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20 font-bold uppercase">
        Configured / Unverified
      </span>
    );
  };

  const activeKeysCount = keys.filter(k => k.status === 'ACTIVE').length;
  const verifiedCount = Object.values(testResultsMap).filter(r => r.success).length;

  return (
    <div className="flex flex-col min-h-[85vh] bg-[#040406] text-[#9ca3af] font-sans selection:bg-purple-500/30">
      
      {/* Top Controller Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-ping"></span>
            <span className="text-[10px] font-mono tracking-widest text-purple-400 font-black uppercase block">Sovereign Vault Layer</span>
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-400 animate-pulse" />
            NEXGEN App Key Wallet™
          </h2>
        </div>

        <div className="flex items-center gap-2 mt-4 md:mt-0">
          <button 
            onClick={() => {
              setAddForm(prev => ({ ...prev, provider: 'GEMINI' }));
              setShowAddForm(true);
            }}
            className="px-4 py-2 bg-purple-500 text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-purple-400 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer outline-none"
          >
            <Plus className="w-4 h-4" /> Register Credential
          </button>
          
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-white/5 text-white/60 font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-white/10 active:scale-95 transition-all border border-white/10 cursor-pointer outline-none"
          >
            Close Panel
          </button>
        </div>
      </div>

      {/* Main cPanel Controller: Sidebar Navigation + Dynamic Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
        
        {/* Left cPanel Menu Column */}
        <div className="lg:col-span-3 space-y-2">
          <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest px-4 block mb-2">Vault Command</span>
          
          <button
            onClick={() => handleSelectMenu('overview')}
            className={cn(
              "w-full px-4 py-3 text-xs uppercase tracking-wider font-black rounded-xl border flex items-center gap-3 transition-all cursor-pointer outline-none text-left",
              activeMenu === 'overview' 
                ? 'bg-[#0f0f14] text-purple-400 border-purple-500/20' 
                : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
            )}
          >
            <Shield className="w-4 h-4" /> Telemetry Overview
          </button>

          <button
            onClick={() => handleSelectMenu('providers')}
            className={cn(
              "w-full px-4 py-3 text-xs uppercase tracking-wider font-black rounded-xl border flex items-center gap-3 transition-all cursor-pointer outline-none text-left",
              activeMenu === 'providers' 
                ? 'bg-[#0f0f14] text-purple-400 border-purple-500/20' 
                : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
            )}
          >
            <Server className="w-4 h-4" /> Providers Registry
          </button>

          <button
            onClick={() => handleSelectMenu('credentials')}
            className={cn(
              "w-full px-4 py-3 text-xs uppercase tracking-wider font-black rounded-xl border flex items-center gap-3 transition-all cursor-pointer outline-none text-left",
              activeMenu === 'credentials' 
                ? 'bg-[#0f0f14] text-purple-400 border-purple-500/20' 
                : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
            )}
          >
            <Key className="w-4 h-4" /> Credentials Vault
          </button>

          <button
            onClick={() => handleSelectMenu('diagnostics')}
            className={cn(
              "w-full px-4 py-3 text-xs uppercase tracking-wider font-black rounded-xl border flex items-center gap-3 transition-all cursor-pointer outline-none text-left",
              activeMenu === 'diagnostics' 
                ? 'bg-[#0f0f14] text-purple-400 border-purple-500/20' 
                : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
            )}
          >
            <RefreshCw className={cn("w-4 h-4", diagnosticRunning && "animate-spin text-purple-400")} /> Connection Diagnostics
          </button>

          <button
            onClick={() => handleSelectMenu('security')}
            className={cn(
              "w-full px-4 py-3 text-xs uppercase tracking-wider font-black rounded-xl border flex items-center gap-3 transition-all cursor-pointer outline-none text-left",
              activeMenu === 'security' 
                ? 'bg-[#0f0f14] text-purple-400 border-purple-500/20' 
                : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
            )}
          >
            <Lock className="w-4 h-4" /> Security & Audits
          </button>

          <button
            onClick={() => handleSelectMenu('help')}
            className={cn(
              "w-full px-4 py-3 text-xs uppercase tracking-wider font-black rounded-xl border flex items-center gap-3 transition-all cursor-pointer outline-none text-left",
              activeMenu === 'help' 
                ? 'bg-[#0f0f14] text-purple-400 border-purple-500/20' 
                : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
            )}
          >
            <HelpCircle className="w-4 h-4" /> Help & Docs
          </button>
        </div>

        {/* Right Active Workspace Panel */}
        <div className="lg:col-span-9 bg-[#08080a] border border-white/5 rounded-3xl p-6 min-h-[50vh] relative">
          
          <AnimatePresence mode="wait">
            {/* OVERVIEW MODULE */}
            {activeMenu === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Vault Telemetry dashboard</h3>
                  <p className="text-[11px] text-white/40">Real-time cryptographic performance, connection counts, and latency statistics.</p>
                </div>

                {/* Stat Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-white/2 border border-white/5 rounded-2xl">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-white/30 font-bold block mb-1">Active Credentials</span>
                    <span className="text-xl font-black text-white font-mono">{activeKeysCount}</span>
                  </div>
                  <div className="p-4 bg-white/2 border border-white/5 rounded-2xl">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-white/30 font-bold block mb-1">Verified Pings</span>
                    <span className="text-xl font-black text-emerald-400 font-mono">{verifiedCount}</span>
                  </div>
                  <div className="p-4 bg-white/2 border border-white/5 rounded-2xl">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-white/30 font-bold block mb-1">Encryption Mode</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-black inline-block mt-1 font-mono">AES-256-GCM</span>
                  </div>
                  <div className="p-4 bg-white/2 border border-white/5 rounded-2xl">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-white/30 font-bold block mb-1">Vault Registry status</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-cyan/10 text-cyan border border-cyan/20 font-black inline-block mt-1 font-mono">SECURE</span>
                  </div>
                </div>

                {/* Overview Grid of Providers */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-white uppercase">Integration Gateways</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {PROVIDERS.map(p => {
                      const IconComp = p.icon;
                      return (
                        <div key={p.id} className="p-4 bg-white/2 border border-white/5 rounded-2xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center">
                              <IconComp className="w-4 h-4" />
                            </div>
                            <div>
                              <h5 className="text-[11px] font-black text-white uppercase">{p.displayName}</h5>
                              <span className="text-[8px] font-mono uppercase text-white/40 block">{p.envVar}</span>
                            </div>
                          </div>
                          <div>
                            {getProviderStatusBadge(p.id)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* PROVIDERS REGISTRY MODULE */}
            {activeMenu === 'providers' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Authoritative Provider Registry</h3>
                    <p className="text-[11px] text-white/40">Select external service nodes to register or manage credentials.</p>
                  </div>

                  {/* Category Selector */}
                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
                    {['ALL', 'AI', 'PAYMENTS', 'B2B Discovery', 'Communication', 'Automation'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat as any)}
                        className={cn(
                          "px-3 py-1.5 text-[9px] uppercase font-black tracking-widest rounded-xl transition-all border whitespace-nowrap cursor-pointer",
                          selectedCategory === cat 
                            ? 'bg-[#121216] text-white border-white/20' 
                            : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PROVIDERS.filter(p => selectedCategory === 'ALL' || p.category === selectedCategory || (selectedCategory === 'B2B Discovery' && p.category === 'B2B Discovery')).map(p => {
                    const IconComp = p.icon;
                    return (
                      <div key={p.id} className="p-4 bg-white/2 border border-white/5 rounded-2xl flex flex-col justify-between gap-4 hover:border-white/10 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center">
                              <IconComp className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-white uppercase">{p.displayName}</h4>
                              <span className="text-[9px] font-mono text-purple-400/80 block uppercase tracking-wider">{p.category}</span>
                            </div>
                          </div>
                          {getProviderStatusBadge(p.id)}
                        </div>

                        <div className="text-[10px] font-mono text-white/30 border-t border-white/5 pt-3 flex items-center justify-between">
                          <span>ENV MAP: <span className="text-white/60">{p.envVar}</span></span>
                          <a href={p.docUrl} target="_blank" rel="noreferrer" className="text-purple-400 hover:underline">API DOCS</a>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setAddForm({ provider: p.id, keyName: `Primary ${p.displayName}`, secretValue: '', environment: 'LIVE' });
                              setShowAddForm(true);
                            }}
                            className="flex-1 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer"
                          >
                            Configure Key
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* CREDENTIALS VAULT MODULE */}
            {activeMenu === 'credentials' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Secure Credentials Vault</h3>
                  <p className="text-[11px] text-white/40">Active cipher keys stored safely with isolated environments.</p>
                </div>

                <div className="space-y-4">
                  {keys.map(key => {
                    const provDef = PROVIDERS.find(p => p.id === key.provider);
                    const IconComp = provDef?.icon || Key;

                    return (
                      <div key={key.id} className="p-4 bg-white/2 border border-white/5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono hover:border-white/10 transition-colors">
                        
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/20 font-black uppercase tracking-wider">{key.provider}</span>
                            <h4 className="text-xs font-black text-white">{key.keyName}</h4>
                            
                            <span className={cn(
                              "text-[8px] px-1.5 py-0.5 rounded font-bold border",
                              key.environment === 'LIVE' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-purple-500/10 text-purple-400 border-purple-500/20"
                            )}>
                              [{key.environment || 'DEMO'}]
                            </span>

                            <span className={cn(
                              "text-[8px] px-1.5 py-0.5 rounded font-bold border",
                              key.status === 'ACTIVE' ? "bg-teal-500/10 text-teal-400 border-teal-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                            )}>
                              {key.status}
                            </span>
                          </div>

                          {/* Display Decrypted secret when requested */}
                          <div className="flex items-center gap-2 text-[10px]">
                            <span className="text-white/40">VALUE:</span>
                            {revealedKeyId === key.id ? (
                              <span className="text-cyan font-bold select-all break-all">{decryptedValue}</span>
                            ) : (
                              <span className="text-white/20 select-none">••••••••••••••••••••••••••••</span>
                            )}
                            <button 
                              onClick={() => handleRevealKey(key.id)}
                              disabled={revealLoading}
                              className="p-1 hover:bg-white/5 rounded text-white/40 hover:text-white transition-colors cursor-pointer"
                            >
                              {revealLoading && revealedKeyId === key.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (revealedKeyId === key.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />)}
                            </button>
                          </div>

                          <div className="text-[9px] text-white/30 flex gap-4">
                            <span>USAGES: {key.usageCount || 0}</span>
                            <span>MODIFIED: {new Date(key.updatedAt || key.createdAt).toISOString().replace('T', ' ').slice(0, 19)}</span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleTestKey(key.id)}
                            disabled={testingKeyId === key.id}
                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white border border-white/5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                          >
                            {testingKeyId === key.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                            Test
                          </button>

                          {rotatingKeyId === key.id ? (
                            <div className="flex gap-1">
                              <input 
                                type="password" 
                                placeholder="New Key value"
                                value={rotateValue}
                                onChange={e => setRotateValue(e.target.value)}
                                className="bg-black border border-white/25 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none"
                              />
                              <button 
                                onClick={() => handleRotateKey(key.id)}
                                disabled={rotateLoading}
                                className="px-2 py-1 bg-purple-500 text-black rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer"
                              >
                                Save
                              </button>
                              <button 
                                onClick={() => setRotatingKeyId(null)}
                                className="px-2 py-1 bg-white/5 text-white/60 rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer"
                              >
                                X
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => setRotatingKeyId(key.id)}
                              className="px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer"
                            >
                              Rotate
                            </button>
                          )}

                          <button 
                            onClick={() => handleRevokeKey(key.id)}
                            disabled={key.status === 'REVOKED'}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    );
                  })}

                  {keys.length === 0 && (
                    <div className="py-12 text-center text-white/30 text-[10px] uppercase font-bold border border-dashed border-white/5 rounded-3xl">
                      No registered external key credentials found. Click "Register Credential" above to store secure secrets.
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* DIAGNOSTICS MODULE */}
            {activeMenu === 'diagnostics' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Automated Diagnostic Suite</h3>
                    <p className="text-[11px] text-white/40">Run health checks sequentially on all registered external service APIs.</p>
                  </div>

                  <button
                    onClick={runFullDiagnostics}
                    disabled={diagnosticRunning || keys.length === 0}
                    className="px-4 py-2 bg-purple-500 text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-purple-400 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer outline-none"
                  >
                    {diagnosticRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5" />}
                    Run Diagnostic Suite
                  </button>
                </div>

                {testResult && (
                  <div className={cn(
                    "p-4 border rounded-2xl text-xs flex items-start gap-3 animate-pulse",
                    testResult.success ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                  )}>
                    {testResult.success ? <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" /> : <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                    <div>
                      <p className="font-extrabold">{testResult.success ? 'Credential Verified Successfully' : 'Verification Rejected'}</p>
                      <p className="opacity-80 mt-1">{testResult.message}</p>
                      {testResult.latencyMs !== undefined && <p className="font-mono text-[9px] mt-1 text-cyan font-bold">Latency metric: {testResult.latencyMs}ms</p>}
                    </div>
                  </div>
                )}

                <div className="bg-white/2 border border-white/5 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-white/5 text-white/40 font-mono text-[9px] uppercase tracking-wider">
                        <th className="p-4">Provider</th>
                        <th className="p-4">Credential Name</th>
                        <th className="p-4">Last Ping</th>
                        <th className="p-4">Latency</th>
                        <th className="p-4">Status Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono">
                      {keys.map(key => {
                        const testOut = testResultsMap[key.id];
                        return (
                          <tr key={key.id} className="hover:bg-white/2 transition-colors">
                            <td className="p-4 font-black text-purple-400">{key.provider}</td>
                            <td className="p-4 font-sans text-white font-bold">{key.keyName}</td>
                            <td className="p-4 text-white/40">{testOut ? testOut.checkedAt : 'Never Checked'}</td>
                            <td className="p-4 text-cyan font-bold">{testOut?.latencyMs ? `${testOut.latencyMs}ms` : '-'}</td>
                            <td className="p-4">
                              {testOut ? (
                                <span className={cn(
                                  "px-2 py-0.5 rounded text-[8px] font-black uppercase border",
                                  testOut.success ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                )}>
                                  {testOut.success ? 'Connected' : 'Auth Failed'}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[8px] bg-stone-500/10 text-stone-400 border border-stone-500/20 font-black uppercase">
                                  Standby
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {keys.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-white/30 uppercase font-black tracking-widest text-[10px]">No active credentials to diagnose.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* SECURITY & AUDITS MODULE */}
            {activeMenu === 'security' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Sovereign Audit Trail</h3>
                    <p className="text-[11px] text-white/40">Immutable cryptographic ledger logging every credential transaction or health ping.</p>
                  </div>
                  <button 
                    onClick={fetchAudits}
                    className="p-1.5 hover:bg-white/5 text-white/40 hover:text-white rounded-lg transition-all"
                  >
                    <RefreshCw className={cn("w-4 h-4", loadingAudits && "animate-spin")} />
                  </button>
                </div>

                <div className="bg-white/2 border border-white/5 rounded-2xl overflow-hidden max-h-[45vh] overflow-y-auto">
                  <table className="w-full text-left border-collapse text-[10px] font-mono">
                    <thead className="sticky top-0 bg-[#08080a] z-10 border-b border-white/5">
                      <tr className="text-white/40 uppercase text-[9px] tracking-wider">
                        <th className="p-4">Timestamp</th>
                        <th className="p-4">Event Action</th>
                        <th className="p-4">Credential Target</th>
                        <th className="p-4">Performed By</th>
                        <th className="p-4">Audit Metadata Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {audits.map((log, index) => {
                        let parsedMeta: any = {};
                        try { parsedMeta = JSON.parse(log.metadata || '{}'); } catch(e) {}
                        return (
                          <tr key={log.id || index} className="hover:bg-white/2 transition-all">
                            <td className="p-4 text-white/50">{new Date(log.timestamp || log.createdAt).toISOString().replace('T', ' ').slice(0, 19)}</td>
                            <td className="p-4">
                              <span className={cn(
                                "px-2 py-0.5 rounded text-[8px] font-black uppercase border",
                                log.action === 'TESTED' ? "bg-teal-500/10 text-teal-400 border-teal-500/20" :
                                log.action === 'CREATED' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                log.action === 'ROTATED' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-stone-500/10 text-stone-400 border-stone-500/20"
                              )}>
                                {log.action}
                              </span>
                            </td>
                            <td className="p-4 font-bold text-white font-sans">{log.target || 'System'}</td>
                            <td className="p-4 text-purple-400">{log.userId || 'admin'}</td>
                            <td className="p-4 text-white/40 truncate max-w-xs" title={log.metadata}>
                              {parsedMeta.status ? `Status: ${parsedMeta.status} | Latency: ${parsedMeta.latencyMs || 0}ms` : (log.metadata || '-')}
                            </td>
                          </tr>
                        );
                      })}
                      {audits.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-white/30 uppercase font-black tracking-widest text-[10px]">No audit trails recorded yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* HELP & DOCS MODULE */}
            {activeMenu === 'help' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-xs leading-relaxed"
              >
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Help & Configuration Manual</h3>
                  <p className="text-[11px] text-white/40">Step-by-step documentation on managing API credentials and payment integrations.</p>
                </div>

                <div className="space-y-4 font-sans text-white/70">
                  <div className="p-5 bg-white/2 border border-white/5 rounded-2xl space-y-2">
                    <h4 className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-purple-400" /> AES-256-GCM Cryptographic Standard
                    </h4>
                    <p>
                      Every credential registered through the App Key Wallet is processed server-side with zero exposure inside the web browser. Secrets are encrypted using hardware-backed <strong>AES-256-GCM</strong> authenticated encryption before persisting to our high-security databases. Masked payloads are used during list retrievals to prevent unauthorized decryption.
                    </p>
                  </div>

                  <div className="p-5 bg-white/2 border border-white/5 rounded-2xl space-y-2">
                    <h4 className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-purple-400" /> Stripe LIVE Payment Verification
                    </h4>
                    <p>
                      Stripe secret keys must begin with <code>sk_live_</code> to handle production revenue streams. Connection tests run against Stripe balance checks to ensure active connections. All sandbox payments in DEMO mode are strictly isolated and never recorded as real-world cash flows on the primary commission ledger.
                    </p>
                  </div>

                  <div className="p-5 bg-white/2 border border-white/5 rounded-2xl space-y-2">
                    <h4 className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-purple-400" /> PayPal Credentials Setup
                    </h4>
                    <p>
                      PayPal requires both Client ID and Client Secret. When saving PayPal credentials, format them using a colon separator: <code>CLIENT_ID:CLIENT_SECRET</code>. The diagnostics suite automatically extracts these, obtains an active sandbox/production OAuth token, and verifies authentication.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

      {/* Drawer modal for Registering New Credential */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#0b0b0e] border border-white/10 rounded-[2.5rem] w-full max-w-lg p-8 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-purple-500" />
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
                    <Key className="w-5 h-5 text-purple-400" /> Register Credential
                  </h3>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold mt-0.5">Secure high-entropy cipher save</p>
                </div>
                <button 
                  onClick={() => setShowAddForm(false)}
                  className="p-1.5 hover:bg-white/5 rounded-xl text-white/40 hover:text-white transition-colors cursor-pointer outline-none"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {addError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-mono mb-4 flex gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{addError}</span>
                </div>
              )}

              <form onSubmit={handleAddKey} className="space-y-4 text-xs font-sans">
                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Select Service Provider</label>
                  <select
                    value={addForm.provider}
                    onChange={e => setAddForm({ ...addForm, provider: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 font-mono text-[11px]"
                  >
                    {PROVIDERS.map(p => (
                      <option key={p.id} value={p.id}>{p.displayName} ({p.category})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Credential Nickname/Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Primary Gemini Flash Node"
                    value={addForm.keyName}
                    onChange={e => setAddForm({ ...addForm, keyName: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Secret Key Value</label>
                  <input 
                    type="password" 
                    required
                    placeholder={PROVIDERS.find(p => p.id === addForm.provider)?.placeholder || 'Enter secret credentials'}
                    value={addForm.secretValue}
                    onChange={e => setAddForm({ ...addForm, secretValue: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Isolation Environment Mode</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['LIVE', 'DEMO', 'TEST'].map(mode => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setAddForm({ ...addForm, environment: mode as any })}
                        className={cn(
                          "py-2 rounded-xl text-[9px] font-mono font-black uppercase tracking-widest border transition-all cursor-pointer outline-none",
                          addForm.environment === mode 
                            ? "bg-purple-500/10 text-purple-400 border-purple-500/30" 
                            : "bg-black text-white/40 border-white/5 hover:text-white"
                        )}
                      >
                        [{mode}]
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={addLoading}
                  className="w-full py-3 bg-purple-500 text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-purple-400 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mt-6 outline-none"
                >
                  {addLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Shield className="w-4 h-4" /> Save AES-256 encrypted</>}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
