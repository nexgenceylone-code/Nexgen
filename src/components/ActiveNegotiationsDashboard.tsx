import React, { useEffect, useState } from 'react';
import { Target, AlertTriangle, ChevronRight, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { collection, query, where, onSnapshot, db } from '../lib/firebase';

export function ActiveNegotiationsDashboard({ dataMode }: { dataMode?: 'LIVE' | 'TEST' | 'DEMO' }) {
  const [negotiations, setNegotiations] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    // Poll for negotiations
    const filters = [where('status', '==', 'NEGOTIATION')];
    if (dataMode) {
      filters.push(where('dataMode', '==', dataMode));
    }
    
    const q = query(
      collection(db, 'rfqs'),
      ...filters
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const deals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setNegotiations(deals);

      // Check for high-margin micro-deals
      const newAlerts = deals.filter(d => d.dealValue > 0 && d.dealValue <= 100);
      if (newAlerts.length > 0) {
        setNotifications(prev => [...newAlerts.filter(n => !prev.find(p => p.id === n.id)), ...prev].slice(0, 5));
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-6">
      {/* Notifications Section */}
      {notifications.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <h3 className="text-red-500 font-black text-xs uppercase flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4" /> High-Margin Micro-Deals Detected
          </h3>
          <div className="space-y-2">
            {notifications.map(n => (
              <div key={n.id} className="flex justify-between items-center bg-black/40 p-2 rounded text-[10px] text-white">
                <span>{n.buyerName || 'New Buyer'}</span>
                <span className="font-bold text-red-400">${n.dealValue}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Negotiations Dashboard */}
      <div className="bg-darker border border-cyan/30 rounded-xl p-5 shadow-[0_0_15px_rgba(0,255,255,0.05)]">
        <h2 className="text-[12px] font-extrabold uppercase tracking-widest text-cyan flex items-center gap-2 mb-4">
          <Target className="w-3.5 h-3.5" />
          Active Negotiations
        </h2>
        <div className="space-y-3">
          {negotiations.length === 0 ? (
            <p className="text-[10px] text-white/30 italic text-center py-5">No active negotiations found.</p>
          ) : (
            negotiations.map(deal => (
              <div key={deal.id} className="flex justify-between items-center p-3 bg-white/5 border border-white/5 rounded-xl">
                <div>
                  <span className="text-[12px] font-extrabold text-white block">{deal.buyerName || 'Unknown Buyer'}</span>
                  <span className="text-[9px] text-white/40">{deal.productRequirement || 'B2B Commodity'}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-white block">${deal.dealValue}</span>
                  <span className="text-[8px] text-cyan uppercase">Negotiation</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
