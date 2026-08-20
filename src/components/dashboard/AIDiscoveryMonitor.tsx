import React from 'react';

interface Opportunity {
  id: string;
  message: string;
  createdAt: string;
}

interface AIDiscoveryMonitorProps {
  status: string;
  opportunities: Opportunity[];
}

export const AIDiscoveryMonitor: React.FC<AIDiscoveryMonitorProps> = ({ status, opportunities }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
    <h3 className="text-lg font-bold mb-4 text-slate-900">AI Discovery Monitor</h3>
    <div className="mb-4">
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>
        {status}
      </span>
    </div>
    {opportunities.length === 0 ? (
      <p className="text-base text-zinc-400">No recent activity.</p>
    ) : (
      <ul className="space-y-3 max-h-64 overflow-y-auto pr-2">
        {opportunities.map((o) => (
          <li key={o.id} className="text-base text-zinc-200 border-b border-zinc-800 pb-2">
            {o.message}
          </li>
        ))}
      </ul>
    )}
  </div>
);
