import React, { useState, useRef, useEffect } from 'react';
import { X, Send, MessageSquare, Loader2, ArrowUpRight, ShieldCheck, HeartHandshake, PhoneIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function AIChatBot({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<{ text: string; isBot: boolean }[]>([
    { text: "ආයුබෝවන්! NexGen Ceylon සහාය කණ්ඩායම සමඟ සම්බන්ධ වීමට පහතින් විමසීමක් තෝරන්න නැතහොත් පණිවිඩයක් ලියන්න. මම ඔබේ සියලු ගැටළු වලට ක්‍ෂණික පිළිතුරු ලබා දීමට සූදානම්. (Welcome to NexGen Ceylon Intelligent Live Chat support. Write a message or select a topic to get instant support!)", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickOptions = [
     { label: "💳 Wallet & Deposits", text: "How can I deposit funds into my wallet to unlock deals?" },
     { label: "🚀 Tech Support", text: "How does the autonomic B2B broker scouting engine work?" },
     { label: "📦 Trade & RFQs", text: "What is the commission rate and yield for active trade nodes?" }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const triggerWhatsApp = (messageText: string) => {
    const encodedText = encodeURIComponent(`NexGen Support Inquiry: ${messageText}`);
    const url = `https://wa.me/94742962527?text=${encodedText}`;
    window.open(url, '_blank');
  };

  const handleSend = async (customMessage?: string) => {
    const messageToSend = customMessage || input;
    if (!messageToSend.trim() || loading) return;

    // Add user message
    setMessages(prev => [...prev, { text: messageToSend, isBot: false }]);
    if (!customMessage) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: messageToSend })
      });

      if (res.ok) {
        const data = await res.json();
        const reply = data.reply || data.response || "ස්තූතියි ඔබේ පණිවිඩයට. කරුණාකර අප හා සම්බන්ධව සිටින්න.";
        setMessages(prev => [...prev, { text: reply, isBot: true }]);
      } else {
        throw new Error("API call failed");
      }
    } catch (err) {
      console.error("Chat error:", err);
      // Fallback automated intelligent answers
      let fallback = "මම ඔබගේ පණිවිඩය ලැබුණි. NexGen Ceylon පද්ධතිය පිළිබඳව ඕනෑම ගැටළුවක් සඳහා අපගේ සජීවී WhatsApp සහාය සේවාවද (0742962527) අමතන්න පුළුවන්. (I have received your inquiry. For direct human support, you can also connect via WhatsApp link anytime!)";
      const lower = messageToSend.toLowerCase();
      if (lower.includes("wallet") || lower.includes("deposit") || lower.includes("මුදල්") || lower.includes("පේමන්ට්")) {
        fallback = "💳 NexGen Ceylon ගිණුමට මුදල් තැන්පත් කිරීම සඳහා සැබෑ කාඩ්පත් හෝ QR හරහා PayHere මඟින් තැන්පතු කිරීමට, iFrame අවහිර කිරීම් මඟහරවා ගැනීම සඳහා ඇප් එක 'New Tab' එකකින් විවෘත කරන්න.";
      } else if (lower.includes("broker") || lower.includes("node") || lower.includes("trade") || lower.includes("deal")) {
        fallback = "🚀 SellaFlow Ceylon B2B Broker Engine මඟින් ක්‍රියාත්මක වන Global Trade Nodes මඟින් දෛනිකව ලාභදායී අපනයන සහ දේශීය B2B ගනුදෙනු Scout කරනු ලබයි. Broker ගාස්තු Verify වූ පසු deal එක 'Conclude' කර ඔබගේ ලාභය Wallet එකට ලබාගත හැක.";
      }
      setMessages(prev => [...prev, { text: fallback, isBot: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="fixed bottom-8 right-8 w-96 max-w-[95vw] h-[500px] rounded-3xl border border-cyan/40 z-[100] flex flex-col shadow-[0_10px_40px_rgba(6,182,212,0.15)] bg-slate-950/95 overflow-hidden backdrop-blur-sm"
    >
      {/* Header with Branding */}
      <div className="p-4 bg-gradient-to-r from-cyan/10 to-teal/10 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-cyan rounded-full flex items-center justify-center text-black shadow-lg">
              <MessageSquare className="w-5 h-5 fill-current" />
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full animate-pulse"></span>
          </div>
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              NexGen Live AI Support
            </h3>
            <p className="text-[9px] text-cyan font-mono tracking-widest uppercase">ONLINE NOW • INTELLIGENT BOT</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div 
            key={i} 
            className={`p-3 rounded-2xl text-xs leading-relaxed ${m.isBot ? 'bg-white/5 text-white/95 border border-white/5' : 'bg-cyan text-black font-semibold ml-auto'} max-w-[85%]`}
          >
            {m.text}
          </div>
        ))}
        
        {loading && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/5 text-white/40 text-xs w-[50%]">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan" />
            <span>පිළිතුරක් සකසමින්...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Help Options */}
      <div className="px-4 pb-2 pt-1 border-t border-white/5 bg-slate-950/80 space-y-1.5">
        <span className="text-[8px] font-mono tracking-widest text-white/30 uppercase block">Quick topics:</span>
        <div className="flex flex-wrap gap-1.5 pb-1">
          {quickOptions.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(opt.text)}
              disabled={loading}
              className="text-[9px] px-2.5 py-1.5 bg-white/5 hover:bg-cyan/10 border border-white/10 hover:border-cyan/30 text-white/70 hover:text-cyan rounded-xl transition-all font-sans font-semibold cursor-pointer"
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Dynamic Support Escalation to WhatsApp */}
        <button
          onClick={() => triggerWhatsApp(input || "Hello NexGen Support Team!")}
          className="w-full flex items-center justify-between text-left p-2.5 bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/20 rounded-xl text-[10px] text-emerald-400 font-black transition-all group cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <PhoneIcon className="w-3.5 h-3.5 text-[#25D366]" />
            සෘජුව WhatsApp සහයට සම්බන්ධ වන්න (Direct WhatsApp Support)
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#25D366] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-white/5 bg-slate-950 flex gap-2 items-center">
        <input 
          value={input} 
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={loading}
          className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan/50 placeholder-white/20 disabled:opacity-50"
          placeholder="මෙහි ලියා එවන්න (Type message here...)"
        />
        <button 
          onClick={() => handleSend()} 
          disabled={loading || !input.trim()}
          className="p-2.5 bg-cyan text-black font-black rounded-xl hover:bg-cyan/90 hover:scale-105 active:scale-95 transition-all flex items-center justify-center shrink-0 shadow-lg shadow-cyan/20 disabled:opacity-50"
          title="Send"
        >
          <Send className="w-4 h-4 fill-current" />
        </button>
      </div>
    </motion.div>
  );
}
