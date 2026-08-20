import React from 'react';
import { LucideIcon, Lock } from 'lucide-react';

interface DashboardToolCardProps {
  title: string;
  description: string;
  icon: React.ReactElement;
  onClick: () => void;
  color: string;
  locked?: boolean;
}

export const DashboardToolCard: React.FC<DashboardToolCardProps> = ({ 
  title, description, icon, onClick, color, locked 
}) => (
  <button
    onClick={onClick}
    className={`flex flex-col p-6 rounded-[2rem] border transition-all text-left group relative overflow-hidden ${
      locked 
        ? 'bg-white/[0.02] border-white/5 grayscale opacity-60' 
        : 'bg-white/5 border-white/10 hover:border-cyan-500/50 hover:bg-white/[0.07] shadow-xl'
    }`}
  >
    {locked && (
      <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full border border-white/10 backdrop-blur-md">
        <Lock className="w-3 h-3 text-white/40" />
        <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Premium</span>
      </div>
    )}
    <div className={`mb-6 p-4 rounded-2xl bg-white/5 w-fit ${color} group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">{title}</h3>
    <p className="text-sm text-white/50 leading-relaxed">{description}</p>
  </button>
);
