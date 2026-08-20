import React from 'react';

interface TradePipelineMonitorProps {
  discovery: number;
  matching: number;
  negotiation: number;
  completed: number;
}

export const TradePipelineMonitor: React.FC<TradePipelineMonitorProps> = ({ discovery, matching, negotiation, completed }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
    <h3 className="text-lg font-bold mb-4 text-slate-900">Trade Pipeline Monitor</h3>
    <div className="space-y-3">
      {[
        { label: 'Discovery', count: discovery },
        { label: 'Matching', count: matching },
        { label: 'Negotiation', count: negotiation },
        { label: 'Completed', count: completed },
      ].map((item) => (
        <div key={item.label} className="flex items-center justify-between">
          <span className="text-sm text-slate-600">{item.label}</span>
          <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-full text-xs">{item.count}</span>
        </div>
      ))}
    </div>
  </div>
);
