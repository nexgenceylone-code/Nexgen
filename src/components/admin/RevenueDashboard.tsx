import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, Users, CreditCard, ArrowUpRight, ArrowDownRight, 
  DollarSign, Activity, Calendar, Download, Filter, RefreshCw
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { authFetch } from '../../lib/authFetch';

interface RevenueStats {
  totalRevenue: number;
  revenueToday: number;
  mrr: number;
  activeSubscriptions: number;
  totalCustomers: number;
  newCustomersToday: number;
  failedPayments: number;
  conversionRate: number;
}

export const RevenueDashboard: React.FC = () => {
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/revenue-metrics');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        setError('Failed to fetch revenue metrics');
      }
    } catch (err) {
      setError('Network error while fetching metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const COLORS = ['#00E5FF', '#10B981', '#F59E0B', '#EF4444'];

  // Real data would come from the backend, using empty arrays for production enforcement
  const revenueHistory: any[] = [];
  const planDistribution: any[] = [];

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 text-cyan animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Revenue Control Center</h2>
          <p className="text-xs text-white/40 font-mono uppercase tracking-widest">Global Platform Financial Overview</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchStats} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-white/60 transition-all">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button className="px-4 py-2 bg-cyan/10 border border-cyan/20 rounded-xl text-cyan text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Revenue" 
          value={`$${stats?.totalRevenue.toLocaleString()}`} 
          trend="+12.5%" 
          isUp={true} 
          icon={DollarSign}
          color="cyan"
        />
        <StatCard 
          title="Monthly Recurring (MRR)" 
          value={`$${stats?.mrr.toLocaleString()}`} 
          trend="+8.2%" 
          isUp={true} 
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard 
          title="Active Subscriptions" 
          value={stats?.activeSubscriptions.toString() || '0'} 
          trend="+15" 
          isUp={true} 
          icon={CreditCard}
          color="amber"
        />
        <StatCard 
          title="Customer Base" 
          value={stats?.totalCustomers.toString() || '0'} 
          trend="+4.1%" 
          isUp={true} 
          icon={Users}
          color="sky"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Revenue Chart */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-white/5 bg-black/40">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black text-white uppercase tracking-tight">Revenue Performance</h3>
            <select className="bg-white/5 border border-white/10 rounded-lg text-[10px] text-white/60 px-2 py-1 outline-none font-mono uppercase font-bold">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 12 Months</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueHistory}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#ffffff20" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#ffffff20" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => `$${val/1000}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#00E5FF', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#00E5FF" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Plan Distribution */}
        <div className="glass-card rounded-3xl p-6 border border-white/5 bg-black/40">
          <h3 className="text-sm font-black text-white uppercase tracking-tight mb-6">Subscription Mix</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={planDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {planDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #ffffff10', borderRadius: '12px' }}
                   itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {planDistribution.map((plan, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-[10px] text-white/40 uppercase font-bold">{plan.name}</span>
                <span className="text-[10px] text-white font-mono">{plan.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-3xl p-6 border border-white/5 bg-black/40">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <Activity className="w-4 h-4 text-emerald-500" />
            </div>
            <h3 className="text-xs font-black text-white uppercase tracking-tight">Conversion Funnel</h3>
          </div>
          <div className="space-y-4">
            <FunnelStep label="Visitors" value="12,400" percent={100} color="bg-white/10" />
            <FunnelStep label="Registrations" value="1,850" percent={15} color="bg-cyan/30" />
            <FunnelStep label="Paid Subs" value={stats?.activeSubscriptions.toString() || '0'} percent={stats?.conversionRate || 0} color="bg-cyan" />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-white/5 bg-black/40">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
              <Calendar className="w-4 h-4 text-rose-500" />
            </div>
            <h3 className="text-xs font-black text-white uppercase tracking-tight">Payment Health</h3>
          </div>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 mb-4">
            <div>
              <p className="text-[10px] text-white/40 uppercase font-bold">Failed Payments</p>
              <p className="text-xl font-black text-rose-500">{stats?.failedPayments}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/40 uppercase font-bold">Recovery Rate</p>
              <p className="text-xl font-black text-emerald-500">68%</p>
            </div>
          </div>
          <button className="w-full py-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-[10px] font-black uppercase tracking-widest hover:bg-rose-500/20 transition-all">
            Review Failed Transactions
          </button>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-white/5 bg-black/40">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
              <DollarSign className="w-4 h-4 text-amber-500" />
            </div>
            <h3 className="text-xs font-black text-white uppercase tracking-tight">Revenue Today</h3>
          </div>
          <div className="text-center py-6">
            <p className="text-4xl font-black text-white font-mono">${stats?.revenueToday.toFixed(2)}</p>
            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mt-2">Current Session Yield</p>
          </div>
          <div className="flex gap-2">
             <div className="flex-1 h-1 bg-amber-500/20 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: '65%' }} />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string;
  trend: string;
  isUp: boolean;
  icon: any;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, trend, isUp, icon: Icon, color }) => {
  const colorMap: any = {
    cyan: 'text-cyan bg-cyan/10 border-cyan/20',
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    sky: 'text-sky-400 bg-sky-400/10 border-sky-400/20'
  };

  return (
    <div className="glass-card rounded-3xl p-5 border border-white/5 bg-black/40 relative overflow-hidden group hover:border-white/10 transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
          {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trend}
        </div>
      </div>
      <div>
        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">{title}</h4>
        <p className="text-2xl font-black text-white font-mono">{value}</p>
      </div>
    </div>
  );
};

const FunnelStep: React.FC<{ label: string; value: string; percent: number; color: string }> = ({ label, value, percent, color }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight">
      <span className="text-white/60">{label}</span>
      <span className="text-white font-mono">{value}</span>
    </div>
    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        className={`h-full ${color} rounded-full`}
      />
    </div>
  </div>
);
