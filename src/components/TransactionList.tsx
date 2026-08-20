import React, { useEffect, useState } from 'react';
import type { Transaction } from '../types';

export const TransactionList = () => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    useEffect(() => {
        console.log("Fetching transactions from /api/finance/transactions");
        fetch('/api/finance/transactions')
            .then(res => {
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (Array.isArray(data)) {
                    setTransactions(data);
                } else {
                    console.error("Expected array, got:", data);
                    setTransactions([]);
                }
            })
            .catch(() => {
                setTransactions([]);
            });
    }, []);

    return (
        <div className="bg-white/5 p-4 rounded-lg border border-white/5">
            <h3 className="text-white/40 font-mono text-[9px] uppercase tracking-widest mb-4 font-bold border-b border-white/5 pb-2">Recent Transactions</h3>
            <ul className="space-y-2">
                {transactions.length > 0 ? transactions.map(t => (
                    <li key={t.id} className="text-white/60 font-mono text-[9px] flex justify-between border-b border-white/5 pb-1 last:border-0">
                        <span>{t.timestamp ? (isNaN(new Date(t.timestamp).getTime()) ? 'N/A' : new Date(t.timestamp).toLocaleDateString()) : 'N/A'}</span>
                        <span className="text-white font-bold">{t.amount.toLocaleString()} {t.currency}</span>
                        <span className={`px-1 rounded text-[8px] font-bold ${t.status === 'COMPLETED' ? 'text-cyan' : 'text-yellow-500/70'}`}>{t.status}</span>
                    </li>
                )) : (
                    <div className="text-[9px] font-mono opacity-20 text-center py-4">NO_RECENT_MATCHES</div>
                )}
            </ul>
        </div>
    );
}
