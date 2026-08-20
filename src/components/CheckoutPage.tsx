import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from './Navbar';
import { CreditCard, Shield, Lock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const planId = searchParams.get('plan') || 'PRO';
  const { user, updateUserSubscription } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const plans = {
    STARTER: { name: 'Starter', price: 0 },
    PRO: { name: 'Pro', price: 49 },
    BUSINESS: { name: 'Business', price: 199 }
  };

  const plan = plans[planId as keyof typeof plans] || plans.PRO;

  const handlePayPalPayment = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/finance/paypal/bridge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: plan.price.toString() })
      });
      const data = await response.json();
      
      if (data.status === 'SUCCESS' && data.approveUrl) {
        // Redirect to PayPal for real payment approval.
        window.location.href = data.approveUrl;
      } else {
        throw new Error(data.message || 'Failed to initiate payment.');
      }
    } catch (err: any) {
      setError(err.message || 'Payment initiation failed.');
      setLoading(false);
    }
  };

  // Effect to handle PayPal return
  useEffect(() => {
    const orderId = searchParams.get('token'); // PayPal returns orderId as 'token' in URL
    if (orderId && user) {
      const capturePayment = async () => {
        setLoading(true);
        try {
          const res = await fetch('/api/finance/paypal/capture', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId, planId, userId: user.uid })
          });
          const data = await res.json();
          if (data.status === 'SUCCESS') {
            setSuccess(true);
            updateUserSubscription(planId, 'ACTIVE');
            setTimeout(() => navigate('/dashboard'), 3000);
          } else {
            setError(data.message || 'Payment capture failed.');
          }
        } catch (err) {
          setError('Failed to verify payment.');
        } finally {
          setLoading(false);
        }
      };
      capturePayment();
    }
  }, [searchParams, user]);

  if (success) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-emerald-500/10 border border-emerald-500/30 p-12 rounded-[3rem] max-w-md w-full shadow-[0_0_50px_rgba(16,185,129,0.1)]"
        >
          <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(16,185,129,0.5)]">
            <CheckCircle2 className="w-12 h-12 text-black" />
          </div>
          <h2 className="text-3xl font-black mb-4 uppercase">Payment Success!</h2>
          <p className="text-white/60 mb-8">Your account has been upgraded to <strong>{planId}</strong>. Redirecting to your dashboard...</p>
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 3 }}
              className="h-full bg-emerald-500"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Order Summary */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-black mb-4 uppercase tracking-tight">Checkout</h1>
              <p className="text-white/40 uppercase tracking-widest font-bold text-xs">Secure Sovereign Transaction</p>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 space-y-6">
              <div className="flex justify-between items-center pb-6 border-b border-white/10">
                <div>
                  <h3 className="font-black text-xl uppercase">{plan.name} Plan</h3>
                  <p className="text-white/40 text-xs mt-1">Monthly Subscription</p>
                </div>
                <span className="text-2xl font-black">${plan.price}</span>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Subtotal</span>
                  <span>${plan.price}.00</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Tax (0%)</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between text-lg font-black pt-4 border-t border-white/10 uppercase tracking-tight">
                  <span>Total Due</span>
                  <span className="text-cyan-500">${plan.price}.00</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-6 bg-cyan-500/5 border border-cyan-500/20 rounded-2xl">
              <Shield className="w-6 h-6 text-cyan-500" />
              <p className="text-[10px] text-white/60 uppercase font-bold leading-relaxed">Your transaction is protected by 4096-bit AES encryption and verified by the NEXGEN Sovereign Security Node.</p>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white/[0.03] border border-white/10 rounded-[3rem] p-10 md:p-12 h-fit space-y-8">
            <h2 className="text-2xl font-black uppercase tracking-tight">Payment Method</h2>
            
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3 text-xs text-rose-400 font-mono">
                <AlertCircle className="w-4 h-4 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <button
                onClick={handlePayPalPayment}
                disabled={loading}
                className="w-full py-5 bg-[#0070ba] hover:bg-[#005ea6] text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <img src="https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_37x23.jpg" alt="PayPal" className="h-5" />
                )}
                Pay with PayPal
              </button>

              <button
                disabled
                className="w-full py-5 bg-white/5 border border-white/10 text-white/20 rounded-2xl font-black uppercase tracking-widest text-xs cursor-not-allowed flex items-center justify-center gap-3"
              >
                <CreditCard className="w-5 h-5" />
                Credit Card (Coming Soon)
              </button>
            </div>

            <div className="pt-8 border-t border-white/10 flex items-center justify-center gap-6">
              <Lock className="w-4 h-4 text-white/20" />
              <span className="text-[10px] text-white/20 font-bold uppercase tracking-[0.2em]">SSL Secured</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
