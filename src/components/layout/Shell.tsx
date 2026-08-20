import React, { useState } from 'react';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Target, Briefcase, Zap, PhoneCall, FileText, CreditCard, DollarSign, Plug, ShieldCheck, ClipboardList, Settings, Menu, X, Truck, Globe, Award, BarChart2, Mail } from 'lucide-react';
import { LanguageSwitcher, useLanguage } from '../LanguageSwitcher';

const Header = ({ onToggleMobileMenu, mobileMenuOpen }: { onToggleMobileMenu: () => void; mobileMenuOpen: boolean }) => {
  const { mode, setMode } = useWorkspace();

  const toggleMode = () => {
    if (mode === 'LIVE') {
      setMode('DEMO');
    } else {
      setMode('LIVE');
    }
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-6 lg:px-8 py-4 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleMobileMenu}
          aria-label="Toggle mobile menu"
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg bg-slate-900 border border-slate-800"
          style={{ minHeight: '48px', minWidth: '48px' }}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        <div className="flex items-center gap-3">
          <h1 className="text-xl lg:text-2xl font-black tracking-tighter text-white">NEXGEN <span className="text-indigo-500">MATRIX™</span></h1>
          <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${mode === 'LIVE' ? 'bg-emerald-950 text-emerald-400 border-emerald-800' : 'bg-purple-950 text-purple-400 border-purple-800'}`}>
            {mode}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <LanguageSwitcher />
        <button 
          onClick={toggleMode}
          className={`hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${mode === 'LIVE' ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-900/20' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}
          style={{ minHeight: '48px' }}
        >
          {mode === 'LIVE' ? 'DEMO MODE' : 'LIVE MODE'}
        </button>
      </div>
    </header>
  );
};

export const Shell = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { name: t('nav.home'), path: '/dashboard', icon: LayoutDashboard },
    { name: 'Deal Email Center', path: '/email-center', icon: Mail },
    { name: 'Deal Activation Hub', path: '/activation', icon: Zap },
    { name: 'First Revenue (24H)', path: '/revenue-hub', icon: DollarSign },
    { name: t('nav.globalDiscovery'), path: '/b2b', icon: Globe },
    { name: t('nav.microDeals'), path: '/admin', icon: Award },
    { name: t('nav.dealPipeline'), path: '/admin', icon: Briefcase },
    { name: t('nav.matches'), path: '/workspace', icon: Target },
    { name: t('nav.negotiation'), path: '/workspace', icon: PhoneCall },
    { name: t('nav.revenue'), path: '/registry', icon: DollarSign },
    { name: t('nav.aiIntelligence'), path: '/trade-platform', icon: Zap },
    { name: t('nav.analytics'), path: '/about', icon: BarChart2 },
    { name: t('nav.settings'), path: '/keys', icon: Settings },
  ];

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col">
      <Header onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)} mobileMenuOpen={mobileMenuOpen} />
      <div className="flex flex-1 relative">
        {/* Desktop Sidebar */}
        <nav className="hidden lg:block w-72 bg-slate-950 border-r border-slate-800 min-h-[calc(100vh-73px)] p-6 space-y-1.5 shrink-0">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 px-3">Enterprise Command</div>
          {navItems.map((item, idx) => (
            <button
              key={`${item.name}-${idx}`}
              onClick={() => handleNavClick(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all ${location.pathname === item.path ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}
              style={{ minHeight: '48px' }}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{item.name}</span>
            </button>
          ))}
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute inset-0 z-40 bg-black/80 backdrop-blur-md flex flex-col p-6 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-3">Navigation Menu</div>
            {navItems.map((item, idx) => (
              <button
                key={`mob-${item.name}-${idx}`}
                onClick={() => handleNavClick(item.path)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-lg font-bold transition-all ${location.pathname === item.path ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-900 hover:text-white'}`}
                style={{ minHeight: '48px' }}
              >
                <item.icon className="w-6 h-6 shrink-0 text-indigo-400" />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

