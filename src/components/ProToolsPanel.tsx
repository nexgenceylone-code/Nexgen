import React, { useState, useEffect } from 'react';
import { ShieldCheck, BarChart3, FileText, Target, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { MarketInsight } from '../types';

export function ProToolsPanel() {
  const [activeTab, setActiveTab] = useState<'verify' | 'insights' | 'contract' | 'match'>('verify');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);
  const [inputValue, setInputValue] = useState('');

  const tabs = [
    { id: 'verify', label: 'Verify', icon: ShieldCheck },
    { id: 'insights', label: 'Insights', icon: BarChart3 },
    { id: 'contract', label: 'Contract', icon: FileText },
    { id: 'match', label: 'Priority', icon: Target },
  ] as const;

  const runAction = async (endpoint: string, payload?: any) => {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch(endpoint, {
        method: payload ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: payload ? JSON.stringify(payload) : undefined
      });
      const result = await res.json();
      if (endpoint === '/api/pro/insights') {
        setData(result);
      } else {
        setStatus(result.status || result.contractId ? 'Success' : 'Error');
      }
    } catch (e) {
      setStatus('Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'insights') runAction('/api/pro/insights');
  }, [activeTab]);

  return (
    <div className="bg-darker border border-cyan/30 rounded-xl p-5 shadow-[0_0_15px_rgba(0,255,255,0.05)]">
       <div className="flex justify-between items-center mb-4 border-b border-cyan/20 pb-2">
         <h2 className="text-[10px] font-bold uppercase tracking-widest text-cyan">Pro Tools</h2>
         <div className="flex gap-1">
            {tabs.map(tab => (
              <button 
                key={tab.id} 
                onClick={() => { setActiveTab(tab.id); setStatus(null); setData(null); }}
                className={cn(
                  "p-1.5 rounded transition-colors",
                  activeTab === tab.id ? "bg-cyan/20 text-white" : "text-white/40 hover:text-white"
                )}
              >
                <tab.icon className="w-3 h-3" />
              </button>
            ))}
         </div>
       </div>

       <div className="min-h-[150px]">
          {activeTab === 'verify' && (
            <div className="flex flex-col gap-2">
              <input className="bg-white/5 border border-white/10 rounded p-2 text-[10px] text-white" placeholder="Supplier ID" onChange={e => setInputValue(e.target.value)} />
              <button onClick={() => runAction('/api/pro/supplier/verify', { supplierId: inputValue })} className="bg-cyan/20 text-cyan text-[10px] font-bold uppercase py-2 rounded hover:bg-cyan/30 flex items-center justify-center gap-2">
                {loading ? <Loader2 className="w-3 h-3 animate-spin"/> : 'Verify Supplier'}
              </button>
              {status && <pre className="text-[9px] text-white/50">{status}</pre>}
            </div>
          )}
          {activeTab === 'insights' && (
            <div className="space-y-2">
              {loading ? <div className="text-[10px] text-white/50">Loading Insights...</div> : data?.map((d: MarketInsight) => (
                <div key={d.id} className="text-[10px] text-white/80 font-mono border-b border-white/5 pb-1">
                  {d.industry}: {d.priceTrend} / {d.demandLevel}
                </div>
              ))}
            </div>
          )}
          {activeTab === 'contract' && (
            <div className="flex flex-col gap-2">
              <input className="bg-white/5 border border-white/10 rounded p-2 text-[10px] text-white" placeholder="RFQ ID" onChange={e => setInputValue(e.target.value)} />
              <button onClick={() => runAction('/api/pro/contract/generate', { rfqId: inputValue })} className="bg-cyan/20 text-cyan text-[10px] font-bold uppercase py-2 rounded hover:bg-cyan/30">
                {loading ? <Loader2 className="w-3 h-3 animate-spin"/> : 'Generate Contract'}
              </button>
              {status && <pre className="text-[9px] text-white/50">{status}</pre>}
            </div>
          )}
          {activeTab === 'match' && (
            <div className="flex flex-col gap-2">
              <input className="bg-white/5 border border-white/10 rounded p-2 text-[10px] text-white" placeholder="RFQ ID" onChange={e => setInputValue(e.target.value)} />
               <button onClick={() => runAction('/api/pro/match/priority', { rfqId: inputValue })} className="bg-cyan/20 text-cyan text-[10px] font-bold uppercase py-2 rounded hover:bg-cyan/30">
                {loading ? <Loader2 className="w-3 h-3 animate-spin"/> : 'Enqueue Match'}
              </button>
              {status && <pre className="text-[9px] text-white/50">{status}</pre>}
            </div>
          )}
       </div>
    </div>
  );
}
