import React from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  BarChart3, 
  Clock, 
  PieChart, 
  ArrowUpRight,
  ShieldCheck,
  Building2,
  Users
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip,
  CartesianGrid 
} from 'recharts';

interface ForecastData {
  totalEarned: number;
  pendingLiquidity: number;
  pipelineValue: number;
  probWeightedRevenue: number;
}

interface MarketplaceData {
  totalSuppliers: number;
  verifiedSuppliers: number;
  totalBuyers: number;
  growthRate: number;
}

interface RevenueForecastDashboardProps {
  forecast: ForecastData;
  marketplace: MarketplaceData;
}

export const RevenueForecastDashboard: React.FC<RevenueForecastDashboardProps> = ({ forecast, marketplace }) => {
  const data = [
    { name: 'Today', value: forecast.totalEarned },
    { name: 'Prob. Weighted', value: forecast.probWeightedRevenue },
    { name: 'Pipeline Value', value: forecast.pipelineValue },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Revenue Forecast Cards */}
      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <div className="bg-dark-card border border-white/5 rounded-3xl p-6 overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
                 <TrendingUp className="w-24 h-24 text-cyan" />
              </div>
              <div className="text-[10px] uppercase text-white/40 font-black tracking-widest mb-1">Probability Weighted Revenue</div>
              <div className="text-3xl font-black text-white mb-2 tracking-tighter">
                 ${forecast.probWeightedRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="flex items-center gap-1.5">
                 <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                 <span className="text-[11px] text-emerald-400 font-bold">85% Confidence</span>
              </div>
           </div>

           <div className="bg-dark-card border border-white/5 rounded-3xl p-6 overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
                 <BarChart3 className="w-24 h-24 text-violet-400" />
              </div>
              <div className="text-[10px] uppercase text-white/40 font-black tracking-widest mb-1">Total Pipeline Value</div>
              <div className="text-3xl font-black text-white mb-2 tracking-tighter">
                 ${forecast.pipelineValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="flex items-center gap-1.5">
                 <Clock className="w-3.5 h-3.5 text-white/20" />
                 <span className="text-[11px] text-white/40 font-bold tracking-tight">Active Trade Inquiries</span>
              </div>
           </div>
        </div>

        <div className="bg-dark-card border border-white/5 rounded-3xl p-6 h-64">
           <h3 className="text-[10px] uppercase text-white/40 font-black tracking-widest mb-6 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-cyan" /> Revenue Maturation Projection
           </h3>
           <div className="h-full w-full">
              <ResponsiveContainer width="100%" height="80%">
                 <AreaChart data={data}>
                    <defs>
                       <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip 
                       contentStyle={{ backgroundColor: '#111114', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                       itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="value" stroke="#22d3ee" fillOpacity={1} fill="url(#colorVal)" strokeWidth={3} />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Marketplace Growth Stats */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-dark-card border border-white/5 rounded-3xl p-6 h-full">
           <h3 className="text-[10px] uppercase text-white/40 font-black tracking-widest mb-6 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-violet-400" /> Marketplace Growth
           </h3>
           
           <div className="space-y-6">
              <div className="flex items-center justify-between group">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/5 rounded-xl group-hover:bg-cyan/10 transition-colors">
                       <Users className="w-4 h-4 text-white/60 group-hover:text-cyan" />
                    </div>
                    <div>
                       <div className="text-[11px] font-bold text-white">Active Buyers</div>
                       <div className="text-[9px] text-white/30 font-bold uppercase tracking-widest">Global Reach</div>
                    </div>
                 </div>
                 <div className="text-xl font-black text-white">{marketplace.totalBuyers}</div>
              </div>

              <div className="flex items-center justify-between group">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/5 rounded-xl group-hover:bg-emerald-400/10 transition-colors">
                       <ShieldCheck className="w-4 h-4 text-white/60 group-hover:text-emerald-400" />
                    </div>
                    <div>
                       <div className="text-[11px] font-bold text-white">Verified Suppliers</div>
                       <div className="text-[9px] text-white/30 font-bold uppercase tracking-widest">Trust Index</div>
                    </div>
                 </div>
                 <div className="text-xl font-black text-white">{marketplace.verifiedSuppliers}</div>
              </div>

              <div className="pt-6 border-t border-white/5">
                 <div className="text-[9px] uppercase text-white/20 font-black mb-3">Verification Ratio</div>
                 <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(marketplace.verifiedSuppliers / marketplace.totalSuppliers) * 100}%` }}
                      className="h-full bg-gradient-to-r from-emerald-400 to-cyan"
                    />
                 </div>
                 <div className="flex justify-between mt-2">
                    <span className="text-[9px] text-white/30 font-bold">{Math.round((marketplace.verifiedSuppliers / marketplace.totalSuppliers) * 100)}% Verified</span>
                    <span className="text-[9px] text-emerald-400 font-bold">+{marketplace.growthRate}% MoM</span>
                 </div>
              </div>

              <div className="mt-6 p-4 bg-white/3 border border-white/5 rounded-2xl">
                 <div className="text-[9px] uppercase text-white/40 font-black mb-1 italic">NEXGEN Prediction</div>
                 <p className="text-[10px] text-white/60 leading-relaxed font-medium">
                    Marketplace liquidity is expected to increase by <span className="text-cyan font-bold">12%</span> in the next 30 days based on active RFQ volume.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
