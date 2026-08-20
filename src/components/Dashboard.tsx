import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';

export function Dashboard() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/pro/supplier/scorecards')
      .then(async res => {
        if (!res.ok) return [];
        const contentType = res.headers.get('content-type');
        if (contentType && !contentType.includes('application/json')) return [];
        return res.json();
      })
      .then(json => {
        if (Array.isArray(json)) {
          setData(json);
        } else {
          setData([]);
        }
      })
      .catch(() => {
        setData([]);
      });
  }, []);

  return (
    <div className="bg-darker border border-cyan/30 rounded-xl p-5 shadow-[0_0_15px_rgba(0,255,255,0.05)]">
        <h2 className="text-[10px] font-bold uppercase tracking-widest text-cyan mb-4 flex items-center gap-2">
           <Activity className="w-3 h-3" />
           Supplier Performance Scorecards
        </h2>
        <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="companyName" hide />
                    <YAxis stroke="#666" fontSize={10}/>
                    <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #00e5ff' }} />
                    <Bar dataKey="score" fill="#00e5ff" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </div>
  );
}
