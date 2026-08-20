import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'destructive' | 'authorization';
}

export const Button = ({ className, variant = 'primary', ...props }: ButtonProps) => {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
    secondary: 'bg-slate-800 text-slate-200 hover:bg-slate-700',
    destructive: 'bg-rose-600 text-white hover:bg-rose-700',
    authorization: 'bg-emerald-600 text-white hover:bg-emerald-700 font-bold',
  };

  return (
    <button 
      className={cn('px-4 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-50', variants[variant], className)}
      {...props}
    />
  );
};
