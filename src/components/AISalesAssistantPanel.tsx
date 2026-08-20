import React, { useState, useEffect } from 'react';
import { Bot, AlertTriangle, CheckCircle, Clock, ArrowRight, FileText, Send, Zap, Percent } from 'lucide-react';
import type { DealRecommendation } from '../lib/AISalesAgent';
import type { NegotiationAnalysis } from '../lib/AINegotiationEngine';

export const AISalesAssistantPanel = () => {
  const [recommendations, setRecommendations] = useState<DealRecommendation[]>([]);
  const [negotiations, setNegotiations] = useState<NegotiationAnalysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In production, data comes from real endpoints
    const fetchRealData = async () => {
      try {
        const res = await fetch('/api/admin/revenue/ai-advice', { method: 'POST' });
        if (res.ok) {
          const text = await res.text();
          let aiAdvice: any = null;
          try { aiAdvice = JSON.parse(text); } catch(e) {}
          if (aiAdvice && aiAdvice.recommendations) {
             setRecommendations(aiAdvice.recommendations);
          } else {
             setRecommendations([]);
          }
        } else {
          setRecommendations([]);
        }
      } catch (e) {
        setRecommendations([]);
      }
      setNegotiations([]);
      setLoading(false);
    };
    fetchRealData();
  }, []);

  if (loading) return <div className="text-white p-4">Loading AI Assistant...</div>;

  return (
    <div className="bg-black/60 border border-blue-500/20 rounded-3xl p-6 text-white relative overflow-hidden mt-6">
      <div className="absolute top-0 right-0 p-4 opacity-5">
         <Bot className="w-32 h-32 text-blue-400" />
      </div>

      <h2 className="text-xl font-black mb-6 flex items-center gap-2">
        <Bot className="w-6 h-6 text-blue-400" />
        AI SALES ASSISTANT
      </h2>

      <div className="space-y-4">
        {/* Sales Recommendations */}
        {recommendations.map((rec, idx) => (
          <div key={`rec-${idx}`} className="bg-white/5 border border-white/10 rounded-xl p-5">
             <div className="flex justify-between items-start mb-4">
                <div>
                   <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-lg text-blue-400">Deal #{rec.dealId}</span>
                      <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-bold uppercase
                         ${rec.health === 'GOOD' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 
                           rec.health === 'WARNING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' :
                           'bg-rose-500/20 text-rose-400 border border-rose-500/50'}`}>
                         {rec.health === 'GOOD' && <CheckCircle className="w-3 h-3" />}
                         {rec.health === 'WARNING' && <Clock className="w-3 h-3" />}
                         {rec.health === 'CRITICAL' && <AlertTriangle className="w-3 h-3" />}
                         {rec.health}
                      </div>
                   </div>
                   <p className="text-sm text-white/60">{rec.analysis}</p>
                </div>
                <div className="text-right">
                   <div className="text-xs text-white/50 mb-1">Conversion Score</div>
                   <div className="text-2xl font-black text-white">{rec.conversionScore}<span className="text-sm text-white/50">/100</span></div>
                </div>
             </div>
             
             <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                <div className="text-xs font-bold text-white/50 mb-2 uppercase tracking-wider">AI Suggested Actions</div>
                <div className="space-y-2">
                   {rec.suggestedActions.map((action, aidx) => (
                      <div key={aidx} className="flex items-center justify-between group">
                         <div className="text-sm flex items-center gap-2">
                            <ArrowRight className="w-4 h-4 text-blue-400" />
                            {action}
                         </div>
                         <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {action.toLowerCase().includes('quotation') || action.toLowerCase().includes('offer') ? (
                               <button className="bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 p-1.5 rounded border border-blue-500/50">
                                  <FileText className="w-4 h-4" />
                               </button>
                            ) : null}
                            <button className="bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 p-1.5 rounded border border-emerald-500/50">
                               <Send className="w-4 h-4" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        ))}

        {/* Negotiation Intelligence */}
        {negotiations.map((neg, idx) => (
          <div key={`neg-${idx}`} className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-xl p-5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-lg text-purple-400">Deal #{neg.dealId} (Negotiation)</span>
                  <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-bold uppercase
                      ${neg.status === 'Healthy' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 
                        neg.status === 'At Risk' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' :
                        'bg-rose-500/20 text-rose-400 border border-rose-500/50'}`}>
                      {neg.status === 'Healthy' && <CheckCircle className="w-3 h-3" />}
                      {neg.status === 'At Risk' && <Clock className="w-3 h-3" />}
                      {neg.status === 'Critical' && <AlertTriangle className="w-3 h-3" />}
                      {neg.status}
                  </div>
                </div>
                {neg.counterOfferAnalysis && (
                  <p className="text-sm text-white/80 mt-2">
                    <span className="text-amber-400 font-bold">Risk Warning:</span> {neg.counterOfferAnalysis.riskWarning}
                  </p>
                )}
              </div>
              <div className="text-right">
                  <div className="text-xs text-white/50 mb-1">Closing Probability</div>
                  <div className="text-2xl font-black text-emerald-400 flex items-center justify-end">
                    {neg.closingProbability}<Percent className="w-4 h-4 ml-1" />
                  </div>
                  <div className="text-xs text-white/50 mt-1">Score: {neg.negotiationScore}/100</div>
              </div>
            </div>

            <div className="bg-black/40 rounded-lg p-3 border border-purple-500/20">
                <div className="text-xs font-bold text-purple-400 mb-2 uppercase tracking-wider flex items-center gap-1">
                  <Zap className="w-4 h-4" /> AI Recommendation
                </div>
                <div className="text-sm mb-3">
                  {neg.recommendation}
                </div>
                <div className="flex justify-end gap-2">
                    <button className="bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 px-3 py-1.5 rounded border border-purple-500/50 text-xs font-bold transition">
                      Draft Counter Offer
                    </button>
                    <button className="bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 px-3 py-1.5 rounded border border-blue-500/50 text-xs font-bold transition">
                      Approve & Send
                    </button>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
