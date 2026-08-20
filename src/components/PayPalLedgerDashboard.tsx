import React, { useEffect, useState } from 'react';
import { Shield, DollarSign, Activity, Download, Layers } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { db, collection, onSnapshot, query, orderBy, limit } from '../lib/firebase';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export const PayPalLedgerDashboard: React.FC = () => {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('timestamp', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const downloadManifest = () => {
    const content = `<html><body><h1>Dispatch Manifest</h1><p>Processed at: ${new Date().toLocaleString()}</p></body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dispatch_manifest.html';
    a.click();
  };

  return (
    <div className="bg-[#0a0a0c] border border-cyan/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,255,255,0.1)] text-cyan">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan animate-pulse" /> PayPal Ledger Monitor
        </h2>
        <button onClick={downloadManifest} className="bg-cyan text-black px-4 py-2 rounded text-xs font-black uppercase flex items-center gap-2 hover:bg-cyan-400">
            <Download className="w-4 h-4" /> Download Manifest
        </button>
      </div>
      
      <div className="h-64 mb-6">
        <Line data={{
            labels: transactions.map(t => new Date(t.timestamp).toLocaleTimeString()),
            datasets: [{ label: 'Live Volume ($)', data: transactions.map(t => t.amount), borderColor: '#22d3ee', backgroundColor: 'rgba(34, 211, 238, 0.2)' }]
        }} options={{ responsive: true, maintainAspectRatio: false }} />
      </div>

      <div className="space-y-2">
        {transactions.map(t => (
            <div key={t.id} className="flex justify-between items-center bg-white/5 p-3 rounded text-xs border border-white/5">
                <div className='flex gap-2 items-center'>
                    <Layers className='w-4 h-4'/>
                    <span>{t.description}</span>
                </div>
                <div className='font-mono font-black'>
                   {t.type === 'CREDIT' ? '+' : '-'}${t.amount.toFixed(2)}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};
