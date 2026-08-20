import React from 'react';
import { BarChart3 } from 'lucide-react';

export const SecurityReports = () => {
  return (
    <div className="bg-black/40 border border-white/10 rounded-xl p-6 text-white">
      <h2 className="text-lg font-black mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-emerald-400" />
        Security Reports
      </h2>
      <div className="space-y-4">
        <button className="w-full bg-white/5 p-4 rounded-lg text-left hover:bg-white/10 transition">
          <h3 className="font-bold">Daily API Security Summary</h3>
          <p className="text-xs text-white/50">Usage, failed attempts, and events.</p>
        </button>
        <button className="w-full bg-white/5 p-4 rounded-lg text-left hover:bg-white/10 transition">
          <h3 className="font-bold">Weekly Key Rotation Report</h3>
          <p className="text-xs text-white/50">Changes, rotations, and admin actions.</p>
        </button>
      </div>
    </div>
  );
};
