import { authFetch } from '../../lib/authFetch';
import React, { useState, useEffect } from 'react';
import { Activity, BrainCircuit, ShieldCheck, Layers } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface MetricProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  colorClass: string;
}

const Metric: React.FC<MetricProps> = ({ label, value, icon, colorClass }) => (
  <div id={`kpi-card-${label.toLowerCase().replace(/\s+/g, '-')}`} className="glass-card rounded-3xl p-6 border border-white/5 bg-black/40 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
    <div className="absolute -top-4 -right-4 p-6 opacity-[0.02] group-hover:scale-110 group-hover:opacity-[0.05] transition-all duration-500">
      {icon}
    </div>
    <div className="flex items-center gap-3.5">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-white/10 transition-all">
        {icon}
      </div>
      <div>
        <h4 className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">{label}</h4>
        <span className={`text-2xl font-black font-mono tracking-tight ${colorClass}`}>{value}</span>
      </div>
    </div>
  </div>
);

export const KPIBanner: React.FC = () => {
  const auth = useAuth();
  const user = auth ? auth.user : null;
  const loadingAuth = auth ? auth.loading : true;
  const isAdmin = !!user?.isAdmin;

  const [data, setData] = useState({
    rfqs: 0,
    matches: 0,
    deals: 0,
    suppliers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (loadingAuth) return; // Do not execute before user state is ready
    let active = true;
    const fetchMetrics = async () => {
      try {
        if (isAdmin) {
          const res = await authFetch('/api/admin/db-viewer');
          if (!res.ok) {
            // Fallback to user aggregates if admin db-viewer is failing or unavailable
            const fallbackRes = await fetch('/api/trade/analytics/aggregates');
            if (fallbackRes.ok && active) {
              const json = await fallbackRes.json();
              setData({
                rfqs: json.totalRfqs ?? json.pipeline?.discovery ?? json.pipeline?.negotiation ?? 0,
                matches: json.totalMatches ?? json.pipeline?.matching ?? 0,
                deals: json.activeDeals ?? json.pipeline?.negotiation ?? 0,
                suppliers: json.totalSuppliers ?? json.marketplace?.totalSuppliers ?? 0
              });
            }
            return;
          }
          const json = await res.json();
          if (json.counts && active) {
            setData({
              rfqs: json.counts.rfqs || 0,
              matches: json.counts.matches || 0,
              deals: json.counts.deals || 0,
              suppliers: json.counts.verifiedSuppliers || json.counts.suppliers || 0
            });
          }
        } else {
          // Standard users fetch from the safe non-admin trade analytics endpoint
          const res = await fetch('/api/trade/analytics/aggregates');
          if (!res.ok) return;
          const json = await res.json();
          if (active) {
            setData({
              rfqs: json.totalRfqs ?? json.pipeline?.discovery ?? json.pipeline?.negotiation ?? 0,
              matches: json.totalMatches ?? json.pipeline?.matching ?? 0,
              deals: json.activeDeals ?? json.pipeline?.negotiation ?? 0,
              suppliers: json.totalSuppliers ?? json.marketplace?.totalSuppliers ?? 0
            });
          }
        }
      } catch (err) {
        console.warn("KPIBanner metrics fetch warning (handled gracefully):", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 10000); // Poll every 10 seconds for real-time accuracy

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isAdmin, loadingAuth]);

  const metrics = [
    { 
      label: 'Active RFQs', 
      value: loading ? '...' : data.rfqs.toLocaleString(),
      icon: <Layers className="w-5 h-5 text-amber-500" />,
      colorClass: 'text-amber-500'
    },
    { 
      label: 'AI Matches', 
      value: loading ? '...' : data.matches.toLocaleString(),
      icon: <BrainCircuit className="w-5 h-5 text-cyan" />,
      colorClass: 'text-cyan'
    },
    { 
      label: 'Active Deals', 
      value: loading ? '...' : data.deals.toLocaleString(),
      icon: <Activity className="w-5 h-5 text-rose-400" />,
      colorClass: 'text-rose-400'
    },
    { 
      label: 'Verified Suppliers', 
      value: loading ? '...' : data.suppliers.toLocaleString(),
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      colorClass: 'text-emerald-400'
    },
  ];

  return (
    <div id="kpi-banner-grid" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {metrics.map((metric) => (
        <Metric key={metric.label} {...metric} />
      ))}
    </div>
  );
};
