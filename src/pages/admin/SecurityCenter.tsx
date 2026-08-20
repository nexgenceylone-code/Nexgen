import React, { useState, useEffect } from 'react';

export default function SecurityCenter() {
  const [secrets, setSecrets] = useState([]);
  const [newSecret, setNewSecret] = useState({ provider: 'GEMINI', keyName: 'GEMINI_API_KEY', secretValue: '', environment: 'PRODUCTION' });
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testFeedback, setTestFeedback] = useState<{ id: string; success: boolean; message: string } | null>(null);

  useEffect(() => {
    fetchSecrets();
  }, []);

  const fetchSecrets = async () => {
    try {
      const res = await fetch('/api/admin/secrets');
      const data = await res.json();
      setSecrets(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to fetch secrets", e);
    }
  };

  const handleProviderSelect = (provider: string) => {
    if (provider === 'GEMINI') {
      setNewSecret({ ...newSecret, provider: 'GEMINI', keyName: 'GEMINI_API_KEY' });
    } else if (provider === 'OPENAI') {
      setNewSecret({ ...newSecret, provider: 'OPENAI', keyName: 'OPENAI_API_KEY' });
    } else {
      setNewSecret({ ...newSecret, provider, keyName: `${provider}_API_KEY` });
    }
  };

  const addSecret = async () => {
    if (!newSecret.secretValue) {
      alert("Please enter a secret value.");
      return;
    }
    const res = await fetch('/api/admin/secrets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSecret)
    });
    const data = await res.json();
    if (data.success) {
      setNewSecret({ provider: 'GEMINI', keyName: 'GEMINI_API_KEY', secretValue: '', environment: 'PRODUCTION' });
      fetchSecrets();
      alert("Secret created and registered in App Key Wallet. Click 'Test & Activate' to perform live verification.");
    } else {
      alert("Failed to create secret.");
    }
  };

  const testConnection = async (id: string) => {
    setTestingId(id);
    setTestFeedback(null);
    try {
      const res = await fetch(`/api/admin/secrets/${id}/test`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        setTestFeedback({ id, success: true, message: data.message || "Connection verified! Status updated to ACTIVE." });
        fetchSecrets();
      } else {
        setTestFeedback({ id, success: false, message: `Verification returned status [${data.status}]: ${data.error || 'Check credential configuration.'}` });
        fetchSecrets();
      }
    } catch (err: any) {
      setTestFeedback({ id, success: false, message: `Test connection error: ${err.message}` });
    } finally {
      setTestingId(null);
    }
  };

  const deleteSecret = async (id: string) => {
    if (!confirm("Are you sure you want to delete this secret?")) return;
    await fetch(`/api/admin/secrets/${id}`, { method: 'DELETE' });
    fetchSecrets();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      case 'RATE_LIMITED':
        return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'AUTHENTICATION_FAILED':
        return 'bg-rose-500/20 text-rose-400 border border-rose-500/30';
      case 'VERIFICATION_FAILED':
        return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'NOT_CONFIGURED':
      case 'MISSING':
        return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
      default:
        return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">NEXGEN Multi-Provider API Vault & Security Center</h1>
          <p className="text-xs text-white/50 mt-1 font-mono">AES-256-GCM Encrypted • Tenant Isolated • Live Provider Verification</p>
        </div>
        <button onClick={fetchSecrets} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-bold">
          Refresh Vault
        </button>
      </div>

      {testFeedback && (
        <div className={`p-4 rounded-xl border text-sm font-medium ${testFeedback.success ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300' : 'bg-rose-950/40 border-rose-800/50 text-rose-300'}`}>
          <div className="flex items-center justify-between">
            <span>{testFeedback.message}</span>
            <button onClick={() => setTestFeedback(null)} className="text-xs underline ml-4">Dismiss</button>
          </div>
        </div>
      )}
      
      <div className="bg-[#121217] border border-white/10 p-6 rounded-xl shadow-lg">
        <h2 className="text-lg font-bold mb-4 text-white">Add Provider Credential (Google Gemini / OpenAI / Custom)</h2>
        
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => handleProviderSelect('GEMINI')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${newSecret.provider === 'GEMINI' ? 'bg-violet-600 border-violet-400 text-white' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
          >
            Google Gemini AI
          </button>
          <button
            type="button"
            onClick={() => handleProviderSelect('OPENAI')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${newSecret.provider === 'OPENAI' ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
          >
            OpenAI (GPT-4o)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input className="bg-black/40 border border-white/20 p-2.5 rounded-lg text-white text-sm" placeholder="Provider (GEMINI / OPENAI)" value={newSecret.provider} onChange={e => setNewSecret({...newSecret, provider: e.target.value})} />
          <input className="bg-black/40 border border-white/20 p-2.5 rounded-lg text-white text-sm" placeholder="Key Name (e.g. GEMINI_API_KEY)" value={newSecret.keyName} onChange={e => setNewSecret({...newSecret, keyName: e.target.value})} />
          <input className="bg-black/40 border border-white/20 p-2.5 rounded-lg text-white text-sm md:col-span-2" type="password" placeholder="Secret Key Value" value={newSecret.secretValue} onChange={e => setNewSecret({...newSecret, secretValue: e.target.value})} />
          <button className="bg-violet-600 hover:bg-violet-500 text-white font-bold p-2.5 rounded-lg text-sm transition-all shadow" onClick={addSecret}>Add Secret</button>
        </div>
      </div>

      <div className="bg-[#121217] border border-white/10 p-6 rounded-xl shadow-lg">
        <h2 className="text-lg font-bold mb-4 text-white">API Key Vault & Multi-Provider Health Status</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-white/80">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/40">
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Key Name</th>
                <th className="py-3 px-4">Cipher Preview</th>
                <th className="py-3 px-4">Live Status</th>
                <th className="py-3 px-4">Active</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {secrets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-white/40 font-mono">No secrets stored in vault. Add a Gemini or OpenAI API key above.</td>
                </tr>
              ) : (
                secrets.map((s: any) => (
                  <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-bold text-violet-400">{s.provider}</td>
                    <td className="py-3 px-4 font-mono text-xs">{s.keyName}</td>
                    <td className="py-3 px-4 font-mono text-xs text-white/60">{s.encryptedValue}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase ${getStatusBadge(s.status || 'PENDING')}`}>
                        {s.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full ${s.isActive ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                      <span className="ml-2 text-xs font-mono">{s.isActive ? 'ACTIVE' : 'INACTIVE'}</span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => testConnection(s.id)}
                        disabled={testingId === s.id}
                        className="px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-blue-300 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                      >
                        {testingId === s.id ? 'Verifying...' : 'Test & Activate'}
                      </button>
                      <button
                        onClick={() => deleteSecret(s.id)}
                        className="px-3 py-1.5 bg-red-600/30 hover:bg-red-600/50 border border-red-500/40 text-red-300 rounded-lg text-xs font-bold transition-all"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

