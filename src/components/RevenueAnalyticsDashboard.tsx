import React, { useState, useEffect } from 'react';
import { BarChart3, Activity, PieChart, Users, DollarSign } from 'lucide-react';

export const RevenueAnalyticsDashboard = () => {
  return (
    <div className="bg-black/60 border border-purple-500/20 rounded-3xl p-6 text-white relative overflow-hidden group mt-6">
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <BarChart3 className="w-32 h-32 text-purple-400" />
      </div>

      <h2 className="text-xl font-black mb-6 flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-purple-400" />
        REVENUE ANALYTICS DASHBOARD
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Daily Stats */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-5">
           <h3 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Activity className="w-4 h-4 text-emerald-400" />
              Daily Activity
           </h3>
           <div className="space-y-4">
              <div className="flex justify-between items-end">
                 <div className="text-xs text-white/50">New Opportunities</div>
                 <div className="text-xl font-bold">12</div>
              </div>
              <div className="flex justify-between items-end">
                 <div className="text-xs text-white/50">Converted Deals</div>
                 <div className="text-xl font-bold">3</div>
              </div>
              <div className="flex justify-between items-end">
                 <div className="text-xs text-white/50">Revenue Generated</div>
                 <div className="text-xl font-bold text-emerald-400">+$1,450</div>
              </div>
           </div>
        </div>

        {/* Weekly Stats */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-5">
           <h3 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Users className="w-4 h-4 text-sky-400" />
              Weekly Leaders
           </h3>
           <div className="space-y-4">
              <div>
                 <div className="text-xs text-white/50 mb-1">Top Supplier</div>
                 <div className="text-sm font-bold">Global Tech Industries</div>
              </div>
              <div>
                 <div className="text-xs text-white/50 mb-1">Top Buyer</div>
                 <div className="text-sm font-bold">EuroTrade GmbH</div>
              </div>
              <div>
                 <div className="text-xs text-white/50 mb-1">Conversion Trend</div>
                 <div className="text-sm font-bold text-emerald-400 flex items-center gap-1">
                    +15% <TrendingUpIcon />
                 </div>
              </div>
           </div>
        </div>

        {/* Monthly Stats */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-5">
           <h3 className="text-sm font-bold text-white/50 mb-4 flex items-center gap-2 uppercase tracking-wider">
              <PieChart className="w-4 h-4 text-purple-400" />
              Monthly Growth
           </h3>
           <div className="space-y-4">
              <div>
                 <div className="text-xs text-white/50 mb-1">Revenue Forecast</div>
                 <div className="text-xl font-bold flex items-center">
                    <DollarSign className="w-4 h-4" /> 125,000
                 </div>
              </div>
              <div>
                 <div className="text-xs text-white/50 mb-1">MoM Growth</div>
                 <div className="text-xl font-bold text-emerald-400">+22.4%</div>
              </div>
              <div>
                 <div className="text-xs text-white/50 mb-1">Retention Rate</div>
                 <div className="text-xl font-bold">94%</div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);
