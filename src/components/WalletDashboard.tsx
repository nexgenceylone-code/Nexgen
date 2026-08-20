import React, { useState, useEffect } from 'react';
import { Wallet, ArrowDownCircle, ArrowUpCircle, RefreshCw, CreditCard, ShieldCheck, X, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function WalletDashboard({ isAdmin = false }: { isAdmin?: boolean } = {}) {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [payhereMode, setPayhereMode] = useState<'sandbox' | 'live'>('sandbox');
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    sinhalaMessage: string;
  } | null>(null);

  useEffect(() => {
    const fetchMode = async () => {
      try {
        const res = await fetch('/api/system/connectivity');
        if (res.ok) {
          const data = await res.json();
          if (data.payhere_mode) {
            setPayhereMode(data.payhere_mode);
          }
        }
      } catch (e) {
        console.error("Failed fetching payhere status:", e);
      }
    };
    fetchMode();
  }, []);

  const showNotification = (message: string, sinhalaMessage: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ type, message, sinhalaMessage });
    setTimeout(() => {
      setNotification(prev => prev && prev.message === message ? null : prev);
    }, 8000);
  };

  const fetchBalance = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/wallet/${user.uid}`);
      const data = await res.json();
      setBalance(data.balance);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, [user]);

  const handleTransaction = async (type: 'top-up' | 'withdraw') => {
    if (!user || !amount) {
      showNotification(
        "Please enter the amount first.",
        "කරුණාකර වලංගු මුදලක් ඇතුළත් කරන්න.",
        "error"
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/wallet/${type === 'top-up' ? 'top-up' : 'withdraw'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.uid, amount: parseFloat(amount) })
      });
      if (res.ok) {
        showNotification(
          `🔒 ${type === 'top-up' ? 'Deposit' : 'Withdrawal Request'} successful!`,
          `🔒 ${type === 'top-up' ? 'ක්ෂණික තැන්පතුව' : 'මුදල් ලබාගැනීමේ ඉල්ලීම'} සාර්ථකයි!`,
          "success"
        );
        setAmount('');
        fetchBalance();
      } else {
        showNotification(
          `${type} transaction failed on server.`,
          `${type === 'top-up' ? 'තැන්පතු' : 'මුදල් ලබාගැනීමේ'} ක්‍රියාවලිය අසාර්ථක විය. කරුණාකර වෙනත් මුදලක් සමඟ උත්සාහ කරන්න.`,
          "error"
        );
      }
    } catch (e: any) {
      console.error(e);
      showNotification(
        `Error: ${e.message}`,
        `පද්ධතිමය දෝෂයකි: ${e.message}`,
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePayHerePayment = async () => {
    if (!user || !amount) {
      showNotification(
        "Please enter a valid amount.",
        "කරුණාකර පේහියර් තැන්පතුව සඳහා මුදලක් ඇතුළත් කරන්න.",
        "error"
      );
      return;
    }
    
    setLoading(true);
    try {
      // 1. Get transaction parameters and MD5 secure signature from the server
      const hashRes = await fetch('/api/payhere/generate-hash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.uid, 
          amount: parseFloat(amount),
          currency: 'USD'
        })
      });
      
      if (!hashRes.ok) {
        throw new Error("සර්වර් එකෙන් පේමන්ට් සෙකියුරිටි ටෝකන් එක ලබා ගැනීමට අපොහොසත් විය.");
      }
      
      const pHash = await hashRes.json();
      
      // PayHere JS SDK check
      if (typeof window === 'undefined' || !(window as any).payhere) {
        showNotification(
          "PayHere SDK is blocked inside the preview iframe. Please click the icon at the top right to open this app in a New Tab to access PayHere!",
          "පේහියර් ආරක්ෂිත ගෙවීම් පද්ධතිය iFrame පෙරදසුන තුළ ක්‍රියාත්මක කළ නොහැක. කරුණාකර ඉහළ දකුණු කෙළවරේ ඇති Icon එක ක්ලික් කර මෙම ඇප් එක 'නව බ්‍රවුසර් ටැබ් එකක' (New Tab) විවෘත කර භාවිතා කරන්න!",
          "info"
        );
        setLoading(false);
        return;
      }
      
      // Setup payload matching PayHere SDK structure
      const paymentData = {
        "sandbox": pHash.sandbox ?? true, // use dynamic sandbox/live configuration from API
        "merchant_id": pHash.merchantId,
        "return_url": window.location.origin,
        "cancel_url": window.location.origin,
        "notify_url": `${window.location.origin}/api/payhere/notify`,
        "order_id": pHash.orderId,
        "items": `Nexgen Trade Wallet Balance Top-Up (User: ${user.email})`,
        "amount": pHash.amount,
        "currency": pHash.currency,
        "hash": pHash.hash,
        "first_name": user.displayName?.split(' ')[0] || "Nexgen",
        "last_name": user.displayName?.split(' ').slice(1).join(' ') || "User",
        "email": user.email || "partner@nexgenceylon.lk",
        "phone": "0771234567",
        "address": "No 100, Galle Road",
        "city": "Colombo",
        "country": "Sri Lanka",
        "custom_1": user.uid // Send userId in custom_1 to let notify IPN match the user
      };
      
      // Attach callback handlers
      (window as any).payhere.onCompleted = async function(orderId: string) {
        console.log("PayHere Payment successfully completed. ID: " + orderId);
        // Call backend API to confirm receipt instantly in frontend
        try {
          const completeRes = await fetch('/api/payhere/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user.uid,
              amount: parseFloat(amount),
              orderId: orderId
            })
          });
          if (completeRes.ok) {
            showNotification(
              "PayHere Payment completed successfully! Your wallet balance has been updated.",
              "🟢 පේහියර් ගෙවීම සාර්ථකයි! ඔබගේ ගිණුමේ ශේෂය යාවත්කාලීන කරන ලදී.",
              "success"
            );
            setAmount('');
            fetchBalance();
          } else {
            showNotification(
              "Transaction validation is processing. Balance will update shortly.",
              "ගනුදෙනුව තහවුරු වෙමින් පවතී. කරුණාකර මොහොතක් රැඳී සිටින්න.",
              "info"
            );
          }
        } catch (err: any) {
          console.error(err);
          showNotification(
            "Verification error: " + err.message,
            "ගනුදෙනුව සත්‍යාපනය කිරීමේ දෝෂයක්: " + err.message,
            "error"
          );
        }
      };

      (window as any).payhere.onDismissed = function() {
        console.log("PayHere payment dismissed");
        showNotification(
          "Payment flow cancelled by user.",
          "ගෙවීමේ ක්‍රියාවලිය අවලංගු කරන ලදී.",
          "info"
        );
      };

      (window as any).payhere.onError = function(error: any) {
        console.error("PayHere Error: ", error);
        showNotification(
          "PayHere System Error: " + error,
          "පේහියර් පද්ධති දෝෂයක්: " + error,
          "error"
        );
      };

      // Start checkout popup
      (window as any).payhere.startPayment(paymentData);
      
    } catch (error: any) {
      console.error(error);
      showNotification(
        "Failed to launch PayHere payment wrapper: " + error.message,
        "පේහියර් ආරම්භ කිරීමේ දෝෂයක්: " + error.message,
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCardPayment = async () => {
    // Card payments integrated via PayHere secure gateway
    handlePayHerePayment();
  };

  const handlePayPalPayment = async () => {
    if (!user || !amount) {
      showNotification(
        "Please enter the amount first.",
        "කරුණාකර පේපෑල් තැන්පතුව සඳහා මුදලක් ඇතුළත් කරන්න.",
        "error"
      );
      return;
    }
    
    showNotification("PayPal Gateway is initializing...", "පේපෑල් ගෙවීම් දොරටුව සක්‍රිය වෙමින් පවතී...", "info");
    setLoading(true);
    try {
        const res = await fetch('/api/finance/paypal/bridge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ value: parseFloat(amount).toFixed(2), userId: user.uid })
        });
        const data = await res.json();
        
        if (data.status === "SUCCESS" && data.orderId) {
            // A real integration would redirect the user to PayPal approval URL
            if (data.approveUrl && data.approveUrl !== '#') {
                // If it is in iframe, suggest opening in new tab, or just redirect top
                window.open(data.approveUrl, "_blank");
                showNotification(
                    "PayPal window opened! Please complete your transaction.", 
                    "පේපෑල් ගෙවීම සඳහා නව කවුළුවක් විවෘත විය. කරුණාකර ගෙවීම සම්පූර්ණ කරන්න.", 
                    "info"
                );
            } else {
                 showNotification(
                    "Order created but no approval link returned.", 
                    "ඇණවුම සැකසිණි, නමුත් අනුමත කිරීමේ ලින්ක් එකක් නොලැබිණි.", 
                    "error"
                );
            }
        } else {
            showNotification(
                data.message || "PayPal initiation failed.",
                "පේපෑල් ගෙවීම් දොරටුව ආරම්භ කිරීමට නොහැකි විය. " + (data.message || ""),
                "error"
            );
        }
    } catch (err: any) {
        showNotification(
            "PayPal Gateway Error: " + err.message,
            "පේපෑල් ගෙවීම් දොරටු දෝෂයකි: " + err.message,
            "error"
        );
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-6 md:p-8 border border-cyan/20 shadow-[0_0_25px_rgba(0,229,255,0.15)] relative overflow-hidden backdrop-blur-md">
      {/* Decorative pulse background elements */}
      <div className="absolute top-[-50px] right-[-50px] w-32 h-32 bg-cyan/10 rounded-full blur-3xl animate-pulse"></div>
      
      <div className="flex justify-between items-center mb-6 relative z-10">
        <div>
          <h3 className="text-xs font-black text-white/50 uppercase tracking-widest">
            Sovereign Ledger & Neo-Bank
          </h3>
          <h2 className="text-xl font-bold font-sans text-cyan flex items-center gap-2 mt-1">
            <Wallet className="w-5 h-5 text-cyan animate-bounce" /> NEXGEN TRADE WALLET
          </h2>
        </div>
        <button 
          onClick={fetchBalance}
          disabled={loading}
          className="p-2.5 rounded-full bg-white/5 border border-white/10 text-cyan hover:bg-cyan/15 hover:border-cyan/30 transition-all cursor-pointer disabled:opacity-50"
          title="ශේෂය යාවත්කාලීන කරන්න"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan' : ''}`} />
        </button>
      </div>

      {notification && (
        <div className={`mb-6 p-4 rounded-2xl border flex items-start gap-3 relative z-20 animate-fade-in ${
          notification.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
            : notification.type === 'error'
            ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            : 'bg-cyan/10 border-cyan/30 text-cyan'
        }`}>
          <div className="mt-0.5 shrink-0">
            {notification.type === 'success' ? (
              <Check className="w-5 h-5 text-emerald-400" />
            ) : notification.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-400" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-cyan animate-pulse" />
            )}
          </div>
          <div className="flex-1 text-xs">
            <span className="font-bold block text-white/90 mb-0.5">{notification.sinhalaMessage}</span>
            <span className="opacity-70 font-mono block">{notification.message}</span>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="p-1 rounded-full text-white/40 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      
      <div className="bg-black/30 border border-white/5 rounded-2xl p-6 mb-6">
        <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 block">ගිණුමේ මුළු ශේෂය (Available balance)</label>
        <div className="text-4xl font-mono font-black text-white mt-2 tracking-tight flex items-baseline gap-1">
          <span className="text-xl font-bold text-cyan font-sans">$</span>
          {loading ? "..." : (balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          <span className="text-xs text-white/30 font-sans ml-2">USD</span>
        </div>
        <div className="flex items-center gap-1.5 mt-2.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>සැබෑ ගනුදෙනු පමණි (Live Production Gateway Active)</span>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs uppercase tracking-wider text-white/60 font-semibold mb-2 block">
            මුදල ඇතුළත් කරන්න (Enter Amount in USD)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-white/40 font-mono font-black">$</span>
            <input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              placeholder="0.00" 
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-3.5 pl-8 text-white font-mono text-base focus:border-cyan/50 focus:ring-1 focus:ring-cyan/30 outline-none transition-all"
            />
          </div>
        </div>

        {/* Dynamic Action Buttons Grid */}
        <div className="grid grid-cols-1 gap-3 pt-2">
          {/* PayHere Integration Button */}
          <button 
            onClick={handlePayHerePayment}
            disabled={loading}
            className={`w-full relative group overflow-hidden text-black font-black uppercase text-xs tracking-widest p-4 rounded-2xl shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_30px_rgba(52,211,153,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 text-center bg-gradient-to-r from-emerald-400 to-teal-500`}
          >
            <CreditCard className="w-5 h-5 text-black group-hover:scale-110 transition-transform" />
            <span>සැබෑ පේමන්ට් ගේට්වේ (PayHere Live Checkout)</span>
          </button>
        </div>

        {/* Accepted Payment Methods - Professional Trust Badges */}
        <div className="grid grid-cols-3 gap-3 py-6 border-t border-white/5 mt-6">
            <button 
                type="button"
                onClick={handleCardPayment}
                disabled={loading}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-black/20 border border-white/5 hover:border-cyan-500/30 transition-all cursor-pointer w-full group"
            >
                <CreditCard className="w-5 h-5 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span className="text-white/40 text-[9px] font-bold uppercase tracking-wider group-hover:text-cyan-200">Cards</span>
            </button>
            <button 
                type="button"
                onClick={handlePayPalPayment}
                disabled={loading}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-black/20 border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer w-full group"
            >
                <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center text-[9px] text-indigo-400 font-black">P</div>
                <span className="text-white/40 text-[9px] font-bold uppercase tracking-wider group-hover:text-indigo-200">PayPal</span>
            </button>
            <button 
                type="button"
                onClick={handlePayHerePayment}
                disabled={loading}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-black/20 border border-white/5 hover:border-emerald-500/30 transition-all cursor-pointer w-full group"
            >
                <div className="w-5 h-5 rounded bg-emerald-500/20 flex items-center justify-center text-[9px] text-emerald-400 font-black">PH</div>
                <span className="text-white/40 text-[9px] font-bold uppercase tracking-wider group-hover:text-emerald-200">PayHere</span>
            </button>
        </div>

        {/* Withdrawal action - Outgoing Settlement */}
        <button 
          onClick={() => handleTransaction('withdraw')}
          disabled={loading}
          className="w-full mt-2 bg-gradient-to-r from-rose-950/40 to-rose-900/20 border border-rose-500/20 hover:border-rose-500/50 text-rose-300 font-bold uppercase text-[11px] tracking-widest p-3.5 rounded-2xl hover:bg-rose-950/60 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <ArrowUpCircle className="w-4 h-4 text-rose-500 animate-pulse" />
          <span>ගිණුමෙන් මුදල් ලබාගැනීම (B2B Settlement Payout)</span>
        </button>
      </div>
    </div>
  );
}

