import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { authFetch } from '../lib/authFetch';

export const AdminServiceStatus: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [status, setStatus] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchStatus = async () => {
        setLoading(true);
        try {
            const res = await authFetch('/api/admin/system-status');
            const data = await res.json();
            setStatus(data);
        } catch (e) {
            // Silence error
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-base font-black text-white uppercase font-sans">System Service Connectivity Matrix</h2>
                <button onClick={onClose} className="p-1 text-white/40 hover:text-white font-bold font-mono text-sm border border-white/10 px-2 rounded-lg">Close (×)</button>
            </div>
            
            {loading ? (
                <div className="text-white/30 text-xs font-mono">Scanning system registry...</div>
            ) : status ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(status).map(([service, state]) => (
                        <div key={service} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                            <span className="text-xs font-black uppercase text-white/60">{service}</span>
                            <div className={`flex items-center gap-2 ${state === 'CONNECTED' ? 'text-emerald-400' : 'text-rose-500'}`}>
                                <span className="text-[10px] font-bold">{state as string}</span>
                                {state === 'CONNECTED' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-rose-500 text-xs font-mono">Failed to retrieve system status.</div>
            )}
            <button onClick={fetchStatus} disabled={loading} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-white text-[10px] font-black uppercase tracking-widest mt-4">
                <RefreshCw className={`w-3 h-3 inline mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh Status
            </button>
        </div>
    );
};
