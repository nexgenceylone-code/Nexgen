import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Mail, 
  MessageSquare, 
  Target, 
  Calendar, 
  Sparkles, 
  Copy, 
  Check, 
  Loader2,
  Send
} from 'lucide-react';
import { authFetch } from '../lib/authFetch';

interface AISalesAssistantProps {
  deal: any;
  onClose?: () => void;
}

export const AISalesAssistant: React.FC<AISalesAssistantProps> = ({ deal, onClose }) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const generateContent = async (type: 'email' | 'whatsapp' | 'negotiation' | 'followup') => {
    setLoading(type);
    setContent('');
    try {
      const res = await authFetch('/api/admin/assistant/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId: deal.id, type })
      });
      if (res.ok) {
        const data = await res.json();
        setContent(data.text);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(null);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const actions = [
    { id: 'email', label: 'Draft Email', icon: Mail, color: 'text-blue-400' },
    { id: 'whatsapp', label: 'WhatsApp Intro', icon: MessageSquare, color: 'text-emerald-400' },
    { id: 'negotiation', label: 'Negotiation Tactics', icon: Target, color: 'text-amber-400' },
    { id: 'followup', label: 'Follow-up Plan', icon: Calendar, color: 'text-purple-400' },
  ];

  return (
    <div className="bg-dark-card border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Sparkles className="w-24 h-24 text-cyan" />
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-cyan/10 rounded-xl">
           <Sparkles className="w-5 h-5 text-cyan" />
        </div>
        <div>
           <h3 className="text-sm font-black text-white uppercase tracking-widest">AI Sales Assistant</h3>
           <p className="text-[10px] text-white/40 font-bold uppercase">Generating outreach for {deal.product}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => generateContent(action.id as any)}
            disabled={!!loading}
            className="flex items-center gap-3 p-3 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all disabled:opacity-50 text-left group"
          >
            <div className={`p-2 rounded-lg bg-white/5 group-hover:scale-110 transition-transform`}>
              {loading === action.id ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <action.icon className={`w-4 h-4 ${action.color}`} />
              )}
            </div>
            <span className="text-[11px] font-bold text-white/80">{action.label}</span>
          </button>
        ))}
      </div>

      {content && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="relative group">
            <pre className="bg-black/50 border border-white/10 rounded-2xl p-4 text-[12px] text-white/70 font-mono whitespace-pre-wrap max-h-64 overflow-y-auto leading-relaxed">
              {content}
            </pre>
            <button 
              onClick={copyToClipboard}
              className="absolute top-3 right-3 p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-white/60" />}
            </button>
          </div>

          <div className="flex gap-3">
             <button className="flex-1 bg-cyan text-black font-black py-3 rounded-2xl text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white transition-all shadow-lg shadow-cyan/20">
                <Send className="w-4 h-4" /> Execute Outreach
             </button>
             {onClose && (
               <button 
                 onClick={onClose}
                 className="px-6 bg-white/5 text-white font-bold py-3 rounded-2xl text-[11px] uppercase border border-white/10"
               >
                 Close
               </button>
             )}
          </div>
        </motion.div>
      )}

      {!content && !loading && (
        <div className="py-12 text-center">
           <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-white/20" />
           </div>
           <p className="text-[11px] text-white/30 font-medium">Select an action to generate AI strategies</p>
        </div>
      )}
    </div>
  );
};
