import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card = ({ children, className }: CardProps) => (
  <div className={cn('bg-slate-950 border border-slate-800 rounded-xl p-5', className)}>
    {children}
  </div>
);
