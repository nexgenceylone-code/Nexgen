import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight, ShieldCheck, TrendingUp, Globe2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { GlobalFooter } from './GlobalFooter';
import { B2BPartnerRegistration } from './B2BPartnerRegistration';
import { Navbar } from './Navbar';
import { Features, HowItWorks, FAQ } from './landingSections';

export const CorporateLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  React.useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const packages = [
    { 
      id: "STARTER",
      name: "Starter", 
      price: "$49", 
      desc: "Ideal for individual exporters initiating market entry.",
      features: ["AI Market Opportunity Report", "Buyer Requirement Analysis", "Supplier Profile Review"] 
    },
    { 
      id: "PRO",
      name: "Professional", 
      price: "$99/mo", 
      desc: "For expanding manufacturers seeking consistent trade leads.",
      features: ["Continuous AI Buyer Monitoring", "Priority Matching Scorecard", "Real-time Trade Opportunity Alerts"] 
    },
    { 
      id: "BUSINESS",
      name: "Business Suite", 
      price: "$299/mo", 
      desc: "Complete global trade ecosystem with automated settlement.",
      features: ["Premium Live AI Trade Intelligence", "Automated Contract Drafting Pipeline", "Priority Verification Support"] 
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-36 pb-28 flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        {/* Abstract futuristic grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-950/10 via-black to-black z-0 pointer-events-none"></div>

        {/* Dynamic badge to show real-world target metrics */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/30 border border-cyan-500/25 mb-8 text-cyan-400 text-xs font-bold uppercase tracking-wider z-10"
        >
          <Globe2 className="w-3.5 h-3.5 animate-spin-slow" />
          Sri Lanka's Premier High-Frequency Trade Ecosystem
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-8xl font-black mb-8 uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400 z-10 leading-none"
        >
          NEXGEN AI <br />
          <span className="text-cyan-500">Trade Intelligence</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-zinc-400 mb-12 max-w-3xl z-10 leading-relaxed font-medium"
        >
          Find global enterprise buyers. Discover verified high-margin import demands. 
          Grow your export revenue backed by search-grounded AI intelligence.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 z-10 w-full sm:w-auto"
        >
          <a 
            href="#register" 
            className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-white font-bold rounded-xl transition-all shadow-[0_4px_20px_rgba(6,182,212,0.25)] flex items-center justify-center gap-2 text-base"
          >
            Register Your Enterprise
            <ArrowRight className="w-5 h-5" />
          </a>
          <a 
            href="#features" 
            className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-base"
          >
            Explore Platform Features
          </a>
        </motion.div>

        {/* Subtle trust signal */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-zinc-500 text-xs uppercase tracking-widest z-10"
        >
          <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-cyan-500" /> CHAMBER AUDITED</span>
          <span className="flex items-center gap-1.5"><TrendingUp className="w-4 h-4 text-cyan-500" /> REAL-TIME ANALYTICS</span>
          <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-cyan-500" /> 24/7 AUTO DISCOVERY</span>
        </motion.div>
      </section>

      {/* Main Feature Sections */}
      <Features />
      <HowItWorks />

      {/* Pricing & Packages Section */}
      <section className="py-24 bg-zinc-950 border-t border-b border-zinc-900" id="pricing">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-sm font-black tracking-widest text-cyan-500 uppercase mb-4">Enterprise Pricing</h2>
            <p className="text-4xl md:text-5xl font-black uppercase tracking-tight text-white max-w-3xl mx-auto leading-tight">
              Select Your Revenue Optimization Package
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-black border border-zinc-900 p-8 rounded-2xl flex flex-col gap-6 hover:border-cyan-500/40 hover:shadow-[0_12px_40px_rgba(6,182,212,0.03)] transition-all duration-300 relative group"
              >
                {i === 1 && (
                  <div className="absolute top-0 right-8 transform -translate-y-1/2 bg-cyan-600 text-white font-black text-[10px] uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
                    Most Popular
                  </div>
                )}
                
                <h3 className="text-2xl font-black text-white group-hover:text-cyan-400 transition-colors">{pkg.name}</h3>
                <p className="text-zinc-400 text-xs leading-relaxed">{pkg.desc}</p>
                <div className="flex items-baseline gap-1 my-2">
                  <span className="text-4xl md:text-5xl font-black text-white">{pkg.price.split('/')[0]}</span>
                  {pkg.price.includes('/') && (
                    <span className="text-zinc-500 text-sm font-medium">/{pkg.price.split('/')[1]}</span>
                  )}
                </div>

                <div className="h-[1px] bg-zinc-900"></div>

                <ul className="space-y-4 flex-grow">
                  {pkg.features.map(f => (
                    <li key={f} className="flex items-start gap-3 text-zinc-300 text-sm">
                      <Check className="text-cyan-500 w-4 h-4 mt-0.5 flex-shrink-0" /> 
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button 
                  onClick={() => navigate(`/checkout?plan=${pkg.id}`)}
                  className={`w-full px-6 py-4 font-bold rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                    i === 1 
                      ? 'bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 text-white shadow-lg' 
                      : 'bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-zinc-300 hover:text-white border border-zinc-850'
                  }`}
                >
                  Select {pkg.name}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* FAQ Section */}
      <FAQ />

      {/* Registration Section */}
      <section id="register" className="py-24 bg-black relative">
        <div className="absolute inset-0 bg-radial-gradient from-cyan-950/5 via-transparent to-transparent pointer-events-none"></div>
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black tracking-widest text-cyan-500 uppercase mb-4">Onboarding Gateway</h2>
            <p className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white mb-4">
              Get Started with NEXGEN Today
            </p>
            <p className="text-zinc-400 text-sm max-w-lg mx-auto leading-relaxed">
              Register your trade partner account to access the AI discovery dashboard and verify your export credentials.
            </p>
          </div>
          <div className="bg-zinc-950 border border-zinc-900 p-8 md:p-12 rounded-3xl shadow-xl">
            <B2BPartnerRegistration />
          </div>
        </div>
      </section>
      
      <GlobalFooter />
    </div>
  );
};
