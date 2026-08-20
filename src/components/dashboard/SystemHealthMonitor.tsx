import React from 'react';

interface SystemHealthMonitorProps {
  gemini: string;
  openai?: string;
  firestore: string;
  mysql: string;
  api: string;
}

export const SystemHealthMonitor: React.FC<SystemHealthMonitorProps> = ({ gemini, openai, firestore, mysql, api }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'CONNECTED':
        return 'bg-emerald-500 text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'RATE_LIMITED':
        return 'bg-amber-500 text-amber-700 bg-amber-50 border-amber-200';
      case 'NOT_CONFIGURED':
      case 'MISSING':
        return 'bg-slate-400 text-slate-600 bg-slate-50 border-slate-200';
      case 'AUTHENTICATION_FAILED':
      case 'VERIFICATION_FAILED':
      case 'ERROR':
        return 'bg-rose-500 text-rose-700 bg-rose-50 border-rose-200';
      default:
        return 'bg-blue-400 text-blue-700 bg-blue-50 border-blue-200';
    }
  };

  const getDotColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'CONNECTED':
        return 'bg-emerald-500';
      case 'RATE_LIMITED':
        return 'bg-amber-500';
      case 'NOT_CONFIGURED':
      case 'MISSING':
        return 'bg-slate-400';
      case 'AUTHENTICATION_FAILED':
      case 'VERIFICATION_FAILED':
      case 'ERROR':
        return 'bg-rose-500';
      default:
        return 'bg-blue-400 animate-pulse';
    }
  };

  const items = [
    { label: 'Gemini AI Provider', status: gemini || 'NOT_CONFIGURED' },
    ...(openai ? [{ label: 'OpenAI Provider', status: openai }] : []),
    { label: 'Firestore DB', status: firestore },
    { label: 'MySQL Cluster', status: mysql },
    { label: 'API Gateway', status: api },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-900">System Health</h3>
        <span className="text-xs text-slate-400 font-mono">LIVE / DEMO ISOLATED</span>
      </div>
      <div className="space-y-3 text-sm">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between py-1">
            <span className="text-slate-600 font-medium">{item.label}</span>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${getDotColor(item.status)}`}></span>
              <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${getStatusColor(item.status)}`}>
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

