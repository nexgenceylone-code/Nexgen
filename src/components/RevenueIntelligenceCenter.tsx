import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, AlertCircle, Percent, Zap } from 'lucide-react';
import type { RevenueRecommendation } from '../lib/AIRevenueAgent';

export const RevenueIntelligenceCenter = () => {
  const [stats, setStats] = useState({
    activeDeals: 0,
    pipelineValue: 0,
    expectedCommission: 0,
    conversionRate: 0,
  });
  
  const [recommendations, setRecommendations] = useState<RevenueRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRevenueData = async () => {
      // In a real scenario, this would be an API call to the backend
      // which then calls the services. Since we are in the frontend component,
      // we mock the fetch or assume it's loaded via an API endpoint.
      // For this implementation, we will simulate the data fetch to reflect the UI required.
      
      try {
         const response = await fetch('/api/admin/revenue/report');
         if (response.ok) {
            const data = await response.json();
            setStats({
               activeDeals: data.activeNegotiations || 0,
               pipelineValue: data.totalPotentialCommission || 0,
               expectedCommission: data.totalPotentialCommission || 0,
               conversionRate: 0,
            });
            setRecommendations(data.recommendedActions || []);
         }
      } catch (error) {
         console.error("Failed to load revenue intelligence data", error);
      } finally {
         setLoading(false);
      }
    };
    
    fetchRevenueData();
  }, []);

  if (loading) {
    return <div className="text-white p-6">Loading Revenue Intelligence...</div>;
  }

  return (
    <div className="bg-black/60 border border-cyan/20 rounded-3xl p-6 text-white relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <TrendingUp className="w-32 h-32 text-cyan-400" />
      </div>

      <h2 className="text-xl font-black mb-6 flex items-center gap-2">
        <TrendingUp className="w-6 h-6 text-cyan-400" />
        REVENUE INTELLIGENCE CENTER
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-black/40 border border-white/10 rounded-xl p-4">
          <div className="text-white/50 text-xs mb-1">Active Deals</div>
          <div className="text-2xl font-bold text-white">{stats.activeDeals}</div>
        </div>
        <div className="bg-black/40 border border-white/10 rounded-xl p-4">
          <div className="text-white/50 text-xs mb-1">Pipeline Value</div>
          <div className="text-2xl font-bold text-emerald-400 flex items-center">
             <DollarSign className="w-5 h-5" />
             {(stats.pipelineValue / 1000000).toFixed(1)}M
          </div>
        </div>
        <div className="bg-black/40 border border-white/10 rounded-xl p-4">
          <div className="text-white/50 text-xs mb-1">Expected Commission</div>
          <div className="text-2xl font-bold text-cyan-400 flex items-center">
             <DollarSign className="w-5 h-5" />
             {(stats.expectedCommission / 1000).toFixed(0)}K
          </div>
        </div>
        <div className="bg-black/40 border border-white/10 rounded-xl p-4">
          <div className="text-white/50 text-xs mb-1">Conversion</div>
          <div className="text-2xl font-bold text-purple-400 flex items-center">
             {stats.conversionRate}
             <Percent className="w-5 h-5" />
          </div>
        </div>
      </div>

      <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-cyan-300">
         <Zap className="w-5 h-5" />
         AI Revenue Assistant Recommendations
      </h3>
      
      <div className="space-y-3">
        {recommendations.map((rec, idx) => (
          <div key={idx} className="bg-white/5 border border-white/10 rounded-lg p-4 flex justify-between items-center hover:bg-white/10 transition">
             <div>
                <div className="flex items-center gap-2 mb-1">
                   <span className="font-mono text-sm text-cyan-400">#{rec.dealId}</span>
                   <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                      rec.urgency === 'HIGH' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50' :
                      rec.urgency === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' :
                      'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                   }`}>
                      {rec.urgency}
                   </span>
                </div>
                <p className="text-sm text-white/70">{rec.reason}</p>
             </div>
             <button className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/50 px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2">
                {rec.action}
             </button>
          </div>
        ))}
      </div>
    </div>
  );
};
