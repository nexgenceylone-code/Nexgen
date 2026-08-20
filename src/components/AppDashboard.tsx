import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Key, 
  Scale, 
  Users,
  LayoutDashboard,
  Database,
  Wallet,
  Briefcase,
  Search,
  Truck,
  Globe,
  TrendingUp,
  Zap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

// (Assuming other dashboard components exist, imported below)
import { KPIBanner } from './dashboard/KPIBanner';
import { DashboardSection } from './dashboard/DashboardSection';
import { DashboardToolCard } from './dashboard/DashboardToolCard';
import { AIDiscoveryMonitor } from './dashboard/AIDiscoveryMonitor';
import { AIMatchingMonitor } from './dashboard/AIMatchingMonitor';
import { TradePipelineMonitor } from './dashboard/TradePipelineMonitor';
import { SystemHealthMonitor } from './dashboard/SystemHealthMonitor';
import { BuyerAcquisitionDashboard } from './BuyerAcquisitionDashboard';
import { CustomerOnboarding } from './CustomerOnboarding';
import { DealPipelineComponent } from './DealPipelineComponent';

export const AppDashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const isAdmin = !!user?.isAdmin;

    const hasPlan = (requiredPlan: 'PRO' | 'BUSINESS') => {
      if (isAdmin) return true;
      const tiers: Record<string, number> = { 'STARTER': 0, 'PRO': 1, 'BUSINESS': 2 };
      const userTier = tiers[user?.subscriptionPlan || 'STARTER'] || 0;
      const requiredTier = tiers[requiredPlan] || 0;
      return userTier >= requiredTier;
    };

    const tools = [
        { id: 'legacy-dashboard', name: isAdmin ? 'Admin Dashboard' : 'User Workspace Overview', desc: 'System analytics, active deals, and core network matrix', icon: <LayoutDashboard className="w-6 h-6" />, link: isAdmin ? '/admin' : '/workspace', locked: false },
        { id: 'wallet-node', name: 'Sovereign Wallet', desc: 'View trade balance, initiate bank withdrawals and settlements', icon: <Wallet className="w-6 h-6" />, link: '/wallet', locked: !hasPlan('PRO') },
        { id: 'corporate-registry', name: 'Corporate Registry', desc: 'Business legal incorporation (Companies Act 2007)', icon: <Building2 className="w-6 h-6" />, link: '/registry', locked: !hasPlan('PRO') },
        { id: 'b2b-registration', name: 'B2B Partner Matrix', desc: 'Register international wholesale buyers & global partners', icon: <Users className="w-6 h-6" />, link: '/b2b', locked: !hasPlan('PRO') },
        { id: 'legal-hub', name: 'Global Legal Hub', desc: 'Draft and issue non-disclosure & international trading agreements', icon: <Scale className="w-6 h-6" />, link: '/legal', locked: !hasPlan('PRO') },
        { id: 'api-management', name: 'API Key Access', desc: 'Connect WordPress, Shopify, or Mobile App modules', icon: <Key className="w-6 h-6" />, link: '/keys', locked: !hasPlan('BUSINESS') },
        { id: 'micro-deals', name: 'Micro-Deals & Gigs Matcher', desc: 'Freelance brokerage and fast micro-deals', icon: <Briefcase className="w-6 h-6" />, link: '/gigs', locked: !hasPlan('PRO') },
        { id: 'logistics-matrix', name: 'Logistics Matrix', desc: 'Real-time DHL tracking with live maps', icon: <Truck className="w-6 h-6" />, link: '/logistics', locked: !hasPlan('PRO') },
        { id: 'global-trade', name: 'AI Global Trade Platform', desc: 'Real-time trade intelligence, dynamic matchmaking', icon: <Globe className="w-6 h-6" />, link: '/trade-platform', locked: !hasPlan('PRO') }
    ];

    return (
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-slate-900">
            <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-white tracking-tight">NexGen Central Node</h1>
                  <p className="text-sm text-slate-400">Autonomous Enterprise Matrix Interface</p>
                </div>
                <div className="flex items-center gap-3">
                   <Button variant="secondary" onClick={() => navigate('/wallet')}>
                     <Wallet className="w-4 h-4 mr-2" />
                     Wallet
                   </Button>
                   <Button variant="authorization">
                     Live Diagnostics Active
                   </Button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tools.map(tool => (
                <Card key={tool.id} className="flex flex-col gap-4 hover:border-indigo-500 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="text-indigo-400">{tool.icon}</div>
                    <h3 className="font-semibold text-white">{tool.name}</h3>
                  </div>
                  <p className="text-sm text-slate-400 flex-1">{tool.desc}</p>
                  <Button onClick={() => navigate(tool.locked ? '/pricing' : tool.link)} className="w-full">
                    {tool.locked ? 'Upgrade' : 'Open'}
                  </Button>
                </Card>
              ))}
            </div>

            <div className="space-y-8">
                <DashboardSection title="AI Intelligence">
                  <AIDiscoveryMonitor status="ACTIVE" opportunities={[]} />
                  <AIMatchingMonitor totalMatches={0} avgScore={0} tiers={{}} />
                  <TradePipelineMonitor discovery={0} matching={0} negotiation={0} completed={0} />
                </DashboardSection>

                <div className="border border-white/5 bg-white/[0.02] p-8 rounded-2xl">
                    <h2 className="text-xl font-bold text-white mb-6">Live Deal Scan Pipeline</h2>
                    <DealPipelineComponent />
                </div>
            </div>
        </div>
    );
}
