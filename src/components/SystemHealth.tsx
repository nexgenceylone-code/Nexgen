import React from 'react';
import { Activity, Server, Database, ShieldCheck } from 'lucide-react';

export const SystemHealth = () => {
  return (
    <div className="bg-black/40 border border-white/10 rounded-xl p-6 text-white">
      <h2 className="text-lg font-black mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5 text-sky-400" />
        System Health
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/5 p-3 rounded-lg border border-white/5 flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400" />
          <span className="text-xs">Database: Healthy</span>
        </div>
        <div className="bg-white/5 p-3 rounded-lg border border-white/5 flex items-center gap-2">
          <Server className="w-4 h-4 text-emerald-400" />
          <span className="text-xs">API Services: Healthy</span>
        </div>
        <div className="bg-white/5 p-3 rounded-lg border border-white/5 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-xs">Backup: Last Success</span>
        </div>
      </div>
    </div>
  );
};
