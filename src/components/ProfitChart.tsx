import { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export function ProfitChart() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const fetchYield = async () => {
      try {
        const res = await fetch('/api/system/yield');
        const json = await res.json();
        if (Array.isArray(json)) {
          setData(json);
        } else {
          setData([]);
        }
      } catch (e) {
        setData([]);
      }
    };
    fetchYield();
    const interval = setInterval(fetchYield, 60000);
    return () => clearInterval(interval);
  }, []);

  if (data.length === 0) return (
    <div className="h-64 w-full flex items-center justify-center text-[10px] font-mono opacity-20 uppercase">
      Yield_Telemetry_Loading...
    </div>
  );

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#ffffff40" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#ffffff40" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0a0c10', border: '1px solid #ffffff10', fontSize: '10px', color: '#fff' }}
            itemStyle={{ color: '#00e5ff' }}
          />
          <Area 
            type="monotone" 
            dataKey="yield" 
            stroke="#00e5ff" 
            fillOpacity={1} 
            fill="url(#colorYield)" 
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
