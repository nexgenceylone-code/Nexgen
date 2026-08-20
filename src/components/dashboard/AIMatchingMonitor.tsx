import React from 'react';

interface AIMatchingMonitorProps {
  totalMatches: number;
  avgScore: number;
  tiers: Record<string, number>;
}

export const AIMatchingMonitor: React.FC<AIMatchingMonitorProps> = ({ totalMatches, avgScore, tiers }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
    <h3 className="text-lg font-bold mb-4 text-slate-900">AI Matching Monitor</h3>
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div>
        <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Matches</p>
        <p className="text-2xl font-bold text-slate-900">{totalMatches}</p>
      </div>
      <div>
        <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Avg Score</p>
        <p className="text-2xl font-bold text-slate-900">{avgScore.toFixed(1)}</p>
      </div>
    </div>
    <div className="text-sm text-slate-600">
      <p className="font-semibold mb-1">Compatibility Tiers:</p>
      {Object.entries(tiers).map(([tier, count]) => (
        <p key={tier} className="flex justify-between">
          <span>{tier}</span>
          <span className="font-bold">{count}</span>
        </p>
      ))}
    </div>
  </div>
);
