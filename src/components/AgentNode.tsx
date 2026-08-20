import { motion } from "motion/react";
import { Activity, Zap, AlertTriangle } from "lucide-react";
import { cn } from "../lib/utils";
import type { AgentStatus } from "../types";

interface Props {
  agent: AgentStatus;
  key?: string | number;
}

export function AgentNode({ agent }: Props) {
  const getStatusIcon = () => {
    switch (agent.status) {
      case "ONLINE": return <Zap className="w-4 h-4 text-cyan" />;
      case "ALERT": return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      default: return <Activity className="w-4 h-4 text-cyan/70" />;
    }
  };

  const getStatusColor = () => {
    switch (agent.status) {
      case "ONLINE": return "border-cyan/20 bg-cyan/5";
      case "ALERT": return "border-rose-500/20 bg-rose-500/5";
      case "SYNCING": return "border-cyan/10 bg-cyan/5";
      default: return "border-white/5 bg-white/5";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "p-2 rounded border flex flex-col gap-2 relative overflow-hidden group agent-card",
        getStatusColor()
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <span className="text-[9px] font-mono tracking-wider font-bold text-white/70">
            {agent.id}
          </span>
        </div>
        <div className={cn(
          "w-1.5 h-1.5 rounded-full animate-pulse",
          agent.status === 'ONLINE' ? 'bg-cyan shadow-[0_0_8px_#00e5ff]' : 'bg-slate-500'
        )} />
      </div>

      <div className="h-1 bg-white/10 rounded overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: agent.status === 'ONLINE' ? '75%' : '0%' }}
          className="h-full bg-cyan/50"
        />
      </div>

      <div className="flex justify-between items-center text-[8px] font-mono opacity-50 uppercase">
        <span>{agent.status}</span>
        <span>{agent.telemetry}</span>
      </div>
    </motion.div>
  );
}
