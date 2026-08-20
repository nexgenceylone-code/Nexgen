import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Truck, 
  Bell, 
  Zap, 
  CheckCircle, 
  AlertCircle, 
  Globe, 
  Settings,
  RefreshCcw,
  MessageSquare
} from 'lucide-react';
import { motion } from 'motion/react';

interface Plugin {
  id: string;
  name: string;
  description: string;
  status: 'ACTIVE' | 'PENDING' | 'ERROR';
  icon: React.ReactNode;
}

export const IntegrationDashboard: React.FC = () => {
  const [plugins, setPlugins] = useState<Plugin[]>([
    {
      id: 'payhere',
      name: 'PayHere Gateway',
      description: 'Sri Lankan LKR Payment Gateway with Card/Bank support.',
      status: 'ACTIVE',
      icon: <CreditCard className="w-5 h-5" />
    },
    {
      id: 'paypal',
      name: 'PayPal International',
      description: 'Global USD payment processing and auto-settlements.',
      status: 'ACTIVE',
      icon: <Globe className="w-5 h-5" />
    },
    {
      id: 'dhl',
      name: 'DHL Logistics',
      description: 'Real-time global tracking and shipping rate calculator.',
      status: 'ACTIVE',
      icon: <Truck className="w-5 h-5" />
    },
    {
      id: 'domestic-tracking',
      name: 'Domestic Tracking',
      description: 'Localized tracking for Sri Lankan courier services.',
      status: 'ACTIVE',
      icon: <CheckCircle className="w-5 h-5" />
    },
    {
      id: 'whatsapp-notify',
      name: 'WhatsApp Engine',
      description: 'Automated deal alerts and transaction receipts via WhatsApp.',
      status: 'ACTIVE',
      icon: <MessageSquare className="w-5 h-5" />
    },
    {
      id: 'email-pro',
      name: 'Enterprise Email',
      description: 'Professional B2B email dispatch with verification tracking.',
      status: 'ACTIVE',
      icon: <Bell className="w-5 h-5" />
    },
    {
      id: 'wallet-guard',
      name: 'Wallet Guardian',
      description: 'Enhanced security and auditing for transaction ledger.',
      status: 'ACTIVE',
      icon: <Zap className="w-5 h-5" />
    }
  ]);

  const [lastCheck, setLastCheck] = useState<string>(new Date().toLocaleTimeString());

  const refreshPlugins = () => {
    // Simulate refreshing statuses
    setLastCheck(new Date().toLocaleTimeString());
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-sans tracking-tight">System Integration Dashboard</h1>
            <p className="text-slate-500 font-mono text-xs">SellaFlow Pro Plugins & Gateway Status</p>
          </div>
          <button 
            onClick={refreshPlugins}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <RefreshCcw className="w-4 h-4" />
            Refresh Status
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plugins.map((plugin) => (
            <motion.div
              key={plugin.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  {plugin.icon}
                </div>
                <div className={`px-2 py-1 rounded text-[10px] font-bold font-mono ${
                  plugin.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {plugin.status}
                </div>
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{plugin.name}</h3>
              <p className="text-sm text-slate-500 mb-4">{plugin.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">Configure</button>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <CheckCircle className="w-3 h-3 text-emerald-500" />
                  Synced
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <footer className="mt-12 p-6 bg-indigo-900 rounded-2xl text-white flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-xl font-bold mb-1 italic">Enterprise Mode Active</h2>
            <p className="text-indigo-200 text-sm">All business growth plugins have been initialized and deployed to the production environment.</p>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">100%</div>
              <div className="text-[10px] uppercase tracking-widest text-indigo-300 font-mono">Uptime</div>
            </div>
            <div className="h-10 w-px bg-indigo-700"></div>
            <div className="text-center">
              <div className="text-2xl font-bold">LIVE</div>
              <div className="text-[10px] uppercase tracking-widest text-indigo-300 font-mono">Gateway</div>
            </div>
          </div>
        </footer>

        <div className="mt-8 text-center text-slate-400 text-[10px] font-mono">
          LAST GLOBAL SYNC: {lastCheck} | SYSTEM ID: SF-PRO-ENTERPRISE-2026
        </div>
      </div>
    </div>
  );
};
