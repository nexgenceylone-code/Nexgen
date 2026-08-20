import React from 'react';
import { RealityStatus, RealityTruthEngine } from '../../lib/realityTruthEngine';
import { ShieldCheck, AlertTriangle, PlayCircle, FlaskConical, FileCheck, CheckCircle2, HelpCircle } from 'lucide-react';

interface RealityBadgeProps {
  status?: RealityStatus | string;
  record?: any;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const RealityBadge: React.FC<RealityBadgeProps> = ({
  status,
  record,
  showIcon = true,
  size = 'md',
  className = ''
}) => {
  const effectiveStatus: RealityStatus = status 
    ? (status as RealityStatus) 
    : (record ? RealityTruthEngine.evaluateRealityStatus(record) : 'REALITY_UNKNOWN');

  const config: Record<RealityStatus, {
    label: string;
    bg: string;
    text: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
    tooltip: string;
  }> = {
    LIVE_VERIFIED: {
      label: 'LIVE VERIFIED',
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-400',
      border: 'border-emerald-500/30',
      icon: ShieldCheck,
      tooltip: 'Verified by RealityTruthEngine with authoritative company and source URL evidence.'
    },
    LIVE_UNVERIFIED: {
      label: 'LIVE UNVERIFIED',
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      border: 'border-amber-500/30',
      icon: AlertTriangle,
      tooltip: 'Production record active in LIVE mode awaiting full source verification.'
    },
    DEMO: {
      label: 'DEMO',
      bg: 'bg-cyan-500/10',
      text: 'text-cyan-400',
      border: 'border-cyan-500/30',
      icon: PlayCircle,
      tooltip: 'Simulated fixture strictly isolated from production metrics and verified revenue.'
    },
    TEST: {
      label: 'TEST',
      bg: 'bg-purple-500/10',
      text: 'text-purple-400',
      border: 'border-purple-500/30',
      icon: FlaskConical,
      tooltip: 'Sandbox test record isolated completely from live customer accounts.'
    },
    CONTRACTED: {
      label: 'CONTRACTED',
      bg: 'bg-orange-500/10',
      text: 'text-orange-400',
      border: 'border-orange-500/30',
      icon: FileCheck,
      tooltip: 'Customer signed contract verified with document hash. Payment pending.'
    },
    PAID: {
      label: 'PAID & SETTLED',
      bg: 'bg-emerald-500/20',
      text: 'text-emerald-300 font-bold',
      border: 'border-emerald-400/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
      icon: CheckCircle2,
      tooltip: 'Authoritative bank wire or merchant settlement verified. Counted in Verified Revenue.'
    },
    REALITY_UNKNOWN: {
      label: 'REALITY UNKNOWN',
      bg: 'bg-rose-500/10',
      text: 'text-rose-400',
      border: 'border-rose-500/30',
      icon: HelpCircle,
      tooltip: 'Contradictory or missing parameters. Automated commercial promotion halted.'
    }
  };

  const item = config[effectiveStatus] || config.REALITY_UNKNOWN;
  const IconComponent = item.icon;

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2'
  }[size];

  return (
    <span
      title={item.tooltip}
      className={`inline-flex items-center rounded-md border font-mono tracking-wider font-semibold uppercase transition-all ${item.bg} ${item.text} ${item.border} ${sizeClasses} ${className}`}
    >
      {showIcon && <IconComponent className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />}
      <span>{item.label}</span>
    </span>
  );
};
