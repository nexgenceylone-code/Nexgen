import React, { useState } from 'react';
import { ShieldCheck, Zap, Lock, Search, FileText, TrendingUp, HelpCircle, ChevronDown, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Features: React.FC = () => {
  const list = [
    { 
      icon: Search, 
      title: "Global Market Discovery", 
      desc: "Live trade search powered by search-grounded AI engines to query international registers, customs databases, and import requirements in real-time." 
    },
    { 
      icon: Zap, 
      title: "Real-time Trade Matchmaking", 
      desc: "Instant matching of global buyer RFQs with verified Sri Lankan manufacturers based on production scale, quality audits, and export readiness." 
    },
    { 
      icon: ShieldCheck, 
      title: "Verified Enterprise Network", 
      desc: "Every buyer and supplier in our ecosystem undergoes multi-step registration checks, company beautification audits, and secure validation." 
    }
  ];

  return (
    <section className="py-24 bg-black relative overflow-hidden" id="features">
      <div className="absolute inset-0 bg-radial-gradient from-cyan-950/10 via-transparent to-transparent pointer-events-none"></div>
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-sm font-black tracking-widest text-cyan-500 uppercase mb-4">Enterprise Capabilities</h2>
          <p className="text-4xl md:text-5xl font-black uppercase tracking-tight text-white max-w-3xl mx-auto leading-tight">
            Engineered for high-yield international trade
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {list.map((f, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="p-8 bg-zinc-950/40 border border-zinc-900 rounded-2xl hover:border-cyan-500/30 transition-all duration-300 group hover:shadow-[0_10px_30px_rgba(6,182,212,0.03)]"
            >
              <div className="w-12 h-12 bg-cyan-950/30 border border-cyan-800/20 rounded-xl flex items-center justify-center text-cyan-500 mb-6 group-hover:scale-110 transition-transform duration-300">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white tracking-tight">{f.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      title: "Enterprise Registration",
      desc: "Complete your corporate profile, state your trade classifications (HS codes), and provide verified business credentials."
    },
    {
      title: "AI Opportunity Ingestion",
      desc: "Our live discovery layer continuous crawls, verifies, and analyzes high-frequency export opportunities matched to your capabilities."
    },
    {
      title: "Secure Settlement",
      desc: "Negotiate backed by automated contract drafting, logistics rate estimation, and escrow-secured trade clearing pipelines."
    }
  ];

  return (
    <section className="py-24 bg-zinc-950 border-t border-b border-zinc-900" id="how-it-works">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-sm font-black tracking-widest text-cyan-500 uppercase mb-4">Operational Blueprint</h2>
          <p className="text-4xl md:text-5xl font-black uppercase tracking-tight text-white max-w-3xl mx-auto leading-tight">
            How NEXGEN powers global exports
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left relative">
          {steps.map((step, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="flex flex-col relative"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-cyan-950/40 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-black text-lg">
                  0{i + 1}
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute left-[30%] right-[-10%] top-6 h-[1px] bg-gradient-to-r from-cyan-500/20 to-transparent z-0"></div>
                )}
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">{step.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      q: "How are buyer payments and trade deals protected on NEXGEN?",
      a: "NEXGEN enforces a server-secured Escrow Vault for all confirmed deals. Funds are held safely in escrow during production and logistics, and released to the supplier only upon verified delivery, ensuring 100% protection against trade default."
    },
    {
      q: "What is NEXGEN's platform commission model?",
      a: "NEXGEN operates on a transparent, server-enforced fixed 5% platform commission on completed trades. Commission is calculated automatically server-side upon deal settlement. There are no hidden fees, and all ledger records are available in real-time in your workspace."
    },
    {
      q: "What export sectors does the NEXGEN platform support?",
      a: "Our core search grounding, indexing, and compliance models are fully optimized for priority international export segments, including premium orthodox tea, sustainable apparel (GOTS/OEKO-TEX certified), organic cinnamon/spices, and ethically-sourced Ceylon gems."
    },
    {
      q: "How does the search grounding technology guarantee real trade data?",
      a: "Unlike standard AI generators that fabricate names, our Live Trade Intelligence Layer leverages a multi-step search connector architecture. It queries active public customs logs, Chamber directories, and live import-export gateways using real-time search grounding, verifying everything through an automated analysis pipeline before presenting it to you."
    },
    {
      q: "Is there local persistence for our trade negotiations and metrics?",
      a: "Yes. All corporate records, B2B registrations, negotiated deals, pipeline metrics, and system log audits are securely persisted inside cloud-hosted Firestore databases, ensuring durability and multi-device access."
    },
    {
      q: "Can I upgrade or downgrade my revenue packages at any time?",
      a: "Absolutely. Our plans scale natively from the Starter report tier up to our Business Suite. All transactions are billed securely, with immediate access to advanced AI matching and contract-clearing pipelines."
    }
  ];

  return (
    <section className="py-24 bg-black" id="faq">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-sm font-black tracking-widest text-cyan-500 uppercase mb-4">FAQ</h2>
          <p className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white">
            Frequently Asked Questions
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((f, i) => {
            const isOpen = openIndex === i;
            return (
              <div 
                key={i} 
                className="border border-zinc-900 rounded-xl bg-zinc-950/40 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full py-5 px-6 flex items-center justify-between text-left text-white hover:text-cyan-400 transition-colors focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="font-bold pr-4 flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                    {f.q}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-zinc-500 transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180 text-cyan-500' : ''}`} />
                </button>
                
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 pt-1 text-zinc-400 text-sm leading-relaxed pl-14 border-t border-zinc-900/50">
                        {f.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
