import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Target, Users, TrendingUp, Globe, Filter } from 'lucide-react';
import { authFetch } from '../lib/authFetch';

export const BuyerAcquisitionDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState({
    newLeads: 0,
    topIndustry: '',
    topCountry: '',
    totalRfqValue: 0,
    avgConversionProb: 0
  });

  useEffect(() => {
    // In a real scenario this would fetch from /api/admin/metrics/buyers
    // For now we'll simulate the data based on Phase 4 requirements
    setMetrics({
      newLeads: 124,
      topIndustry: 'Textiles & Apparel',
      topCountry: 'United States',
      totalRfqValue: 4500000,
      avgConversionProb: 68
    });
  }, []);

  return (
    <div className="bg-dark-card border border-white/5 rounded-3xl p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2 tracking-tight">
            <Target className="w-5 h-5 text-cyan" />
            Buyer Acquisition
          </h2>
          <p className="text-[10px] uppercase text-white/40 font-bold tracking-widest mt-1">Lead Generation Engine</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">New Leads</span>
          </div>
          <div className="text-2xl font-black text-white">{metrics.newLeads}</div>
          <div className="text-[10px] text-emerald-400 mt-1">+12% vs last week</div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Filter className="w-4 h-4 text-violet-400" />
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Top Industry</span>
          </div>
          <div className="text-sm font-bold text-white truncate mt-2">{metrics.topIndustry}</div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-4 h-4 text-cyan" />
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Top Country</span>
          </div>
          <div className="text-sm font-bold text-white truncate mt-2">{metrics.topCountry}</div>
        </div>

        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Conversion Prob</span>
          </div>
          <div className="text-2xl font-black text-white">{metrics.avgConversionProb}%</div>
          <div className="text-[10px] text-white/30 mt-1">AI calculated average</div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-gradient-to-r from-cyan/10 to-transparent border-l-2 border-cyan rounded-r-2xl">
        <div className="text-[10px] uppercase text-cyan font-black mb-1 tracking-widest">Revenue Impact</div>
        <div className="text-lg font-black text-white">${metrics.totalRfqValue.toLocaleString()}</div>
        <div className="text-[10px] text-white/60">Total Pipeline Value from New Leads</div>
      </div>
    </div>
  );
};
