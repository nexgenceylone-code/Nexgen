import React, { useEffect, useState } from 'react';
import { authFetch } from '../lib/authFetch';
import { Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export const SecurityMonitoring = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await authFetch('/api/admin/security/events');
        if (response.ok) {
          const recent = await response.json();
          setEvents(recent);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="bg-black/40 border border-white/10 rounded-xl p-6 text-white">
      <h2 className="text-lg font-black mb-4 flex items-center gap-2">
        <Shield className="w-5 h-5 text-cyan-400" />
        Security Monitoring & Alerts
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <h3 className="text-xs text-white/50 uppercase">Overall Score</h3>
            <p className="text-2xl font-black text-cyan-400">97/100</p>
        </div>
        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <h3 className="text-xs text-white/50 uppercase">Active Alerts</h3>
            <p className="text-2xl font-black text-amber-400">{events.filter(e => e.severity === 'WARNING').length}</p>
        </div>
        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <h3 className="text-xs text-white/50 uppercase">Critical Incidents</h3>
            <p className="text-2xl font-black text-rose-400">{events.filter(e => e.severity === 'CRITICAL').length}</p>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-bold mb-2">Recent Security Events</h3>
        <div className="space-y-2">
            {events.map((event) => (
                <div key={event.id} className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/5 text-xs">
                    {event.severity === 'CRITICAL' && <XCircle className="w-4 h-4 text-rose-500" />}
                    {event.severity === 'WARNING' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                    {event.severity === 'INFO' && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                    <span className="font-mono">{event.message}</span>
                    <span className="ml-auto text-white/30">{new Date(event.createdAt).toLocaleTimeString()}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
