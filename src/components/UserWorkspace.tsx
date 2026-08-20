import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  ShieldCheck, 
  Clock, 
  MessageSquare, 
  Globe,
  Bell,
  Wallet,
  CreditCard,
  ArrowUpRight,
  User as UserIcon,
  Zap,
  BrainCircuit,
  Fingerprint,
  TrendingUp,
  Search,
  CheckCircle2,
  Activity,
  Briefcase,
  GitMerge,
  Server,
  RefreshCw,
  Mail,
  Truck,
  Palette,
  Type
} from 'lucide-react';
import { collection, query, onSnapshot, orderBy, db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { LegalHub } from './LegalHub';
import { CorporateRegistry } from './CorporateRegistry';
import { B2BPartnerRegistration } from './B2BPartnerRegistration';
import { APIKeyManagement } from './APIKeyManagement';
import { WalletDashboard } from './WalletDashboard';
import { AIChatBot } from './AIChatBot';
import { AutonomousDiscovery } from './AutonomousDiscovery';
import { LogisticsTracker } from './LogisticsTracker';
import { beautifyBuyerName } from '../lib/companyBeautifier';
import { BuyerWorkspace } from './BuyerWorkspace';
import { SupplierWorkspace } from './SupplierWorkspace';

interface MarketRFQ {
  id: string;
  buyerName: string;
  country: string;
  productRequirement: string;
  status: string;
  buyerContact?: string;
  commissionPaid?: number;
  isLocalTrade?: number;
  aiCoordinationStatus?: string;
  createdAt: string;
  dealValue?: string | number;
  commissionRate?: string | number;
  commissionEarned?: string | number;
}

const themeStyles = {
  cyan: {
    accentText: 'text-cyan',
    accentBg: 'bg-cyan',
    accentBorder: 'border-cyan/30',
    accentGlow: 'shadow-[0_0_15px_rgba(0,229,255,0.15)]',
    textGradient: 'from-white via-white to-cyan/95',
    iconText: 'text-cyan',
    buttonHover: 'hover:bg-cyan/20 hover:border-cyan/50',
    pulseDot: 'bg-cyan',
    badge: 'bg-cyan/10 text-cyan border-cyan/20',
    btnBg: 'bg-cyan hover:bg-cyan/90',
    lightGlow: 'rgba(0, 229, 255, 0.15)',
    glowClass: 'shadow-[0_0_20px_rgba(0,229,255,0.2)]'
  },
  gold: {
    accentText: 'text-amber-500',
    accentBg: 'bg-amber-500',
    accentBorder: 'border-amber-500/30',
    accentGlow: 'shadow-[0_0_15px_rgba(245,158,11,0.15)]',
    textGradient: 'from-white via-white to-amber-500/95',
    iconText: 'text-amber-500',
    buttonHover: 'hover:bg-amber-500/20 hover:border-amber-500/50',
    pulseDot: 'bg-amber-500',
    badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    btnBg: 'bg-amber-500 hover:bg-amber-600',
    lightGlow: 'rgba(245, 158, 11, 0.15)',
    glowClass: 'shadow-[0_0_20px_rgba(245,158,11,0.2)]'
  },
  emerald: {
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-400',
    accentBorder: 'border-emerald-400/30',
    accentGlow: 'shadow-[0_0_15px_rgba(52,211,153,0.15)]',
    textGradient: 'from-white via-white to-emerald-400/95',
    iconText: 'text-emerald-400',
    buttonHover: 'hover:bg-emerald-400/20 hover:border-emerald-400/50',
    pulseDot: 'bg-emerald-400',
    badge: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
    btnBg: 'bg-emerald-400 hover:bg-emerald-500',
    lightGlow: 'rgba(52, 211, 153, 0.15)',
    glowClass: 'shadow-[0_0_20px_rgba(52,211,153,0.2)]'
  },
  sapphire: {
    accentText: 'text-indigo-400',
    accentBg: 'bg-indigo-400',
    accentBorder: 'border-indigo-400/30',
    accentGlow: 'shadow-[0_0_15px_rgba(129,140,248,0.15)]',
    textGradient: 'from-white via-white to-indigo-400/95',
    iconText: 'text-indigo-400',
    buttonHover: 'hover:bg-indigo-400/20 hover:border-indigo-400/50',
    pulseDot: 'bg-indigo-400',
    badge: 'bg-indigo-400/10 text-indigo-400 border-indigo-400/20',
    btnBg: 'bg-indigo-400 hover:bg-indigo-500',
    lightGlow: 'rgba(129, 140, 248, 0.15)',
    glowClass: 'shadow-[0_0_20px_rgba(129,140,248,0.2)]'
  }
};

export const UserWorkspace: React.FC = () => {
  const { user } = useAuth();
  const [themeColor, setThemeColor] = useState<'cyan' | 'gold' | 'emerald' | 'sapphire'>(() => {
    return (localStorage.getItem('dashboard_theme_color') as any) || 'cyan';
  });
  const [themeFont, setThemeFont] = useState<'sans' | 'mono' | 'space'>(() => {
    return (localStorage.getItem('dashboard_theme_font') as any) || 'sans';
  });

  const [isVerified, setIsVerified] = useState(false);
  const [trustScore, setTrustScore] = useState(65);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'corporate_registrations'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => d.data());
      const userDocs = docs.filter((d: any) => d.userEmail === user.email);
      if (userDocs.length > 0) {
        setIsVerified(true);
        setTrustScore(98);
      } else {
        setIsVerified(false);
        setTrustScore(65);
      }
    });
    return unsubscribe;
  }, [user]);

  const activeTheme = themeStyles[themeColor];

  const getFontClass = () => {
    if (themeFont === 'mono') return 'font-mono';
    if (themeFont === 'space') return 'font-space';
    return 'font-sans';
  };

  const handleSetThemeColor = (color: 'cyan' | 'gold' | 'emerald' | 'sapphire') => {
    setThemeColor(color);
    localStorage.setItem('dashboard_theme_color', color);
  };

  const handleSetThemeFont = (font: 'sans' | 'mono' | 'space') => {
    setThemeFont(font);
    localStorage.setItem('dashboard_theme_font', font);
  };

  const [myTransactions, setMyTransactions] = useState<any[]>([]);
  const [myCapturedDeals, setMyCapturedDeals] = useState<MarketRFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [unlockingId, setUnlockingId] = useState<string | null>(null);
  const [coordinatingId, setCoordinatingId] = useState<string | null>(null);
  const [concludingId, setConcludingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'buyer' | 'supplier' | 'transactions' | 'business' | 'logistics'>('dashboard');

  useEffect(() => {
    if (user) {
      if (user.role === 'buyer' || user.businessType === 'buyer') {
        setActiveTab('buyer');
      } else if (user.role === 'supplier' || user.businessType === 'supplier') {
        setActiveTab('supplier');
      }
    }
  }, [user]);

  const fetchMyCapturedDeals = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/market/my-deals/${user.uid}`);
      const data = await res.json();
      setMyCapturedDeals(data);
    } catch (err) {
      console.error("Captured deals fetch failed:", err);
    }
  };

  const coordinateDeal = async (rfqId: string) => {
    if (!user) return;
    setCoordinatingId(rfqId);
    try {
      const res = await fetch('/api/market/ai-coordinate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rfqId, userId: user.uid })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        fetchMyCapturedDeals();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error("Coordination failed:", err);
    } finally {
      setTimeout(() => {
        setCoordinatingId(null);
        fetchMyCapturedDeals();
      }, 3500);
    }
  };

  const unlockDeal = async (rfqId: string) => {
    if (!user) return;
    setUnlockingId(rfqId);
    try {
      const res = await fetch('/api/market/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rfqId, userId: user.uid })
      });
      const data = await res.json();
      if (data.success) {
        alert("සාර්ථකයි! ගනුදෙනුව පරීක්ෂා කර සක්‍රිය කරන ලදී. දැන් ඔබට ගැනුම්කරුගේ තොරතුරු ලැබෙනු ඇත.");
        fetchMyCapturedDeals();
      } else {
        alert("දෝෂයකි: " + (data.error || "නැවත උත්සාහ කරන්න."));
      }
    } catch (err) {
      console.error("Unlock failed:", err);
      alert("සම්බන්ධතාවයේ දෝෂයකි. කරුණාකර නැවත උත්සාහ කරන්න.");
    } finally {
      setUnlockingId(null);
    }
  };

  const concludeDeal = async (rfqId: string) => {
    if (!user) return;
    setConcludingId(rfqId);
    try {
      const res = await fetch('/api/market/conclude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rfqId, userId: user.uid })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        fetchMyCapturedDeals();
        if (user?.uid) {
          const txRes = await fetch(`/api/wallet/${encodeURIComponent(user.uid)}/transactions`);
          if (txRes.ok) {
            const txData = await txRes.json();
            if (Array.isArray(txData)) {
              setMyTransactions(txData);
            }
          }
        }
      } else {
        alert("දෝෂයකි: " + (data.error || "නැවත උත්සාහ කරන්න."));
      }
    } catch (err) {
      console.error("Conclude failed:", err);
      alert("සම්බන්ධතාවයේ දෝෂයකි. කරුණාකර නැවත උත්සාහ කරන්න.");
    } finally {
      setConcludingId(null);
    }
  };

  useEffect(() => {
    fetchMyCapturedDeals();
    
    if (!user || !user.uid) {
      setLoading(false);
      return;
    }

    const fetchTxs = async () => {
      try {
        const res = await fetch(`/api/wallet/${encodeURIComponent(user.uid)}/transactions`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setMyTransactions(data);
          }
        }
      } catch (e) {
        console.warn("Failed to fetch transactions:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchTxs();
    const interval = setInterval(fetchTxs, 15000); // Poll every 15s

    return () => clearInterval(interval);
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    if (user && user.uid) {
      try {
        const res = await fetch(`/api/wallet/${encodeURIComponent(user.uid)}/transactions`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setMyTransactions(data);
          }
        }
      } catch (e) {
        console.warn("Refresh failed:", e);
      }
    }
    fetchMyCapturedDeals();
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <div className={`flex-1 overflow-y-auto p-4 md:p-8 bg-dark-bg ${getFontClass()}`}>
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${activeTheme.badge} text-[10px] font-black uppercase tracking-widest mb-3`}>
             <BrainCircuit className="w-3 h-3 animate-pulse" /> Partner Interface Activated
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-1 uppercase tracking-tight">
             ව්‍යාපාරික <span className={`bg-clip-text text-transparent bg-gradient-to-r ${activeTheme.textGradient}`}>පර්යන්තය</span>
          </h1>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold">NexGen Global Trade & Asset Management</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-6 px-6 py-3 glass-morphism rounded-2xl border border-white/5">
             <div className="text-center border-r border-white/10 pr-6">
                <span className="text-[8px] uppercase text-white/40 block font-black mb-1">Active Deals</span>
                <span className="text-xl font-mono text-white font-black">{myTransactions.length}</span>
             </div>
             <div className="text-center">
                <span className="text-[8px] uppercase text-white/40 block font-black mb-1">Trust Score</span>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xl font-mono ${trustScore > 80 ? 'text-emerald-400' : 'text-amber-400'} font-black`}>{trustScore}%</span>
                  {isVerified && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                </div>
             </div>
          </div>
          
          <button 
            onClick={() => alert("අලුත් දැනුම්දීම් නොමැත.")}
            className={`p-4 glass-card rounded-2xl text-white/50 hover:${activeTheme.accentText} transition-all border border-white/5`}
          >
            <Bell className="w-5 h-5" />
          </button>
          
          <div className={`flex items-center gap-3 glass-morphism px-4 py-3 rounded-2xl border ${activeTheme.accentBorder} ${activeTheme.accentGlow}`}>
             <div className={`w-8 h-8 rounded-full ${activeTheme.badge} flex items-center justify-center border`}>
                <UserIcon className="w-4 h-4" />
             </div>
             <div className="flex flex-col">
                <span className={`text-[10px] font-mono ${activeTheme.accentText} font-bold tracking-tight`}>{user?.email?.split('@')[0]}</span>
                <span className="text-[8px] text-white/40 font-black uppercase tracking-widest">Verified Partner</span>
             </div>
          </div>
        </div>
      </header>

      {/* Design Studio Customizer */}
      <div className="mb-8 p-5 glass-card rounded-3xl border border-white/5 bg-gradient-to-r from-white/[0.01] to-transparent flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl bg-white/5 border ${activeTheme.accentBorder} ${activeTheme.accentText}`}>
            <Palette className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider">පාලක පුවරු සැලසුම් මැදිරිය (Dashboard Design Studio)</h4>
            <p className="text-[10px] text-white/40 uppercase tracking-widest mt-0.5">Customize interface appearance, colors, and typography live</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          {/* Color Chooser */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black uppercase text-white/40 tracking-wider">වර්ණ ගැන්වීම් (Theme Accent):</span>
            <div className="flex flex-wrap items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
              {(['cyan', 'gold', 'emerald', 'sapphire'] as const).map((color) => {
                const colorLabel = { cyan: 'Cyber', gold: 'Ceylon', emerald: 'Wealth', sapphire: 'Royal' }[color];
                const dotColor = { cyan: 'bg-cyan', gold: 'bg-amber-500', emerald: 'bg-emerald-400', sapphire: 'bg-indigo-400' }[color];
                return (
                  <button
                    key={color}
                    onClick={() => handleSetThemeColor(color)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                      themeColor === color 
                        ? 'bg-white/10 text-white border border-white/10' 
                        : 'text-white/40 hover:text-white/70 border border-transparent'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                    {colorLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Chooser */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black uppercase text-white/40 tracking-wider">අකුරු සැකසුම (Typography):</span>
            <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
              {(['sans', 'space', 'mono'] as const).map((font) => {
                const fontLabel = { sans: 'Inter Sans', space: 'Space Grotesk', mono: 'JetBrains Mono' }[font];
                return (
                  <button
                    key={font}
                    onClick={() => handleSetThemeFont(font)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                      themeFont === font 
                        ? 'bg-white/10 text-white border border-white/10' 
                        : 'text-white/40 hover:text-white/70 border border-transparent'
                    }`}
                  >
                    {fontLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modern Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-8 bg-white/5 p-1 rounded-2xl border border-white/5 w-fit">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'dashboard' 
              ? `${activeTheme.accentBg} text-black ${activeTheme.glowClass}` 
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          ව්‍යාපාරික පුවරුව (Dashboard)
        </button>
        <button
          onClick={() => setActiveTab('buyer')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'buyer' 
              ? `${activeTheme.accentBg} text-black ${activeTheme.glowClass}` 
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          මිලදීගැනීම් (Buyer Workspace)
        </button>
        <button
          onClick={() => setActiveTab('supplier')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'supplier' 
              ? `${activeTheme.accentBg} text-black ${activeTheme.glowClass}` 
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          සැපයුම් (Supplier Workspace)
        </button>
        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'transactions' 
              ? `${activeTheme.accentBg} text-black ${activeTheme.glowClass}` 
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          මගේ ගනුදෙනු (My Transactions)
        </button>
        <button
          onClick={() => setActiveTab('business')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'business' 
              ? `${activeTheme.accentBg} text-black ${activeTheme.glowClass}` 
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          ව්‍යාපාරික තොරතුරු (Business Profile)
        </button>
        <button
          onClick={() => setActiveTab('logistics')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'logistics' 
              ? `${activeTheme.accentBg} text-black ${activeTheme.glowClass}` 
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          බෙදාහැරීම් (Logistics Tracker)
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'buyer' ? (
          <motion.div
            key="buyer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <BuyerWorkspace />
          </motion.div>
        ) : activeTab === 'supplier' ? (
          <motion.div
            key="supplier"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <SupplierWorkspace />
          </motion.div>
        ) : activeTab === 'dashboard' ? (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            {/* Financial Core */}
            <section>
              <WalletDashboard />
            </section>

            {/* Global Enterprise Deal Scan Pipeline (Marketplace) */}
            <AutonomousDiscovery onDealClaimed={fetchMyCapturedDeals} />

            {/* Captured Deals - My Operations */}
        <section className="glass-card rounded-3xl p-4 sm:p-6 md:p-8 border border-emerald-500/10">
           <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                 <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                 <h3 className="text-xl font-black text-white uppercase tracking-tight">මගේ සක්‍රීය ගනුදෙනු (My Captured Deals)</h3>
                 <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mt-1">Enterprise Acquisitions in Negotiation</p>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myCapturedDeals.length > 0 ? myCapturedDeals.map((deal) => (
                 <div key={deal.id} className="glass-morphism rounded-2xl p-6 border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col justify-between">
                    <div>
                       <div className="flex justify-between items-start mb-4">
                          <div className="flex flex-col gap-1">
                             <span className="text-[9px] font-mono text-white/30 uppercase font-black">ID: {deal.id.slice(0, 8)}</span>
                             {deal.isLocalTrade === 1 && <span className="text-[7px] bg-emerald-500/10 text-emerald-400 font-black px-1 rounded w-fit italic">LOCAL INTRA-TRADE</span>}
                          </div>
                          <div className="flex flex-col items-end gap-1">
                             <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-md ${deal.commissionPaid ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'}`}>
                                {deal.status === 'CLOSED_SUCCESS' ? 'ගෙවා ඇත (SETTLED)' : deal.commissionPaid ? 'සක්‍රිය කර ඇත (ACTIVE)' : 'තහවුරු වෙමින් පවතී (VERIFYING)'}
                             </span>
                             <span className={`text-[7px] font-black px-1 rounded ${deal.aiCoordinationStatus === 'AI_CONFIRMED' ? 'text-cyan uppercase' : 'text-white/40 italic'}`}>
                                AI: {deal.aiCoordinationStatus}
                             </span>
                          </div>
                       </div>
                       <h4 className="text-lg font-black text-white uppercase mb-1">{deal.buyerName}</h4>
                       <p className="text-xs text-white/50 font-bold uppercase tracking-wide mb-4">{deal.productRequirement}</p>
                       
                       {deal.commissionPaid ? (
                          <div className="space-y-3 mb-4">
                             <div className="p-4 rounded-xl bg-white/5 border border-emerald-500/20 animate-in fade-in slide-in-from-bottom-2 space-y-3">
                                <div>
                                   <div className="text-[8px] uppercase text-white/40 font-black mb-1">Direct Buyer Contact</div>
                                   <div className="text-sm font-mono text-emerald-400 font-black flex items-center gap-2">
                                      <Fingerprint className="w-3.5 h-3.5" /> {deal.buyerContact}
                                   </div>
                                </div>
                                <div>
                                   <div className="text-[8px] uppercase text-white/40 font-black mb-1">Corporate Email Address</div>
                                   <div className="text-sm font-mono text-cyan font-black flex items-center gap-2">
                                      <Mail className="w-3.5 h-3.5" /> {deal.buyerName.toLowerCase().replace(/[^a-z0-9]/g, '')}@{deal.country.length > 2 ? deal.country.toLowerCase().substring(0,3) : "co"}.contact.biz
                                   </div>
                                </div>
                                <div className="pt-2 border-t border-white/5 mt-2">
                                   <div className="text-[8px] uppercase text-white/40 font-black mb-1">Deal Details</div>
                                   <div className="grid grid-cols-2 gap-2 mt-2">
                                      <div className="bg-black/40 rounded-lg p-2 text-center">
                                         <div className="text-[7px] text-white/30 uppercase tracking-widest font-black mb-1">Value</div>
                                         <div className="text-xs text-white font-mono font-black">${parseFloat(deal.dealValue?.toString() || "0") > 0 ? parseFloat(deal.dealValue!.toString()).toLocaleString() : "TBD"}</div>
                                      </div>
                                      <div className="bg-black/40 rounded-lg p-2 text-center">
                                         <div className="text-[7px] text-white/30 uppercase tracking-widest font-black mb-1">Location</div>
                                         <div className="text-xs text-white font-mono font-black truncate">{deal.country}</div>
                                      </div>
                                   </div>
                                </div>
                             </div>

                             {deal.aiCoordinationStatus === 'PENDING' && (
                                <button
                                  onClick={() => coordinateDeal(deal.id)}
                                  disabled={!!coordinatingId}
                                  className="w-full flex items-center justify-center gap-2 py-3 bg-cyan/10 border border-cyan/30 rounded-xl text-cyan text-[10px] font-black uppercase tracking-widest hover:bg-cyan hover:text-black transition-all"
                                >
                                  {coordinatingId === deal.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : <BrainCircuit className="w-3 h-3" />}
                                  {coordinatingId === deal.id ? 'AI සම්බන්ධීකාරක සම්බන්ධ කරමින්...' : 'AI සම්බන්ධීකාරක සක්‍රිය කරන්න (Activate AI)'}
                                </button>
                             )}

                             {deal.aiCoordinationStatus === 'IN_PROGRESS' && (
                                <div className="p-3 bg-cyan/5 border border-cyan/20 rounded-xl flex items-center justify-center gap-3">
                                   <div className="w-2 h-2 bg-cyan rounded-full animate-ping" />
                                   <span className="text-[9px] font-black text-cyan uppercase tracking-widest">AI Negotiating Contract Structure...</span>
                                </div>
                             )}

                              {deal.aiCoordinationStatus === 'AI_CONFIRMED' && (
                                 <div className="space-y-3">
                                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                                       <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">
                                         {deal.status === 'CLOSED_SUCCESS' ? 'Deal Settled successfully' : 'Deal Confirmed by NexGen AI'}
                                       </span>
                                       <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    </div>
                                    {deal.status !== 'CLOSED_SUCCESS' && (
                                       <button
                                         onClick={() => concludeDeal(deal.id)}
                                         disabled={!!concludingId}
                                         className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-500 text-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:scale-105 active:scale-95 transition-all"
                                       >
                                         {concludingId === deal.id ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <TrendingUp className="w-3.5 h-3.5" />}
                                         {concludingId === deal.id ? 'ගනුදෙනුව අවසන් කරමින්...' : 'ගනුදෙනුව පියවා මුදල් ලබාගන්න (Settle & Conclude Deal)'}
                                       </button>
                                    )}
                                 </div>
                              )}
                          </div>
                       ) : (
                          <div className="p-4 rounded-xl bg-black/40 border border-white/5 mb-4 flex items-center justify-center grayscale opacity-50">
                             <span className="text-[9px] font-bold text-white uppercase italic">Contact Hidden • Unlock Required</span>
                          </div>
                       )}
                    </div>

                    {!deal.commissionPaid && (
                       <button 
                         onClick={() => unlockDeal(deal.id)}
                         disabled={!!unlockingId}
                         className="w-full py-4 bg-emerald-500 text-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:scale-105 transition-all"
                       >
                         {unlockingId === deal.id ? 'තොරතුරු ලබා ගනිමින්...' : 'ගනුදෙනුව සක්‍රිය කරන්න (Activate Enterprise Access)'}
                       </button>
                    )}
                 </div>
              )) : (
                 <div className="col-span-full py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/5 rounded-3xl opacity-30">
                    <Package className="w-10 h-10 mb-4" />
                    <p className="text-sm font-black uppercase tracking-widest">No active acquisitions. Claim deals from the radar.</p>
                 </div>
              )}
           </div>
        </section>

        {/* Recent Settlements Grid */}
        <section className="space-y-6">
           <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                 <Activity className="w-4 h-4 text-cyan" /> මෑතකාලීන ගනුදෙනු (Recent Settlements)
              </h3>
              <div className="h-[1px] flex-1 bg-white/5 mx-6" />
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             {myTransactions
                  .filter(tx => {
                     const amount = tx.amount || 0;
                     const strAmount = String(amount);
                     // Heuristic: Remove records with excessive precision
                     if (strAmount.includes('.') && strAmount.split('.')[1].length > 2) return false;
                     return true;
                  })
                  .slice(0, 6)
                  .map((tx, idx) => {
                 const displayBuyer = beautifyBuyerName(tx.buyerName || "Global Client", tx.id);
                 return (
                    <motion.div 
                      key={tx.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="glass-card rounded-2xl p-5 border border-white/5 hover:border-cyan/20 transition-all group"
                    >
                       <div className="flex justify-between items-start mb-4">
                          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 group-hover:border-cyan/30 transition-colors">
                             <TrendingUp className="w-4 h-4 text-emerald-400" />
                          </div>
                          <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-md tracking-tighter ${tx.status === 'CLOSED_SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-cyan/10 text-cyan'}`}>
                             {tx.status}
                          </span>
                       </div>
                       <div className="space-y-1 mb-4">
                          <h4 className="text-sm font-extrabold text-white group-hover:text-cyan transition-colors">{displayBuyer}</h4>
                          <p className="text-[10px] text-white/40 uppercase font-bold tracking-wide">{tx.product || "Export Trade"}</p>
                       </div>
                       <div className="flex justify-between items-end border-t border-white/5 pt-4">
                          <div>
                             <span className="text-[8px] uppercase text-white/20 block font-black mb-1">Contract Value</span>
                            <span className="text-xl font-mono font-black text-white">${(tx.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                             <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          </div>
                       </div>
                    </motion.div>
                 );
              })}
           </div>

           {myTransactions.length === 0 && (
              <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-3xl opacity-30">
                 <Server className="w-8 h-8 mb-4" />
                 <p className="text-[10px] font-black uppercase tracking-widest">No Settlements Logged in Current Cycle</p>
              </div>
           )}
        </section>

        {/* Global Support Nexus */}
        <footer className="glass-card rounded-3xl p-4 sm:p-6 md:p-8 border border-cyan/20 flex flex-col md:flex-row items-center justify-between gap-8 bg-gradient-to-br from-cyan/5 to-transparent backdrop-blur-2xl">
           <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-cyan/10 rounded-full flex items-center justify-center text-cyan shadow-[0_0_20px_rgba(0,229,255,0.1)] border border-cyan/30">
                 <MessageSquare className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-white text-lg font-black uppercase tracking-tight mb-1 italic">NexGen Partner Support Nexus</h3>
                 <p className="text-xs text-white/50 leading-relaxed max-w-lg font-medium uppercase tracking-wider">
                    ඕනෑම ව්‍යාපාරික හෝ තාක්ෂණික ගැටළුවක් සඳහා අපගේ AI සහායකයා සහ ගෝලීය සහාය කණ්ඩායම 24/7 සක්‍රීයයි.
                 </p>
              </div>
           </div>
           <button 
             onClick={() => setIsChatOpen(true)}
             className="w-full md:w-auto bg-white hover:bg-cyan text-black px-10 py-4 rounded-xl font-black uppercase text-[11px] tracking-[0.2em] transition-all shadow-xl hover:scale-105 active:scale-95"
           >
             Open Support Desk
           </button>
        </footer>
        {isChatOpen && <AIChatBot onClose={() => setIsChatOpen(false)} />}
      </motion.div>
    ) : activeTab === 'transactions' ? (
      <motion.div 
        key="transactions"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="space-y-6"
      >
        <div className="glass-card rounded-3xl p-8 border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-cyan" /> 
              සම්පූර්ණ ගනුදෙනු ඉතිහාසය (Full Transaction Ledger)
            </h3>
            <button onClick={handleRefresh} className="p-2 border border-white/10 rounded-lg text-white/40 hover:text-cyan transition-colors">
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-4 text-[10px] font-black uppercase text-white/40 tracking-widest">Date / Time</th>
                  <th className="py-4 text-[10px] font-black uppercase text-white/40 tracking-widest">Description</th>
                  <th className="py-4 text-[10px] font-black uppercase text-white/40 tracking-widest">Type</th>
                  <th className="py-4 text-[10px] font-black uppercase text-white/40 tracking-widest text-right">Value (USD)</th>
                  <th className="py-4 text-[10px] font-black uppercase text-white/40 tracking-widest text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {myTransactions.length > 0 ? myTransactions.map(tx => (
                  <tr key={tx.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 text-[11px] font-mono text-white/60">
                      {tx.timestamp ? new Date(tx.timestamp).toLocaleString() : 'N/A'}
                    </td>
                    <td className="py-4">
                      <div className="text-xs font-black text-white uppercase">{tx.description || tx.product || 'Enterprise Trade'}</div>
                      <div className="text-[9px] text-white/30 font-bold uppercase">{tx.buyerName || 'System Automated'}</div>
                    </td>
                    <td className="py-4">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded border ${
                        tx.type === 'CREDIT' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="text-xs font-mono font-black text-white">
                        {tx.type === 'CREDIT' ? '+' : '-'}${parseFloat(tx.amount || tx.commission || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <span className="text-[9px] font-black text-cyan uppercase tracking-tighter">{tx.status || 'SETTLED'}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="py-20 text-center opacity-20">
                      <div className="flex flex-col items-center gap-2">
                        <Activity className="w-8 h-8 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">No Transactions recorded in the ledger yet.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    ) : activeTab === 'business' ? (
      <motion.div 
        key="business"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="space-y-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <CorporateRegistry />
           <B2BPartnerRegistration />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <APIKeyManagement />
           <LegalHub />
        </div>
      </motion.div>
    ) : (
      <motion.div 
        key="logistics"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <LogisticsTracker />
      </motion.div>
    )}
    </AnimatePresence>
    </div>
  );
};
