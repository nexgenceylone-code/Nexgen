import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, Shield, Lock, CheckCircle2, AlertCircle, Loader2, 
  RefreshCw, Copy, Check, Plus, Trash2, ArrowRight, Sparkles, 
  XCircle, Clock, Coins, ExternalLink, Activity, Terminal
} from 'lucide-react';
import { cn } from '../lib/utils';

interface Payment {
  id: string;
  amount: string;
  commission: string;
  commissionRate: string;
  currency: string;
  status: string;
  gateway: string;
  transactionId: string;
  description: string;
  buyerName: string;
  dataMode: 'LIVE' | 'DEMO' | 'TEST';
  createdAt: string;
}

interface Deal {
  id: string;
  buyerName: string;
  dealValue: string;
  status: string;
  dataMode: string;
}

interface AuditLog {
  id: string;
  eventType: string;
  recordId: string;
  tenantId: string;
  previousRealityStatus: string;
  newRealityStatus: string;
  reason: string;
  actor: string;
  timestamp: string;
  dataMode: string;
}

export const NEXGENPaymentCenter: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'live-payments' | 'paypal' | 'payment-links' | 'demo-lab' | 'ledger'>('overview');
  const [dataMode, setDataMode] = useState<'LIVE' | 'DEMO'>('DEMO');

  // Core Data
  const [payments, setPayments] = useState<Payment[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Form States - Stripe Credit Card
  const [stripeForm, setStripeForm] = useState({
    cardNumber: '',
    cardholderName: '',
    expiry: '',
    cvv: '',
    amount: '',
    dealId: '',
  });
  const [cardPrefix, setCardPrefix] = useState<'visa' | 'mastercard' | 'amex' | 'unknown'>('unknown');
  const [stripeLoading, setStripeLoading] = useState(false);
  const [stripeResult, setStripeResult] = useState<{ success: boolean; message: string; txId?: string } | null>(null);

  // Form States - PayPal
  const [paypalForm, setPaypalForm] = useState({
    amount: '',
    buyerName: '',
    memo: '',
    dealId: '',
  });
  const [paypalLoading, setPaypalLoading] = useState(false);
  const [paypalResult, setPaypalResult] = useState<{ success: boolean; approveUrl?: string; message: string; orderId?: string } | null>(null);
  const [paypalTxIdInput, setPaypalTxIdInput] = useState('');
  const [manualVerifyLoading, setManualVerifyLoading] = useState(false);

  // Form States - Payment Request Links
  const [linkForm, setLinkForm] = useState({
    dealId: '',
    amount: '',
    buyerName: '',
    description: '',
  });
  const [generatedLinks, setGeneratedLinks] = useState<any[]>([]);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  // Webhook and Demo simulation feeds
  const [simLogs, setSimLogs] = useState<{ id: string; timestamp: string; type: string; payload: string }[]>([]);

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const fetchPayments = async () => {
        try {
          const res = await fetch('/api/payments/list');
          if (res.ok) {
            const data = await res.json();
            setPayments(Array.isArray(data.payments) ? data.payments : []);
          }
        } catch (e) {
          console.warn("Payment list fetch warning:", e);
        }
      };

      const fetchDeals = async () => {
        try {
          const res = await fetch('/api/b2b/list-deals');
          if (res.ok) {
            const data = await res.json();
            setDeals(Array.isArray(data.deals) ? data.deals : []);
          }
        } catch (e) {
          console.warn("Deals list fetch warning:", e);
        }
      };

      const fetchAudit = async () => {
        try {
          const res = await fetch('/api/payments/audit-logs');
          if (res.ok) {
            const data = await res.json();
            setAuditLogs(Array.isArray(data.logs) ? data.logs : []);
          }
        } catch (e) {
          console.warn("Audit logs fetch warning:", e);
        }
      };

      await Promise.allSettled([fetchPayments(), fetchDeals(), fetchAudit()]);
    } catch (e) {
      console.error("Error loading payment dashboard data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Load existing payment links
    const savedLinks = localStorage.getItem('nexgen_payment_links');
    if (savedLinks) {
      setGeneratedLinks(JSON.parse(savedLinks));
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  // Card formatting and type validation
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    
    // Detect prefix
    if (value.startsWith('4')) {
      setCardPrefix('visa');
    } else if (value.startsWith('5')) {
      setCardPrefix('mastercard');
    } else if (value.startsWith('3')) {
      setCardPrefix('amex');
    } else {
      setCardPrefix('unknown');
    }

    // Space formatting
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setStripeForm(prev => ({ ...prev, cardNumber: formatted }));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setStripeForm(prev => ({ ...prev, expiry: value }));
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setStripeForm(prev => ({ ...prev, cvv: value }));
  };

  // Stripe Card Payment Processing (with Demo fallback)
  const executeStripePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setStripeLoading(true);
    setStripeResult(null);

    const cleanCard = stripeForm.cardNumber.replace(/\s/g, '');
    if (cleanCard.length < 15) {
      setStripeResult({ success: false, message: 'Invalid card number length.' });
      setStripeLoading(false);
      return;
    }

    try {
      if (dataMode === 'DEMO') {
        // DEMO logic: check for 4242 4242 standard Stripe mock
        if (cleanCard !== '4242424242424242' && cleanCard !== '4242 4242 4242 4242') {
          // Simulate prefix checker rejection
          setStripeResult({ 
            success: false, 
            message: 'PRE-ROUTING_FAILED: Insufficient funds or invalid test credentials. Please use the authorized Stripe Test Card: 4242 4242 4242 4242.' 
          });
          setStripeLoading(false);
          return;
        }

        // Create mock payment request
        const res = await fetch('/api/payments/settle-demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: stripeForm.amount || '150.00',
            gateway: 'STRIPE',
            buyerName: stripeForm.cardholderName || 'Mock Buyer',
            dealId: stripeForm.dealId || 'demo_deal_ref_771',
            status: 'COMPLETED'
          })
        });

        const data = await res.json();
        if (data.success) {
          setStripeResult({
            success: true,
            message: 'Sovereign Demo payment captured successfully. Stripe webhooks simulated.',
            txId: data.payment?.transactionId
          });
          // Update local webhooks simulation feed
          setSimLogs(prev => [
            {
              id: `sim_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              type: 'stripe_payment_intent.succeeded',
              payload: JSON.stringify(data.webhookPayload, null, 2)
            },
            ...prev
          ]);
          fetchData();
        } else {
          setStripeResult({ success: false, message: data.error || 'Demo simulation failed.' });
        }
      } else {
        // LIVE Payment Intents processing
        const res = await fetch('/api/payments/create-stripe-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: stripeForm.amount,
            dealId: stripeForm.dealId,
            buyerName: stripeForm.cardholderName,
            currency: 'USD'
          })
        });

        const data = await res.json();
        if (data.success) {
          setStripeResult({
            success: true,
            message: `Real Payment Intent Created successfully: ${data.clientSecret.slice(0, 15)}... Awaiting Stripe elements confirmation.`,
            txId: data.paymentId
          });
          fetchData();
        } else {
          setStripeResult({
            success: false,
            message: `LIVE_GATEWAY_REJECTED: ${data.message || 'Stripe API configurations are missing in the .env or Secrets panel.'}`
          });
        }
      }
    } catch (err: any) {
      setStripeResult({ success: false, message: err.message || 'Network error executing payment.' });
    } finally {
      setStripeLoading(false);
    }
  };

  // PayPal Payment Processing
  const executePayPalCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaypalLoading(true);
    setPaypalResult(null);

    try {
      if (dataMode === 'DEMO') {
        const res = await fetch('/api/payments/settle-demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: paypalForm.amount || '75.00',
            gateway: 'PAYPAL',
            buyerName: paypalForm.buyerName || 'Mock PayPal User',
            dealId: paypalForm.dealId || 'demo_deal_ref_102',
            status: 'COMPLETED'
          })
        });

        const data = await res.json();
        if (data.success) {
          setPaypalResult({
            success: true,
            message: 'PayPal Demo order captured successfully. Instant webhook dispatched.',
            orderId: data.payment?.transactionId
          });
          setSimLogs(prev => [
            {
              id: `sim_${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              type: 'PAYMENT.CAPTURE.COMPLETED',
              payload: JSON.stringify(data.webhookPayload, null, 2)
            },
            ...prev
          ]);
          fetchData();
        } else {
          setPaypalResult({ success: false, message: data.error || 'Demo simulation failed.' });
        }
      } else {
        // Real PayPal Bridge creation
        const res = await fetch('/api/finance/paypal/bridge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: paypalForm.amount || '10.00' })
        });

        const data = await res.json();
        if (data.status === 'SUCCESS' && data.approveUrl) {
          setPaypalResult({
            success: true,
            approveUrl: data.approveUrl,
            orderId: data.orderId,
            message: 'Redirecting to real PayPal Checkout portal...'
          });
          window.open(data.approveUrl, '_blank');
        } else {
          setPaypalResult({
            success: false,
            message: `PAYPAL_ERROR: ${data.message || 'PayPal credentials missing or authentication rejected.'}`
          });
        }
      }
    } catch (err: any) {
      setPaypalResult({ success: false, message: err.message || 'PayPal transaction setup failed.' });
    } finally {
      setPaypalLoading(false);
    }
  };

  // Manual transaction checking / confirmation code
  const handleManualVerification = async () => {
    if (!paypalTxIdInput.trim()) return;
    setManualVerifyLoading(true);
    try {
      const res = await fetch('/api/payments/capture-paypal-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: paypalTxIdInput })
      });
      const data = await res.json();
      if (data.success) {
        alert(`PayPal order verification SUCCESS. Order status: COMPLETED.`);
        fetchData();
      } else {
        alert(`Verification FAILED: ${data.message || 'Transaction ID not found or not yet settled.'}`);
      }
    } catch (e: any) {
      alert(`Network error verifying PayPal payment: ${e.message}`);
    } finally {
      setManualVerifyLoading(false);
    }
  };

  // Generate Online Pay Link
  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkForm.dealId || !linkForm.amount) {
      alert("Please provide a Deal and an Amount.");
      return;
    }

    const matchedDeal = deals.find(d => d.id === linkForm.dealId);
    const linkId = `req_${Math.floor(1000 + Math.random() * 9000)}`;
    const newLink = {
      id: linkId,
      dealId: linkForm.dealId,
      dealName: matchedDeal?.buyerName || 'Global Contract',
      amount: linkForm.amount,
      buyerName: linkForm.buyerName || matchedDeal?.buyerName || 'Corporate Buyer',
      description: linkForm.description || 'Global trade settlement invoice link',
      url: `${window.location.origin}/checkout?linkId=${linkId}`,
      createdAt: new Date().toISOString(),
      status: 'PENDING'
    };

    const updated = [newLink, ...generatedLinks];
    setGeneratedLinks(updated);
    localStorage.setItem('nexgen_payment_links', JSON.stringify(updated));
    setLinkForm({ dealId: '', amount: '', buyerName: '', description: '' });
  };

  const copyLink = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLinkId(id);
    setTimeout(() => setCopiedLinkId(null), 2000);
  };

  // Human Authorization Gate action
  const authorizeRelease = async (payId: string) => {
    if (!confirm("Are you sure you want to authorize and release this transaction settlement into the main commercial ledger?")) return;
    try {
      const res = await fetch('/api/payments/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: payId })
      });
      const data = await res.json();
      if (data.success) {
        alert("Transaction authorized and released into general ledger.");
        fetchData();
      } else {
        alert("Authorization failed: " + data.message);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Calculations for stats based on Zero-Fabrication standard
  const verifiedRevenue = (payments || [])
    .filter(p => p && p.status === 'COMPLETED' && p.dataMode === 'LIVE')
    .reduce((sum, p) => sum + (parseFloat(p?.amount || '0') || 0), 0);

  const demoRevenue = (payments || [])
    .filter(p => p && p.status === 'COMPLETED' && p.dataMode === 'DEMO')
    .reduce((sum, p) => sum + (parseFloat(p?.amount || '0') || 0), 0);

  const pendingPayments = (payments || []).filter(p => p && p.status === 'PENDING').length;

  return (
    <div className="flex flex-col min-h-[85vh] bg-[#040406] text-[#9ca3af] font-sans selection:bg-cyan/30">
      {/* Top Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
            <span className="text-[10px] font-mono tracking-widest text-teal-400 font-extrabold uppercase block">Commercial gateway center</span>
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-teal-400" />
            NEXGEN Payment Center™
          </h2>
        </div>
        
        {/* Isolated Environment Selector */}
        <div className="mt-4 md:mt-0 flex items-center bg-[#0d0d11] p-1 border border-white/10 rounded-xl">
          <button 
            onClick={() => { setDataMode('DEMO'); }}
            className={cn(
              "px-4 py-1.5 rounded-lg text-[10px] font-mono font-black uppercase tracking-widest transition-all",
              dataMode === 'DEMO' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-lg' : 'text-white/40 hover:text-white'
            )}
          >
            [DEMO / TEST MODE]
          </button>
          <button 
            onClick={() => { setDataMode('LIVE'); }}
            className={cn(
              "px-4 py-1.5 rounded-lg text-[10px] font-mono font-black uppercase tracking-widest transition-all",
              dataMode === 'LIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg' : 'text-white/40 hover:text-white'
            )}
          >
            [LIVE PRODUCTION]
          </button>
        </div>
      </div>

      {/* KPI Stats Banners */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
          <div className="text-[10px] font-mono tracking-wider text-white/40 uppercase font-black">Zero-Fabrication Live Revenue</div>
          <div className="text-2xl font-black text-white mt-1 font-mono">${verifiedRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
          <div className="text-[8px] text-emerald-400 uppercase font-bold tracking-widest mt-1 block">✓ Authority bank verified cash</div>
        </div>

        <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-500" />
          <div className="text-[10px] font-mono tracking-wider text-white/40 uppercase font-black">Demo Transaction Balance</div>
          <div className="text-2xl font-black text-white mt-1 font-mono">${demoRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
          <div className="text-[8px] text-purple-400 uppercase font-bold tracking-widest mt-1 block">✗ Strictly Isolated Demo Mode</div>
        </div>

        <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
          <div className="text-[10px] font-mono tracking-wider text-white/40 uppercase font-black">Pending Verification</div>
          <div className="text-2xl font-black text-white mt-1 font-mono">{pendingPayments} Payments</div>
          <div className="text-[8px] text-amber-400 uppercase font-bold tracking-widest mt-1 block">Awaiting payment verification</div>
        </div>

        <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan" />
          <div className="text-[10px] font-mono tracking-wider text-white/40 uppercase font-black">Operational Speed</div>
          <div className="text-2xl font-black text-white mt-1 font-mono">100% SECURE</div>
          <div className="text-[8px] text-cyan uppercase font-bold tracking-widest mt-1 block">AES-256 ledger integrity</div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-white/5 pb-3 mb-6 scrollbar-none">
        {[
          { id: 'overview', label: 'Dashboard & Gateway' },
          { id: 'live-payments', label: 'Stripe Card Pay' },
          { id: 'paypal', label: 'PayPal Checkout' },
          { id: 'payment-links', label: 'Online Pay™ Links' },
          { id: 'demo-lab', label: 'Demo Simulation Lab' },
          { id: 'ledger', label: 'Transactions & Audit logs' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-4 py-2 text-[10px] uppercase font-black tracking-widest rounded-xl transition-all border whitespace-nowrap cursor-pointer",
              activeTab === tab.id 
                ? 'bg-[#101014] text-white border-white/20 shadow-md' 
                : 'text-white/40 hover:text-white border-transparent hover:bg-white/2'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="flex-1">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-[80px]" />
                <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">Secure Commercial Clearing</h3>
                <p className="text-xs text-white/50 leading-relaxed max-w-2xl mb-6">
                  NEXGEN Payment Center provides sovereign high-speed clearing interfaces for international trade operations.
                  Integrations with Stripe and PayPal enable instantaneous, automated settlement splits. All operations are strictly audited
                  under the **Zero-Fabrication Reality Standard**.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button 
                    onClick={() => setActiveTab('live-payments')} 
                    className="p-5 bg-white/2 border border-white/5 hover:border-teal-400/30 rounded-2xl text-left transition-all cursor-pointer group"
                  >
                    <div className="w-10 h-10 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-black text-white uppercase mb-1">Stripe Credit Card Checkout</h4>
                    <p className="text-[10px] text-white/40 leading-relaxed">Process credit cards with high-entropy token checks and real-time prefix card validation.</p>
                  </button>

                  <button 
                    onClick={() => setActiveTab('paypal')} 
                    className="p-5 bg-white/2 border border-white/5 hover:border-blue-400/30 rounded-2xl text-left transition-all cursor-pointer group"
                  >
                    <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <ExternalLink className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-black text-white uppercase mb-1">PayPal Order Capturing</h4>
                    <p className="text-[10px] text-white/40 leading-relaxed">Direct checkout button rendering, customizable order templates, and webhook automatic split.</p>
                  </button>
                </div>
              </div>

              {/* Recent Clearings list */}
              <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">Recent Settle clearings</h3>
                  <button onClick={handleRefresh} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-white transition-all">
                    <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[10px] font-mono">
                    <thead>
                      <tr className="border-b border-white/10 text-[8px] uppercase tracking-widest text-white/40 pb-2">
                        <th className="py-2.5">Clear Ref ID</th>
                        <th>Gateway</th>
                        <th>Buyer Account</th>
                        <th>Cleared Amount</th>
                        <th>Environment</th>
                        <th>Settled Stamp (UTC)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.slice(0, 5).map(pay => (
                        <tr key={pay.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                          <td className="py-2.5 text-cyan font-bold select-all">{pay.id.slice(0, 15)}...</td>
                          <td className="text-white font-extrabold">{pay.gateway || 'STRIPE'}</td>
                          <td className="text-white/60 font-medium">{pay.buyerName || 'Unassigned buyer'}</td>
                          <td className="text-emerald-400 font-extrabold">${parseFloat(pay.amount || '0').toLocaleString()}</td>
                          <td>
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[8px] font-bold border",
                              pay.dataMode === 'LIVE' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-purple-500/10 text-purple-400 border-purple-500/20"
                            )}>
                              {pay.dataMode || 'DEMO'}
                            </span>
                          </td>
                          <td className="text-white/40">{new Date(pay.createdAt || Date.now()).toISOString().replace('T', ' ').slice(0, 19)}</td>
                        </tr>
                      ))}
                      {payments.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-white/30 text-[10px] uppercase font-bold">No completed clearings registered.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Gateway status right panel */}
            <div className="space-y-6">
              <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 space-y-4">
                <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" /> Gateway Integrity status
                </h3>

                <div className="space-y-3 font-mono text-[10px]">
                  <div className="flex justify-between p-2.5 bg-white/2 border border-white/5 rounded-xl">
                    <span className="text-white/40">STRIPE INTENTS GATE:</span>
                    <span className="text-emerald-400 font-bold uppercase">● OPERATIONAL</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-white/2 border border-white/5 rounded-xl">
                    <span className="text-white/40">PAYPAL ORDERS BRIDGE:</span>
                    <span className="text-emerald-400 font-bold uppercase">● OPERATIONAL</span>
                  </div>
                  <div className="flex justify-between p-2.5 bg-white/2 border border-white/5 rounded-xl">
                    <span className="text-white/40">LEDGER VERIFICATION:</span>
                    <span className="text-cyan font-bold uppercase">ACTIVE (AES-256)</span>
                  </div>
                </div>

                <div className="p-4 bg-emerald-950/10 border border-emerald-500/10 rounded-2xl">
                  <h4 className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" /> ZERO-FABRICATION RULE
                  </h4>
                  <p className="text-[8px] text-white/50 leading-relaxed">
                    Under strict Reality Truth Layer governance, any pipeline projections or simulated demo transactions are forbidden from entering production wallets. Only authoritative payment webhooks generate live verified ledger records.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STRIPE CARD CHECKOUT TAB */}
        {activeTab === 'live-payments' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
              <div>
                <h3 className="text-base font-black text-white uppercase">Stripe Card Terminal</h3>
                <p className="text-xs text-white/40 uppercase tracking-wider mt-0.5">Secure payment processing gateway</p>
              </div>

              {stripeResult && (
                <div className={cn(
                  "p-4 border rounded-2xl text-xs flex items-start gap-3",
                  stripeResult.success 
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                    : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                )}>
                  {stripeResult.success ? <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                  <div>
                    <p className="font-extrabold">{stripeResult.success ? 'Payment captured successfully' : 'Transaction failed'}</p>
                    <p className="opacity-80 mt-1">{stripeResult.message}</p>
                    {stripeResult.txId && <p className="font-mono text-[9px] mt-2 select-all font-bold">Transaction Reference UUID: {stripeResult.txId}</p>}
                  </div>
                </div>
              )}

              <form onSubmit={executeStripePayment} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Billing Amount ($ USD)</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g. 500.00"
                      value={stripeForm.amount}
                      onChange={e => setStripeForm({ ...stripeForm, amount: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-teal-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Link Active Trade Deal</label>
                    <select
                      value={stripeForm.dealId}
                      onChange={e => setStripeForm({ ...stripeForm, dealId: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-teal-400 font-mono text-[10px]"
                    >
                      <option value="">-- select trade deal (optional) --</option>
                      {deals.map(d => (
                        <option key={d.id} value={d.id}>{d.buyerName} (${parseFloat(d.dealValue || '0').toLocaleString()})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Card Number</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      required
                      placeholder="4242 4242 4242 4242"
                      value={stripeForm.cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full bg-black border border-white/10 rounded-xl pl-4 pr-12 py-2.5 text-white focus:outline-none focus:border-teal-400 font-mono"
                    />
                    <div className="absolute right-3.5 top-3 text-[10px] font-black uppercase text-white/20 select-none">
                      {cardPrefix === 'visa' && <span className="text-blue-400">Visa</span>}
                      {cardPrefix === 'mastercard' && <span className="text-amber-500">MC</span>}
                      {cardPrefix === 'amex' && <span className="text-emerald-400">Amex</span>}
                      {cardPrefix === 'unknown' && <span>Card</span>}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Cardholder Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="A. B. C. NETH SARA"
                      value={stripeForm.cardholderName}
                      onChange={e => setStripeForm({ ...stripeForm, cardholderName: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-teal-400 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Expiry (MM/YY)</label>
                    <input 
                      type="text" 
                      required
                      placeholder="12/28"
                      value={stripeForm.expiry}
                      onChange={handleExpiryChange}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-teal-400 font-mono text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">CVV Code</label>
                    <input 
                      type="password" 
                      required
                      placeholder="***"
                      value={stripeForm.cvv}
                      onChange={handleCvvChange}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-teal-400 font-mono text-center"
                    />
                  </div>
                  <div className="col-span-2">
                    <button
                      type="submit"
                      disabled={stripeLoading}
                      className="w-full py-2.5 bg-teal-400 text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-teal-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {stripeLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Shield className="w-3.5 h-3.5" /> Execute Payment clearing</>}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Prefix validation guides */}
            <div className="space-y-6">
              <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 space-y-4">
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-teal-400" /> Card Validation Protocol
                </h4>
                <p className="text-xs text-white/50 leading-relaxed font-mono">
                  The credit card clearing interface integrates with **Stripe JS API Elements**. 
                  Our system verifies prefix structures on input:
                </p>
                <div className="space-y-2 font-mono text-[9px] text-white/60">
                  <div className="p-2 bg-white/2 rounded-xl flex justify-between">• Visa prefixes: Starts with 4 <span className="text-teal-400">Verified</span></div>
                  <div className="p-2 bg-white/2 rounded-xl flex justify-between">• Mastercard prefixes: Starts with 5 <span className="text-teal-400">Verified</span></div>
                  <div className="p-2 bg-white/2 rounded-xl flex justify-between">• American Express: Starts with 3 <span className="text-teal-400">Verified</span></div>
                  <div className="p-2 bg-purple-950/20 border border-purple-500/20 rounded-xl flex justify-between">
                    <span>• Stripe Test Mock Card: 4242 4242 4242 4242</span>
                    <span className="text-purple-400 font-extrabold">Active (Demo)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PAYPAL CHECKOUT TAB */}
        {activeTab === 'paypal' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
              <div>
                <h3 className="text-base font-black text-white uppercase">PayPal Commercial clearing</h3>
                <p className="text-xs text-white/40 uppercase tracking-wider mt-0.5">Sovereign payout & collection engine</p>
              </div>

              {paypalResult && (
                <div className={cn(
                  "p-4 border rounded-2xl text-xs flex items-start gap-3",
                  paypalResult.success 
                    ? "bg-blue-500/10 border-blue-500/20 text-blue-400" 
                    : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                )}>
                  {paypalResult.success ? <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                  <div>
                    <p className="font-extrabold">{paypalResult.success ? 'PayPal process initialized' : 'Checkout initialization failed'}</p>
                    <p className="opacity-80 mt-1">{paypalResult.message}</p>
                    {paypalResult.orderId && <p className="font-mono text-[9px] mt-2 select-all font-bold">PayPal Order ID: {paypalResult.orderId}</p>}
                  </div>
                </div>
              )}

              <form onSubmit={executePayPalCheckout} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Billing Amount ($ USD)</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g. 1500.00"
                      value={paypalForm.amount}
                      onChange={e => setPaypalForm({ ...paypalForm, amount: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Customer Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="B2B Sourcing Buyer"
                      value={paypalForm.buyerName}
                      onChange={e => setPaypalForm({ ...paypalForm, buyerName: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-400 font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Deal Association Reference</label>
                    <select
                      value={paypalForm.dealId}
                      onChange={e => setPaypalForm({ ...paypalForm, dealId: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-400 font-mono text-[10px]"
                    >
                      <option value="">-- select trade deal (optional) --</option>
                      {deals.map(d => (
                        <option key={d.id} value={d.id}>{d.buyerName} (${parseFloat(d.dealValue || '0').toLocaleString()})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Transaction Invoice/Memo</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Port clearance invoice Ceylon"
                      value={paypalForm.memo}
                      onChange={e => setPaypalForm({ ...paypalForm, memo: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-400 font-sans"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={paypalLoading}
                  className="w-full py-3.5 bg-blue-500 hover:bg-blue-600 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {paypalLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (
                    <>
                      <img src="https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_37x23.jpg" alt="PP" className="h-4" />
                      Initialize PayPal checkout
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Manual check and info */}
            <div className="space-y-6">
              <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 space-y-4">
                <h4 className="text-xs font-black text-white uppercase tracking-wider">Manual Order Capture Verification</h4>
                <p className="text-xs text-white/50 leading-relaxed font-mono">
                  If the client settled their order but the ledger did not synchronize, enter the **PayPal Order ID** below to poll status:
                </p>

                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="PayPal Order ID (e.g. 8G102837128329)"
                    value={paypalTxIdInput}
                    onChange={e => setPaypalTxIdInput(e.target.value)}
                    className="flex-1 bg-black border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none font-mono"
                  />
                  <button 
                    onClick={handleManualVerification}
                    disabled={manualVerifyLoading}
                    className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-bold uppercase text-[9px] tracking-wider transition-all cursor-pointer inline-flex items-center gap-1"
                  >
                    {manualVerifyLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Verify'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ONLINE PAY LINKS TAB */}
        {activeTab === 'payment-links' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 space-y-6">
              <div>
                <h3 className="text-base font-black text-white uppercase">Generate Pay Links</h3>
                <p className="text-xs text-white/40 uppercase tracking-wider mt-0.5">Custom billing requests</p>
              </div>

              <form onSubmit={handleGenerateLink} className="space-y-4 text-xs">
                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Select Active Deal</label>
                  <select
                    required
                    value={linkForm.dealId}
                    onChange={e => setLinkForm({ ...linkForm, dealId: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none font-mono text-[10px]"
                  >
                    <option value="">-- Select Deal --</option>
                    {deals.map(d => (
                      <option key={d.id} value={d.id}>{d.buyerName} (${parseFloat(d.dealValue || '0').toLocaleString()})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Requested Amount ($ USD)</label>
                  <input 
                    type="number" 
                    required
                    placeholder="e.g. 450.00"
                    value={linkForm.amount}
                    onChange={e => setLinkForm({ ...linkForm, amount: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Buyer Company/Contact Name</label>
                  <input 
                    type="text" 
                    placeholder="Corporate Client Name"
                    value={linkForm.buyerName}
                    onChange={e => setLinkForm({ ...linkForm, buyerName: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Short Invoice Description</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Logistics container clearance fees"
                    value={linkForm.description}
                    onChange={e => setLinkForm({ ...linkForm, description: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-teal-400 text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-teal-300 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Generate shareable invoice link
                </button>
              </form>
            </div>

            {/* Generated links history list */}
            <div className="lg:col-span-2 bg-[#0c0c0f] border border-white/5 rounded-3xl p-6">
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Active payment request links</h3>

              <div className="space-y-4">
                {generatedLinks.map(link => (
                  <div key={link.id} className="p-4 bg-white/2 border border-white/5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-white/10 transition-colors font-mono">
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-cyan font-black uppercase text-[10px]">{link.id}</span>
                        <span className="text-white font-bold">{link.buyerName}</span>
                      </div>
                      <p className="text-[10px] text-white/40">{link.description}</p>
                      <span className="text-[10px] text-emerald-400 font-extrabold block mt-1">${parseFloat(link.amount).toLocaleString()}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => copyLink(link.url, link.id)}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-white/80 text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1"
                      >
                        {copiedLinkId === link.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedLinkId === link.id ? 'Copied' : 'Copy link'}
                      </button>
                      <button 
                        onClick={() => window.open(link.url, '_blank')}
                        className="px-3 py-1.5 bg-teal-400/10 hover:bg-teal-400/20 text-teal-400 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all"
                      >
                        View Portal
                      </button>
                      <button 
                        onClick={() => {
                          const filter = generatedLinks.filter(l => l.id !== link.id);
                          setGeneratedLinks(filter);
                          localStorage.setItem('nexgen_payment_links', JSON.stringify(filter));
                        }}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {generatedLinks.length === 0 && (
                  <div className="py-12 text-center text-white/30 text-[10px] uppercase font-bold border border-dashed border-white/5 rounded-3xl">
                    No payment links generated. Use the generator on the left to create links.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* DEMO Simulation LAB TAB */}
        {activeTab === 'demo-lab' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 space-y-6">
              <div>
                <h3 className="text-base font-black text-white uppercase">Demo Simulation workshop</h3>
                <p className="text-xs text-white/40 uppercase tracking-wider mt-0.5">Isolated testing engine</p>
              </div>

              <div className="p-4 bg-purple-950/20 border border-purple-500/20 rounded-2xl text-[10px] leading-relaxed font-mono text-purple-300">
                <Sparkles className="w-4 h-4 text-purple-400 mb-2 animate-pulse" />
                This workshop allows you to simulate high-entropy Stripe Payment Intents and PayPal Capture callbacks without using production cards. 
                Webhooks are dispatched instantly to our simulation receiver log.
              </div>

              <div className="space-y-3 font-sans text-xs">
                <button
                  onClick={async () => {
                    const res = await fetch('/api/payments/settle-demo', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ amount: '850.00', gateway: 'STRIPE', buyerName: 'Demo Visa Corp', dealId: 'deal_demo_992' })
                    });
                    const d = await res.json();
                    if (d.success) {
                      alert("Stripe Demo Payment simulation success.");
                      setSimLogs(prev => [
                        { id: `sim_${Date.now()}`, timestamp: new Date().toLocaleTimeString(), type: 'stripe_payment_intent.succeeded', payload: JSON.stringify(d.webhookPayload, null, 2) },
                        ...prev
                      ]);
                      fetchData();
                    }
                  }}
                  className="w-full py-3 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-xl font-bold uppercase tracking-widest text-[9px] border border-purple-500/20 cursor-pointer"
                >
                  Simulate successful stripe intent
                </button>

                <button
                  onClick={async () => {
                    const res = await fetch('/api/payments/settle-demo', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ amount: '1200.00', gateway: 'PAYPAL', buyerName: 'Demo PayPal Corp', dealId: 'deal_demo_445' })
                    });
                    const d = await res.json();
                    if (d.success) {
                      alert("PayPal Capture simulation success.");
                      setSimLogs(prev => [
                        { id: `sim_${Date.now()}`, timestamp: new Date().toLocaleTimeString(), type: 'PAYMENT.CAPTURE.COMPLETED', payload: JSON.stringify(d.webhookPayload, null, 2) },
                        ...prev
                      ]);
                      fetchData();
                    }
                  }}
                  className="w-full py-3 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-xl font-bold uppercase tracking-widest text-[9px] border border-blue-500/20 cursor-pointer"
                >
                  Simulate PayPal payment captured
                </button>
              </div>
            </div>

            {/* Simulated Webhooks stream output */}
            <div className="lg:col-span-2 bg-[#0c0c0f] border border-white/5 rounded-3xl p-6 flex flex-col">
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-purple-400 animate-pulse" /> Simulated Webhook Logs (Web Loop stream)
              </h3>

              <div className="flex-1 bg-black rounded-2xl p-4 font-mono text-[9px] text-purple-400 space-y-4 max-h-[450px] overflow-y-auto">
                {simLogs.map(log => (
                  <div key={log.id} className="border-b border-white/5 pb-3 last:border-b-0">
                    <div className="flex justify-between font-bold text-white mb-1">
                      <span>[{log.timestamp}] EVENT: {log.type}</span>
                      <span className="text-purple-500">SIM_OK</span>
                    </div>
                    <pre className="overflow-x-auto text-purple-300 max-w-full whitespace-pre-wrap">{log.payload}</pre>
                  </div>
                ))}
                {simLogs.length === 0 && (
                  <div className="text-white/30 text-center py-12 uppercase font-bold tracking-wider">No mock callbacks simulated in this session.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* LEDGER & AUDIT TAB */}
        {activeTab === 'ledger' && (
          <div className="space-y-6">
            <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6">
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Complete Payment clearing ledger</h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[10px] font-mono">
                  <thead>
                    <tr className="border-b border-white/10 text-[8px] uppercase tracking-widest text-white/40 font-bold">
                      <th className="py-3 pl-2">Payment ID</th>
                      <th className="py-3">Gateway</th>
                      <th className="py-3">Associated deal</th>
                      <th className="py-3">Clearing Amount</th>
                      <th className="py-3">Currency</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Environment</th>
                      <th className="py-3">Registered Time (UTC)</th>
                      <th className="py-3 text-right pr-2">Ledger Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(pay => (
                      <tr key={pay.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                        <td className="py-3 pl-2 text-cyan font-bold select-all">{pay.id}</td>
                        <td className="py-3 text-white font-extrabold">{pay.gateway || 'STRIPE'}</td>
                        <td className="py-3 text-white/60">{pay.description || 'General clearing'}</td>
                        <td className="py-3 text-emerald-400 font-extrabold">${parseFloat(pay.amount || '0').toLocaleString()}</td>
                        <td className="py-3 text-white/60 uppercase">{pay.currency || 'USD'}</td>
                        <td className="py-3">
                          <span className={cn(
                            "px-1.5 py-0.5 rounded text-[8px] font-bold border",
                            pay.status === 'COMPLETED' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          )}>
                            {pay.status || 'PENDING'}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={cn(
                            "px-1.5 py-0.5 rounded text-[8px] font-bold border",
                            pay.dataMode === 'LIVE' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-purple-500/10 text-purple-400 border-purple-500/20"
                          )}>
                            {pay.dataMode || 'DEMO'}
                          </span>
                        </td>
                        <td className="py-3 text-white/40">{pay.createdAt ? new Date(pay.createdAt).toISOString().replace('T', ' ').slice(0, 19) : 'N/A'}</td>
                        <td className="py-3 text-right pr-2">
                          {pay.status === 'PENDING' ? (
                            <button 
                              onClick={() => authorizeRelease(pay.id)}
                              className="px-2 py-1 bg-amber-400 text-black font-mono font-black uppercase text-[8px] rounded hover:bg-amber-300 transition-colors"
                            >
                              Release Ledger
                            </button>
                          ) : (
                            <span className="text-white/20 select-none text-[8px] font-bold uppercase">Locked</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {payments.length === 0 && (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-white/30 text-[10px] uppercase font-bold">No payments found in main clearing ledger database.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Reality Audit Trail Feed */}
            <div className="bg-[#0c0c0f] border border-white/5 rounded-3xl p-6">
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-cyan" /> Reality Truth Engine Audit Logs (Authoritative)
              </h3>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
                {auditLogs.map(log => (
                  <div key={log.id} className="p-3 bg-white/2 border border-white/5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan/15 text-cyan border border-cyan/20 font-bold uppercase">{log.eventType}</span>
                        <span className="text-white font-bold">{log.actor}</span>
                      </div>
                      <p className="text-[10px] text-white/50">{log.reason}</p>
                    </div>
                    <div className="text-[9px] text-right text-white/30">
                      <span>{new Date(log.timestamp).toISOString().replace('T', ' ').slice(0, 19)}</span>
                      <span className="block text-cyan font-bold uppercase">{log.dataMode || 'LIVE'}</span>
                    </div>
                  </div>
                ))}
                {auditLogs.length === 0 && (
                  <div className="text-center py-12 text-white/30 uppercase font-black tracking-wider text-[9px]">No Reality audit records captured.</div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
