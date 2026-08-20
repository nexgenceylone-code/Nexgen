import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, ShieldCheck, Mail, LogIn, X, FileText, Check, HelpCircle, KeyRound, Globe, Chrome, Activity, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

export const AuthGateway: React.FC = () => {
  const { user, loading, loginWithEmail, registerWithEmail, loginWithGoogle, forgotPassword } = useAuth();
  const location = useLocation();
  const queryMode = new URLSearchParams(location.search).get('mode');
  const [isLogin, setIsLogin] = useState(queryMode !== 'register');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showTerms, setShowTerms] = useState(false);
  const [showCookies, setShowCookies] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState<'checking' | 'healthy' | 'degraded' | 'error'>('checking');
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('/api/system/health');
        const data = await res.json();
        if (data.status === 'HEALTHY') setSystemStatus('healthy');
        else if (data.status === 'DEGRADED') setSystemStatus('degraded');
        else setSystemStatus('error');
      } catch (e) {
        setSystemStatus('error');
      }
    };
    checkHealth();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');
    
    try {
      if (!email) {
        throw new Error('කරුණාකර වලංගු ඊමේල් ලිපිනයක් ඇතුළත් කරන්න.');
      }

      if (isForgotPassword) {
        await forgotPassword(email);
        setSuccessMessage('මුරපදය නැවත සකස් කිරීමේ සබැඳිය ඔබගේ විද්‍යුත් තැපෑලට එවා ඇත. (Reset link sent to your email)');
        setIsForgotPassword(false);
        return;
      }

      if (password.length < 6) {
        throw new Error('මුරපදය අවම වශයෙන් අක්ෂර 6ක් විය යුතුය. (Password must be at least 6 characters)');
      }

      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password);
      }
      
      // Redirect on success
      navigate('/dashboard');
    } catch (err: any) {
      console.error("[AuthGateway] Error:", err.code, err.message);
      
      // Translation map for common Firebase errors
      const errorMap: { [key: string]: string } = {
        'auth/invalid-credential': 'ඊමේල් ලිපිනය හෝ රහස් පදය වැරදියි. ඔබ තවම ලියාපදිංචි වී නොමැති නම් "Register" තෝරන්න. (Invalid email or password)',
        'auth/user-not-found': 'මෙම ඊමේල් ලිපිනයෙන් ගිණුමක් සොයාගත නොහැක. කරුණාකර ලියාපදිංචි වන්න. (User not found)',
        'auth/wrong-password': 'රහස් පදය වැරදියි. (Wrong password)',
        'auth/email-already-in-use': 'මෙම ඊමේල් ලිපිනය දැනටමත් භාවිතයේ පවතී. (Email already in use)',
        'auth/weak-password': 'රහස් පදය අවම වශයෙන් අක්ෂර 6ක් විය යුතුය. (Weak password)',
        'auth/unauthorized-domain': 'Google Login සඳහා මෙම වසම (Domain) Firebase හි අනුමත කර නොමැත. කරුණාකර Firebase Console වෙත ගොස් Authorized Domains යටතේ මෙම URL එක එක් කරන්න. (Unauthorized domain)',
        'auth/network-request-failed': 'ජාල සම්බන්ධතාවයේ දෝෂයකි. කරුණාකර පසුව උත්සාහ කරන්න. (Network error)',
      };

      setError(errorMap[err.code] || err.message || 'පිවිසීම අසාර්ථක විය.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black p-4 overflow-hidden">
      {/* Immersive Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-cyan/10 rounded-full blur-[160px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-cyan/5 rounded-full blur-[160px]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.05]" />
        
        {/* Animated grid overlay */}
        <div className="absolute inset-0 opacity-[0.1]" style={{ 
          backgroundImage: 'linear-gradient(to right, #00f0ff 1px, transparent 1px), linear-gradient(to bottom, #00f0ff 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[480px] relative"
      >
        <div className="bg-[#0c0c0e]/90 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 md:p-12 shadow-2xl shadow-cyan/10 overflow-hidden relative group">
          {/* Subtle scanning light effect */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <motion.div 
              animate={{ y: ['-100%', '200%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="w-full h-1/2 bg-gradient-to-b from-transparent via-cyan/5 to-transparent opacity-50"
            />
          </div>

          {/* Header Section */}
          <div className="text-center mb-12 relative z-10">
            <motion.div 
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-24 h-24 mx-auto rounded-[2rem] bg-gradient-to-br from-cyan/20 to-transparent border border-cyan/30 flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(0,240,255,0.15)] group-hover:shadow-[0_0_60px_rgba(0,240,255,0.25)] transition-all duration-500"
            >
              <ShieldCheck className="w-12 h-12 text-cyan drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]" />
            </motion.div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter font-sans leading-none">SellaFlow Sovereign</h2>
            <p className="text-[11px] text-cyan uppercase tracking-[0.3em] font-mono font-bold mt-3 opacity-80">Global B2B Wholesale Engine</p>
          </div>

          {/* System Integrity Check */}
          <div className="mb-8 flex items-center justify-between px-4 py-2 bg-white/5 rounded-full border border-white/5">
             <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  systemStatus === 'healthy' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' :
                  systemStatus === 'degraded' ? 'bg-yellow-500 animate-pulse' :
                  systemStatus === 'checking' ? 'bg-cyan-500 animate-pulse' : 'bg-red-500'
                }`} />
                <span className="text-[10px] font-mono text-white/40 uppercase font-bold">Node Integrity:</span>
             </div>
             <span className="text-[10px] font-mono text-white/60 uppercase font-bold">
                {systemStatus === 'healthy' ? 'Secured' : 
                 systemStatus === 'degraded' ? 'Limited' :
                 systemStatus === 'checking' ? 'Validating...' : 'Sync Fail'}
             </span>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-8 bg-red-500/10 border border-red-500/20 rounded-2xl p-5 text-[11px] text-red-400 font-mono flex items-start gap-4 shadow-lg shadow-red-500/5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">{error}</div>
            </motion.div>
          )}

          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-8 bg-green-500/10 border border-green-500/20 rounded-2xl p-5 text-[11px] text-green-400 font-mono flex items-start gap-4 shadow-lg shadow-green-500/5"
            >
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">{successMessage}</div>
            </motion.div>
          )}

          <div className="space-y-8 relative z-10">
            {/* Professional Standard: Google Single Sign-On */}
            <button 
              onClick={() => loginWithGoogle()}
              className="w-full py-4 bg-white text-black hover:bg-gray-100 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-4 group/btn relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700" />
              <Chrome className="w-5 h-5 transition-transform group-hover/btn:rotate-[360deg] duration-700 text-[#4285F4]" />
              Continue with Google
            </button>

            <div className="flex items-center gap-6 py-2">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
              <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest font-mono">Vault Authorization</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
            </div>

            <form onSubmit={handleAuth} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider text-white/40 block ml-2 font-bold">Registry Email</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-white/20 absolute left-5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="email" 
                    placeholder="admin@nexgenceylon.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl pl-14 pr-6 py-4 text-xs text-white placeholder-white/20 focus:border-cyan/50 focus:bg-cyan/5 focus:outline-none transition-all font-mono shadow-inner shadow-black/20"
                    required
                  />
                </div>
              </div>

              {!isForgotPassword && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between ml-2">
                    <label className="text-[10px] uppercase tracking-wider text-white/40 block font-bold">Access Matrix Key</label>
                    {isLogin && (
                      <button 
                        type="button"
                        onClick={() => setIsForgotPassword(true)}
                        className="text-[9px] text-cyan hover:text-cyan-400 uppercase tracking-widest font-black transition-colors"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-white/20 absolute left-5 top-1/2 -translate-y-1/2" />
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-2xl pl-14 pr-6 py-4 text-xs text-white placeholder-white/20 focus:border-cyan/50 focus:bg-cyan/5 focus:outline-none transition-all font-mono shadow-inner shadow-black/20"
                      required={!isForgotPassword}
                    />
                  </div>
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-5 bg-cyan text-black hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-[0_20px_40px_-10px_rgba(0,240,255,0.3)] hover:shadow-[0_20px_50px_-10px_rgba(0,240,255,0.4)] hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-3 border-black/20 border-t-black rounded-full animate-spin" />
                ) : isForgotPassword ? (
                  <KeyRound className="w-5 h-5" />
                ) : (
                  <LogIn className="w-5 h-5" />
                )}
                {isLoading ? 'Processing...' : isForgotPassword ? 'Reset Password' : isLogin ? 'Login' : 'Register'}
              </button>
              
              {isForgotPassword && (
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(false)}
                  className="w-full text-[10px] text-white/40 hover:text-white uppercase tracking-[0.2em] font-black transition-colors"
                >
                  Back to Login
                </button>
              )}
            </form>
            
            {!isForgotPassword && (
              <div className="mt-6 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                    setSuccessMessage('');
                  }}
                  className="text-[11px] text-cyan hover:text-cyan-400 uppercase tracking-widest font-black transition-colors"
                >
                  {isLogin ? "ලියාපදිංචි වීමට මෙතන ක්ලික් කරන්න (Need an account? Register)" : "දැනටමත් ගිණුමක් තිබේද? පිවිසෙන්න (Already have an account? Login)"}
                </button>
              </div>
            )}
          </div>

          {/* Quick Ops Access */}
          <div className="mt-10 flex justify-center">
            <button 
              onClick={() => setShowGuide(true)}
              className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/5 text-white/50 hover:text-white rounded-2xl text-[10px] font-mono font-black uppercase tracking-wider transition-all flex items-center justify-center gap-3 group/opt"
            >
              <FileText className="w-4 h-4 opacity-50 group-hover/opt:opacity-100" /> Operations Guide
            </button>
          </div>

          {/* Global Meta */}
          <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between text-[9px] text-white/20 font-bold tracking-widest uppercase font-mono px-2">
            <div className="flex gap-4">
              <button onClick={() => setShowTerms(true)} className="hover:text-cyan transition-colors">Legal</button>
              <button onClick={() => setShowCookies(true)} className="hover:text-cyan transition-colors">Privacy</button>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-3 h-3 text-cyan/40" />
              <span>SL-NOD-10E5</span>
            </div>
          </div>
        </div>

        {/* Floating background details */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan/5 rounded-full blur-[80px] -z-10" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan/5 rounded-full blur-[80px] -z-10" />
      </motion.div>

      {/* Modals for Legal/Operations */}
      <AnimatePresence>
        {(showTerms || showCookies || showGuide) && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 backdrop-blur-xl bg-black/60">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#121214] border border-white/10 w-full max-w-2xl max-h-[80vh] overflow-hidden rounded-[3rem] shadow-2xl flex flex-col"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-3">
                  {showTerms ? <ShieldCheck className="w-5 h-5 text-cyan" /> : 
                   showCookies ? <Globe className="w-5 h-5 text-cyan" /> : 
                   <FileText className="w-5 h-5 text-cyan" />}
                  {showTerms ? 'Enterprise Service Agreement' : 
                   showCookies ? 'Global Data Privacy Policy' : 
                   'Operational Protocol Guide'}
                </h3>
                <button 
                  onClick={() => { setShowTerms(false); setShowCookies(false); setShowGuide(false); }}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-white/40 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-10 text-xs text-white/60 leading-relaxed space-y-6 font-mono">
                {showTerms && (
                  <>
                    <p className="text-cyan font-bold tracking-widest uppercase">§ 1. Sovereignty of Data</p>
                    <p>NexGen Ceylon operates under sovereign data protocols. All enterprise brokerage activities are encrypted using 4096-bit AES algorithms. Access is strictly granted to verified wholesale entities within the SL-NOD network.</p>
                    <p className="text-cyan font-bold tracking-widest uppercase">§ 2. Brokerage Compliance</p>
                    <p>All Trade Inquiries (RFQs) must adhere to international B2B wholesale standards. NexGen Ceylon reserves the right to terminate uplinks found engaging in illicit or high-risk brokerage without prior notification.</p>
                    <p className="text-cyan font-bold tracking-widest uppercase">§ 3. Node Responsibility</p>
                    <p>The system operator (Node Admin) is solely responsible for the integrity of their Access Matrix Keys. Compromised keys must be reported to the Sovereign Gateway immediately for lockdown.</p>
                  </>
                )}
                {showCookies && (
                  <>
                    <p className="text-cyan font-bold tracking-widest uppercase">§ 1. Session Persistence</p>
                    <p>Our platform utilizes secure session cookies strictly for authentication and load balancing. No tracking pixels or third-party behavioral monitoring agents are active on this gateway.</p>
                    <p className="text-cyan font-bold tracking-widest uppercase">§ 2. Hardware Identifiers</p>
                    <p>We may log anonymized hardware IDs to prevent brute-force unauthorized access attempts on the Sovereign Gateway.</p>
                  </>
                )}
                {showGuide && (
                  <div className="space-y-8">
                    <div className="p-6 bg-cyan/5 border border-cyan/10 rounded-3xl">
                      <p className="text-cyan font-black text-[14px] mb-4 uppercase tracking-tighter">භාවිතා කරන්නාගේ උපදෙස් (Operator Protocol)</p>
                      <p className="mb-4 text-white/80 leading-relaxed">NexGen Ceylon පද්ධතියට පිවිසීමට ඔබගේ නිල ඊමේල් ලිපිනය සහ රහස්‍ය අංකය භාවිතා කරන්න.</p>
                      <div className="space-y-3">
                        <div className="flex gap-4">
                          <Check className="w-4 h-4 text-cyan shrink-0 mt-1" />
                          <p>සියලුම ගනුදෙනු Real-time සින්ක් කරනු ලැබේ.</p>
                        </div>
                        <div className="flex gap-4">
                          <Check className="w-4 h-4 text-cyan shrink-0 mt-1" />
                          <p>Database Error ඇත්නම් ඉහල ඇති Status indicator එක පරීක්ෂා කරන්න.</p>
                        </div>
                        <div className="flex gap-4">
                          <Check className="w-4 h-4 text-cyan shrink-0 mt-1" />
                          <p>සෑම පිවිසීමක්ම System Log වල සටහන් වේ.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}; 
