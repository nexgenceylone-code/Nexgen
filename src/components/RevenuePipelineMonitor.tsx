import React from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  CheckCircle2, 
  GitMerge, 
  Mail, 
  Handshake, 
  DollarSign, 
  CreditCard, 
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface PipelineData {
  discovery: number;
  qualification: number;
  matching: number;
  outreach: number;
  negotiation: number;
  deal: number;
  payment: number;
  commission: number;
}

interface MonitoringData {
  stuckCount: number;
  failedWorkflows: number;
  healthScore: number;
}

interface RevenuePipelineMonitorProps {
  pipeline: PipelineData;
  monitoring: MonitoringData;
}

export const RevenuePipelineMonitor: React.FC<RevenuePipelineMonitorProps> = ({ pipeline, monitoring }) => {
  const chartData = [
    { name: 'Discovery', value: pipeline.discovery, color: '#3b82f6' },
    { name: 'Qualification', value: pipeline.qualification, color: '#6366f1' },
    { name: 'Matching', value: pipeline.matching, color: '#8b5cf6' },
    { name: 'Outreach', value: pipeline.outreach, color: '#a855f7' },
    { name: 'Negotiation', value: pipeline.negotiation, color: '#d946ef' },
    { name: 'Deal', value: pipeline.deal, color: '#ec4899' },
    { name: 'Payment', value: pipeline.payment, color: '#f43f5e' },
    { name: 'Commission', value: pipeline.commission, color: '#ef4444' },
  ];

  const stages = [
    { label: 'Discovery', icon: Search, value: pipeline.discovery, color: 'text-blue-400' },
    { label: 'Qualification', icon: ShieldCheck, value: pipeline.qualification, color: 'text-indigo-400' },
    { label: 'Matching', icon: GitMerge, value: pipeline.matching, color: 'text-violet-400' },
    { label: 'Outreach', icon: Mail, value: pipeline.outreach, color: 'text-purple-400' },
    { label: 'Negotiation', icon: Handshake, value: pipeline.negotiation, color: 'text-fuchsia-400' },
    { label: 'Deal', icon: CheckCircle2, value: pipeline.deal, color: 'text-pink-400' },
    { label: 'Payment', icon: CreditCard, value: pipeline.payment, color: 'text-rose-400' },
    { label: 'Commission', icon: TrendingUp, value: pipeline.commission, color: 'text-red-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Health & Alerts Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-dark-card border border-white/5 rounded-2xl p-4 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${monitoring.healthScore > 80 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                 <Activity className="w-5 h-5" />
              </div>
              <div>
                 <div className="text-[10px] uppercase text-white/40 font-bold">Pipeline Health</div>
                 <div className="text-lg font-black text-white">{monitoring.healthScore}%</div>
              </div>
           </div>
           <div className="h-12 w-12 relative">
              <svg className="w-full h-full transform -rotate-90">
                 <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/5" />
                 <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray={125.6} strokeDashoffset={125.6 * (1 - monitoring.healthScore / 100)} className={monitoring.healthScore > 80 ? 'text-emerald-500' : 'text-amber-500'} />
              </svg>
           </div>
        </div>

        <div className="bg-dark-card border border-white/5 rounded-2xl p-4 flex items-center gap-3">
           <div className={`p-2 rounded-lg ${monitoring.stuckCount > 0 ? 'bg-amber-500/10 text-amber-500' : 'bg-white/5 text-white/40'}`}>
              <AlertTriangle className="w-5 h-5" />
           </div>
           <div>
              <div className="text-[10px] uppercase text-white/40 font-bold">Stuck Opportunities</div>
              <div className="text-lg font-black text-white">{monitoring.stuckCount}</div>
           </div>
        </div>

        <div className="bg-dark-card border border-white/5 rounded-2xl p-4 flex items-center gap-3">
           <div className={`p-2 rounded-lg ${monitoring.failedWorkflows > 0 ? 'bg-red-500/10 text-red-500' : 'bg-white/5 text-white/40'}`}>
              <AlertTriangle className="w-5 h-5" />
           </div>
           <div>
              <div className="text-[10px] uppercase text-white/40 font-bold">Failed Workflows (24h)</div>
              <div className="text-lg font-black text-white">{monitoring.failedWorkflows}</div>
           </div>
        </div>
      </div>

      {/* Pipeline Visualization */}
      <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
        <h3 className="text-xs font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
           <TrendingUp className="w-4 h-4 text-emerald-400" /> Revenue Pipeline Monitoring
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
           {stages.map((stage, i) => (
             <div key={i} className="relative group">
                <div className="bg-white/3 border border-white/5 rounded-2xl p-4 flex flex-col items-center text-center hover:bg-white/5 transition-all">
                   <stage.icon className={`w-5 h-5 mb-2 ${stage.color}`} />
                   <div className="text-[9px] uppercase text-white/40 font-bold mb-1">{stage.label}</div>
                   <div className="text-base font-black text-white">{stage.value}</div>
                </div>
                {i < stages.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-2 transform -translate-y-1/2 z-10">
                     <div className="w-4 h-px bg-white/10" />
                  </div>
                )}
             </div>
           ))}
        </div>

        {/* Conversion Metrics Chart */}
        <div className="h-64 w-full">
           <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                 <XAxis 
                   dataKey="name" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fill: '#4b5563', fontSize: 10 }}
                 />
                 <YAxis hide />
                 <Tooltip 
                   cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                   contentStyle={{ backgroundColor: '#111114', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                   itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 'bold' }}
                 />
                 <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.6} />
                    ))}
                 </Bar>
              </BarChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
