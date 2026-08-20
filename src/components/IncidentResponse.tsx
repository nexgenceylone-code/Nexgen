import React, { useEffect, useState } from 'react';
import { authFetch } from '../lib/authFetch';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

export const IncidentResponse = () => {
  const [incidents, setIncidents] = useState<any[]>([]);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const response = await authFetch('/api/admin/incidents');
        if (response.ok) {
          const recent = await response.json();
          setIncidents(recent);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchIncidents();
  }, []);

  return (
    <div className="bg-black/40 border border-white/10 rounded-xl p-6 text-white">
      <h2 className="text-lg font-black mb-4 flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-rose-400" />
        Incident Response
      </h2>
      <div className="space-y-4">
        {incidents.map((incident) => (
          <div key={incident.id} className="bg-white/5 p-4 rounded-xl border border-white/5 flex items-center justify-between">
            <div>
              <h3 className="font-bold">{incident.title}</h3>
              <p className="text-xs text-white/50">{incident.description}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${incident.status === 'OPEN' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {incident.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
