import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, adminOnly = false }) => {
  const { user, loading, isPlatformAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan/20 border-t-cyan rounded-full animate-spin" />
      </div>
    );
  }

  if (!isPlatformAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !user.isAdmin) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="p-8 bg-rose-500/10 border border-rose-500/20 rounded-[3rem] max-w-md shadow-2xl shadow-rose-500/10">
          <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-6" />
          <h1 className="text-2xl font-black uppercase tracking-tighter mb-4">Access Restricted</h1>
          <p className="text-sm text-white/50 mb-8 font-mono leading-relaxed">
            ඔබට මෙම පිටුවට පිවිසීමට අවසර නැත. මෙය පරිපාලකවරුන් සඳහා පමණක් වෙන් කර ඇති ආරක්ෂිත කලාපයකි.
          </p>
          <Navigate to="/dashboard" replace />
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
