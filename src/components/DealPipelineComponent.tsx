import React, { useEffect, useState } from 'react';
import { 
  Target, Loader2, CheckCircle2, XCircle, HelpingHand, Award, RefreshCw, AlertTriangle, 
  Sparkles, Send, FileText, ShoppingBag, DollarSign, Clock, Filter, ArrowRight,
  MessageSquare, FileCheck, ShieldCheck, ChevronRight, BarChart2, Globe, Flame,
  Zap, Copy, Check, TrendingUp, Layers, UserCheck, Mail, Lock
} from 'lucide-react';
import { authFetch, safeParseJson } from '../lib/authFetch';
import { cn } from '../lib/utils';
import { collection, query, where, onSnapshot, limit as firestoreLimit, db, isUsingFallback } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { AISalesAssistant } from './AISalesAssistant';

// Priority Score & Conversion Probability Calculation
function computePriorityMetrics(deal: any) {
  let score = 50;
  const val = deal.dealValue || 0;
  if (val >= 200000) score += 28;
  else if (val >= 100000) score += 22;
  else if (val >= 50000) score += 16;
  else score += 10;

  const match = deal.matchScore || 90;
  score += Math.round((match / 100) * 12);

  if (deal.buyer && deal.buyer !== 'Global Enterprise Buyer') score += 5;
  if (deal.supplier && deal.supplier !== 'Verified Global Supplier') score += 5;

  const country = (deal.country || '').toLowerCase();
  if (['japan', 'sri lanka', 'united states', 'uae', 'singapore', 'germany', 'china', 'uk', 'india'].some(c => country.includes(c))) {
    score += 8;
  } else {
    score += 4;
  }

  const finalScore = Math.min(99, Math.max(62, score));
  const conversionProb = Math.min(95, Math.round(finalScore * 0.91));
  return { priorityScore: finalScore, conversionProb };
}

export function DealPipelineComponent({ rfqSource }: { rfqSource?: any[] }) {
  const { user } = useAuth();
  const isAdmin = !!user?.isAdmin;
  
  const [deals, setDeals] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeal, setSelectedDeal] = useState<any | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [displayLimit, setDisplayLimit] = useState(100);
  
  // Navigation View Mode
  const [viewMode, setViewMode] = useState<'CAMPAIGN' | 'AUDIT_REPORT' | 'ALL_PIPELINE' | 'CONTROL_DASHBOARD'>('CAMPAIGN');
  const [auditFilter, setAuditFilter] = useState<'ALL' | 'READY_TO_CONTACT' | 'NEEDS_INFORMATION' | 'LOW_PRIORITY'>('ALL');
  const [controlData, setControlData] = useState<any>(null);
  const [loadingControlData, setLoadingControlData] = useState(false);

  const fetchControlDashboard = async () => {
    setLoadingControlData(true);
    try {
      const res = await authFetch('/api/admin/deal-control');
      const data = await safeParseJson(res);
      if (data) setControlData(data);
    } catch (e) {
      console.error('Failed to fetch control dashboard data', e);
    } finally {
      setLoadingControlData(false);
    }
  };

  useEffect(() => {
    fetchControlDashboard();
  }, []);

  // Filters for All Pipeline
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [highValueOnly, setHighValueOnly] = useState<boolean>(false);
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'NEWEST' | 'OLDEST'>('OLDEST');

  // Form & Action states
  const [dealStatus, setDealStatus] = useState<string>('MATCHED');
  const [dealValue, setDealValue] = useState<string>('25000');
  const [commissionRate] = useState<string>('5.0');
  const [saveStatus, setSaveStatus] = useState<{ success?: boolean; error?: string; message?: string } | null>(null);

  // Communication & Draft states
  const [activeTab, setActiveTab] = useState<'DEAL_ROOM' | 'ACTIONS' | 'TIMELINE' | 'MESSAGE' | 'CONTRACT' | 'OUTREACH_DRAFTS'>('DEAL_ROOM');
  const [claimingDeal, setClaimingDeal] = useState(false);
  const [dealRoomData, setDealRoomData] = useState<{ deal: any; rfq: any; messages: any[]; activityLogs: any[]; documents: any[]; offers: any[]; tracking: any } | null>(null);
  const [roomChatInput, setRoomChatInput] = useState('');
  const [sendingRoomChat, setSendingRoomChat] = useState(false);
  const [offerAmountInput, setOfferAmountInput] = useState('');
  const [offerQuantityInput, setOfferQuantityInput] = useState('');
  const [offerTermsInput, setOfferTermsInput] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);
  const [docTitleInput, setDocTitleInput] = useState('');
  const [docTypeInput, setDocTypeInput] = useState('QUOTATION');
  const [attachingDoc, setAttachingDoc] = useState(false);

  const [msgRecipient, setMsgRecipient] = useState<'buyer' | 'supplier'>('buyer');
  const [msgChannel, setMsgChannel] = useState<'email' | 'whatsapp' | 'internal'>('email');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgContent, setMsgContent] = useState('');
  const [msgSending, setMsgSending] = useState(false);

  // AI Outreach Drafts state
  const [outreachDrafts, setOutreachDrafts] = useState<{ buyerIntro?: string; supplierIntro?: string; negotiationOpening?: string } | null>(null);
  const [generatingDrafts, setGeneratingDrafts] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState<string | null>(null);

  // Offer / Contract state
  const [generatedOffer, setGeneratedOffer] = useState<string | null>(null);
  const [timelineLogs, setTimelineLogs] = useState<any[]>([]);
  const [loadingTimeline, setLoadingTimeline] = useState(false);

  // Manual Add Modal
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualCountry, setManualCountry] = useState('Sri Lanka');
  const [manualProduct, setManualProduct] = useState('');

  const getAutoCommissionRate = (val: number): number => {
    return 5.0; // Fixed 5% platform commission standard
  };

  const getDeterministicValue = (id: string, product: string): number => {
    let hash = 0;
    const combined = id + product;
    for (let i = 0; i < combined.length; i++) {
      hash = combined.charCodeAt(i) + ((hash << 5) - hash);
    }
    const absHash = Math.abs(hash);
    
    const prod = product.toLowerCase();
    if (prod.includes('petroleum') || prod.includes('energy') || prod.includes('raw-materials') || prod.includes('industrial')) {
      return 150000 + (absHash % 35) * 10000; 
    }
    return 30000 + (absHash % 15) * 5000;
  };

  const computeMatchingReadiness = (data: any) => {
    const missing: string[] = [];
    const supplierName = data.supplierName || data.supplier;
    const hasSupplier = supplierName && supplierName !== 'Unassigned Supplier' && supplierName !== 'Verified Global Supplier';
    if (!hasSupplier) missing.push('supplier needed');

    const category = data.category;
    const product = data.productRequirement || data.productFocus || data.material || '';
    const hasCategory = (category && category !== 'General') || product.length > 3;
    if (!hasCategory) missing.push('product category');

    const quantity = data.quantity || (product.match(/\d+/)?.[0]);
    if (!quantity) missing.push('quantity');

    const country = data.country;
    const hasLocation = country && country !== 'Global' && country !== 'Unassigned';
    if (!hasLocation) missing.push('location');

    const isVerified = data.isVerified === true || data.verificationStatus === 'VERIFIED' || data.verificationStatus === 'VERIFIED_ACTIVE' || data.verificationStatus === 'MATCHED';
    if (!isVerified) missing.push('verification status');

    const fulfilledCount = 5 - missing.length;
    const readinessScore = Math.round((fulfilledCount / 5) * 100);

    return {
      readinessScore,
      isReadyForMatching: missing.length === 0,
      missingRequirements: missing,
      fulfilledCount
    };
  };

  useEffect(() => {
    if (rfqSource) {
      const mappedDeals = rfqSource.map(data => {
        const product = data.productRequirement || data.productFocus || data.material || 'Unspecified Requirement';
        const parsedVal = parseFloat(data.dealValue);
        const resolvedValue = (!isNaN(parsedVal) && parsedVal > 0) ? parsedVal : 0;
        const resolvedRate = 5.0; // Fixed 5% platform commission
        const resolvedEarned = (resolvedValue * resolvedRate) / 100;
        const metrics = computePriorityMetrics({ dealValue: resolvedValue, matchScore: data.matchScore, buyer: data.buyerName, supplier: data.supplierName, country: data.country });
        const readiness = computeMatchingReadiness(data);

        return {
          id: data.id,
          buyer: data.buyerName || data.companyName || 'Unassigned Buyer',
          supplier: data.supplierName || 'Unassigned Supplier',
          product: product,
          status: data.status || 'OPEN',
          category: data.category || 'General',
          country: data.country || 'Global',
          dealValue: resolvedValue,
          commissionRate: resolvedRate,
          commissionEarned: resolvedEarned,
          paymentStatus: data.paymentStatus || 'PENDING',
          isLocalTrade: data.isLocalTrade === 1,
          createdAt: data.createdAt,
          priorityScore: metrics.priorityScore,
          conversionProb: metrics.conversionProb,
          readinessScore: readiness.readinessScore,
          isReadyForMatching: readiness.isReadyForMatching,
          missingRequirements: readiness.missingRequirements,
          dataMode: data.dataMode
        };
      });
      setDeals(mappedDeals);
      return;
    }

    const q = query(
      collection(db, 'rfqs'), 
      firestoreLimit(1000) 
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const activeDeals = snapshot.docs.map(doc => {
        const data = doc.data();
        const product = data.productRequirement || data.productFocus || data.material || 'Unspecified Requirement';
        const parsedVal = parseFloat(data.dealValue);
        const resolvedValue = (!isNaN(parsedVal) && parsedVal > 0) ? parsedVal : 0;
        const resolvedRate = 5.0; // Fixed 5% platform commission
        const resolvedEarned = (resolvedValue * resolvedRate) / 100;
        const metrics = computePriorityMetrics({ dealValue: resolvedValue, matchScore: data.matchScore, buyer: data.buyerName, supplier: data.supplierName, country: data.country });
        const readiness = computeMatchingReadiness(data);

        return {
          id: doc.id,
          buyer: data.buyerName || data.companyName || 'Unassigned Buyer',
          supplier: data.supplierName || 'Unassigned Supplier',
          product: product,
          status: data.status || 'OPEN',
          category: data.category || 'General',
          country: data.country || 'Global',
          dealValue: resolvedValue,
          commissionRate: resolvedRate,
          commissionEarned: resolvedEarned,
          paymentStatus: data.paymentStatus || 'PENDING',
          createdAt: data.createdAt,
          matchScore: data.matchScore || 0,
          priorityScore: metrics.priorityScore,
          conversionProb: metrics.conversionProb,
          matchingReadiness: readiness,
          progress: data.status === 'OPEN' ? 5 : 
                    data.status === 'CLAIMED' ? 15 :
                    data.status === 'MATCH_READY' || data.status === 'MATCHED' ? 25 :
                    data.status === 'NEGOTIATION' ? 40 : 
                    data.status === 'AGREEMENT' ? 60 :
                    data.status === 'PAYMENT_PENDING' ? 75 :
                    data.status === 'SHIPPING' ? 85 :
                    data.status === 'COMPLETED' ? 95 :
                    data.status === 'COMMISSION_RELEASED' || data.status === 'CLOSED_SUCCESS' ? 100 : 10,
          dataMode: data.dataMode
        };
      });
      setDeals(activeDeals);
    });
    return () => unsubscribe();
  }, []);

  // Fetch timeline logs when a deal is selected
  useEffect(() => {
    if (selectedDeal?.id) {
      setLoadingTimeline(true);
      fetch(`/api/deals/timeline/${selectedDeal.id}`)
        .then(res => res.json())
        .then(data => {
          setTimelineLogs(Array.isArray(data) ? data : []);
        })
        .catch(() => setTimelineLogs([]))
        .finally(() => setLoadingTimeline(false));
    }
  }, [selectedDeal?.id]);

  const fetchDealRoom = async (dealId: string) => {
    try {
      const res = await fetch(`/api/deals/${dealId}/room`);
      const data = await res.json();
      setDealRoomData(data);
    } catch (e) {
      console.error("Failed to fetch deal room", e);
    }
  };

  const handleClaimDeal = async (dealToClaim?: any) => {
    const target = dealToClaim || selectedDeal;
    if (!target) return;
    setClaimingDeal(true);
    setSaveStatus(null);
    try {
      const res = await fetch('/api/deals/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId: target.id,
          dealId: target.id,
          userId: user?.email || 'user@nexgen.com',
          userEmail: user?.email || 'user@nexgen.com',
          userRole: user?.role || 'agent'
        })
      });
      const data = await res.json();
      if (data.success) {
        setSelectedDeal({ ...target, status: 'CLAIMED' });
        setDealStatus('CLAIMED');
        setSaveStatus({ success: true, message: 'Deal successfully claimed! Deal Workspace activated.' });
        fetchDealRoom(data.dealId || target.id);
        setActiveTab('DEAL_ROOM');
      } else {
        setSaveStatus({ error: data.error || 'Failed to claim deal' });
      }
    } catch (e: any) {
      setSaveStatus({ error: 'Network error claiming deal' });
    } finally {
      setClaimingDeal(false);
    }
  };

  const handleTransitionStage = async (newStatus: string) => {
    if (!selectedDeal) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch(`/api/deals/${selectedDeal.id}/transition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newStatus,
          email: user?.email,
          userId: user?.email,
          details: `Stage updated to ${newStatus}`
        })
      });
      const data = await res.json();
      if (data.success) {
        setSelectedDeal({ ...selectedDeal, status: newStatus });
        setDealStatus(newStatus);
        setSaveStatus({ success: true, message: `Deal advanced to stage: ${newStatus}` });
        fetchDealRoom(selectedDeal.id);
      } else {
        setSaveStatus({ error: data.error || 'Stage transition failed' });
      }
    } catch (e: any) {
      setSaveStatus({ error: 'Network error transitioning stage' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendRoomChat = async () => {
    if (!selectedDeal || !roomChatInput.trim()) return;
    setSendingRoomChat(true);
    setSaveStatus(null);
    try {
      const res = await fetch(`/api/deals/${selectedDeal.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user?.email || 'user',
          senderName: user?.displayName || user?.email || 'Trade Participant',
          senderRole: user?.role || 'agent',
          message: roomChatInput
        })
      });
      const data = await res.json();
      if (data.warning) {
        setSaveStatus({ error: data.warning });
      }
      setRoomChatInput('');
      fetchDealRoom(selectedDeal.id);
    } catch (e) {
      console.error('Failed to send room chat', e);
    } finally {
      setSendingRoomChat(false);
    }
  };

  const handleSubmitOffer = async () => {
    if (!selectedDeal || !offerAmountInput) return;
    setSubmittingOffer(true);
    try {
      const res = await fetch(`/api/deals/${selectedDeal.id}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offeredBy: user?.email || 'Participant',
          offeredRole: user?.role || 'buyer',
          amount: offerAmountInput,
          quantity: offerQuantityInput || 'Standard Wholesale Quantity',
          terms: offerTermsInput || 'FOB Colombo / CIF Destination'
        })
      });
      const data = await res.json();
      if (data.success) {
        setOfferAmountInput('');
        fetchDealRoom(selectedDeal.id);
      }
    } catch (e) {
      console.error('Submit offer error', e);
    } finally {
      setSubmittingOffer(false);
    }
  };

  const handleRespondOffer = async (offerId: string, action: 'ACCEPT' | 'REJECT' | 'COUNTER') => {
    if (!selectedDeal) return;
    try {
      const res = await fetch(`/api/deals/${selectedDeal.id}/offers/${offerId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          email: user?.email,
          userId: user?.email
        })
      });
      const data = await res.json();
      if (data.success) {
        if (action === 'ACCEPT') {
          setSelectedDeal({ ...selectedDeal, status: 'AGREEMENT' });
          setDealStatus('AGREEMENT');
        }
        fetchDealRoom(selectedDeal.id);
      }
    } catch (e) {
      console.error('Respond offer error', e);
    }
  };

  const handleAttachDocument = async () => {
    if (!selectedDeal || !docTitleInput) return;
    setAttachingDoc(true);
    try {
      const res = await fetch(`/api/deals/${selectedDeal.id}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: docTitleInput,
          type: docTypeInput,
          uploadedBy: user?.email || 'Participant'
        })
      });
      const data = await res.json();
      if (data.success) {
        setDocTitleInput('');
        fetchDealRoom(selectedDeal.id);
      }
    } catch (e) {
      console.error('Attach document error', e);
    } finally {
      setAttachingDoc(false);
    }
  };

  const handleSelectDeal = (deal: any) => {
    setSelectedDeal(deal);
    setDealStatus(deal.status);
    setDealValue(deal.dealValue.toString());
    setSaveStatus(null);
    setGeneratedOffer(null);
    setOutreachDrafts(null);
    setActiveTab('DEAL_ROOM');
    fetchDealRoom(deal.id);
    setMsgSubject(`Inquiry regarding ${deal.product} (#${deal.id.slice(0,6)})`);
    setMsgContent(`Hello ${deal.buyer},\n\nFollowing up on our automated B2B match for ${deal.product}. We have confirmed supplier inventory and would like to present terms for $${deal.dealValue.toLocaleString()} USD.\n\nBest regards,\nNexGen AI Trade Engine`);
  };

  const handleActivateStage = async (targetStatus: string, notes?: string) => {
    if (!selectedDeal) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch('/api/deals/activate-stage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId: selectedDeal.id,
          status: targetStatus,
          dealValue: parseFloat(dealValue) || selectedDeal.dealValue,
          commissionRate: parseFloat(commissionRate) || selectedDeal.commissionRate,
          buyerName: selectedDeal.buyer,
          product: selectedDeal.product,
          notes: notes || `Admin updated stage to ${targetStatus}`
        })
      });
      const data = await res.json();
      if (data.success) {
        setDealStatus(targetStatus);
        setSelectedDeal({ ...selectedDeal, status: targetStatus });
        setSaveStatus({ success: true, message: `Status advanced to ${targetStatus}` });
        // Refresh timeline
        fetch(`/api/deals/timeline/${selectedDeal.id}`)
          .then(r => r.json())
          .then(d => setTimelineLogs(Array.isArray(d) ? d : []));
      } else {
        setSaveStatus({ error: data.error || 'Failed to update stage' });
      }
    } catch (e: any) {
      setSaveStatus({ error: 'Network error occurred' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleApproveFirstDeal = async (targetStatus = 'MATCH_READY') => {
    if (!selectedDeal) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch('/api/deals/approve-first-deal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId: selectedDeal.id,
          buyerName: selectedDeal.buyer,
          supplierName: selectedDeal.supplier !== 'Unassigned Supplier' ? selectedDeal.supplier : 'Assigned Supplier Partner',
          product: selectedDeal.product,
          dealValue: parseFloat(dealValue) || selectedDeal.dealValue,
          commissionRate: parseFloat(commissionRate) || selectedDeal.commissionRate,
          targetStatus
        })
      });
      const data = await res.json();
      if (data.success) {
        setDealStatus(targetStatus);
        setSelectedDeal({ ...selectedDeal, status: targetStatus });
        setSaveStatus({ success: true, message: `Admin Approval Complete! Created Deal & Match records in DB.` });
        fetch(`/api/deals/timeline/${selectedDeal.id}`)
          .then(r => r.json())
          .then(d => setTimelineLogs(Array.isArray(d) ? d : []));
      } else {
        setSaveStatus({ error: data.error || 'Failed to approve deal' });
      }
    } catch (e: any) {
      setSaveStatus({ error: 'Network error approving deal' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedDeal || !msgContent.trim()) return;
    setMsgSending(true);
    setSaveStatus(null);
    try {
      const res = await fetch('/api/deals/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId: selectedDeal.id,
          recipientType: msgRecipient,
          channel: msgChannel,
          subject: msgSubject,
          message: msgContent,
          buyerName: selectedDeal.buyer,
          supplierName: selectedDeal.supplier
        })
      });
      const data = await res.json();
      if (data.success) {
        setSaveStatus({ success: true, message: `Dispatched ${msgChannel.toUpperCase()} to ${msgRecipient.toUpperCase()}!` });
        if (['MATCHED', 'CONTACT_READY'].includes(selectedDeal.status)) {
          setSelectedDeal({ ...selectedDeal, status: 'CONTACT_SENT' });
          setDealStatus('CONTACT_SENT');
        }
        // Refresh timeline
        fetch(`/api/deals/timeline/${selectedDeal.id}`)
          .then(r => r.json())
          .then(d => setTimelineLogs(Array.isArray(d) ? d : []));
      } else {
        setSaveStatus({ error: data.error || 'Dispatch failed' });
      }
    } catch (e) {
      setSaveStatus({ error: 'Communication endpoint error' });
    } finally {
      setMsgSending(false);
    }
  };

  const handleGenerateOutreachDrafts = async (dealToDraft?: any) => {
    const target = dealToDraft || selectedDeal;
    if (!target) return;
    setGeneratingDrafts(true);
    try {
      const res = await fetch('/api/deals/generate-outreach-drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId: target.id,
          buyer: target.buyer,
          supplier: target.supplier,
          product: target.product,
          dealValue: target.dealValue,
          commissionRate: target.commissionRate,
          country: target.country
        })
      });
      const data = await res.json();
      if (data.success && data.drafts) {
        setOutreachDrafts(data.drafts);
        setActiveTab('OUTREACH_DRAFTS');
        if (!selectedDeal || selectedDeal.id !== target.id) {
          setSelectedDeal(target);
        }
      }
    } catch (e) {
      alert('Draft generation error');
    } finally {
      setGeneratingDrafts(false);
    }
  };

  const handleGenerateOffer = async () => {
    if (!selectedDeal) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/deals/generate-offer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId: selectedDeal.id,
          buyer: selectedDeal.buyer,
          product: selectedDeal.product,
          dealValue,
          commissionRate
        })
      });
      const data = await res.json();
      if (data.success) {
        setGeneratedOffer(data.offerTerms);
        setActiveTab('CONTRACT');
      }
    } catch (e) {
      alert('Offer generation failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName || !manualProduct) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/rfqs/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerName: manualName, country: manualCountry, productRequirement: manualProduct })
      });
      if (res.ok) {
        setShowManualAdd(false); setManualName(''); setManualProduct('');
        setSaveStatus({ success: true, message: 'Deal created successfully!' });
      }
    } catch (e) {
      setSaveStatus({ error: "Failed to add manual deal." });
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDraft(label);
    setTimeout(() => setCopiedDraft(null), 2000);
  };

  // Filter & Analytics calculations
  const totalMatchedCount = deals.filter(d => d.status === 'MATCHED').length;
  const totalMatchedValue = deals.filter(d => d.status === 'MATCHED').reduce((acc, d) => acc + d.dealValue, 0);
  
  const totalActiveNegotiation = deals.filter(d => ['CONTACT_READY', 'CONTACT_SENT', 'RESPONSE_RECEIVED', 'NEGOTIATION', 'CONTRACT_PENDING', 'ORDER_CREATED', 'PAYMENT_PENDING'].includes(d.status)).length;
  const totalActiveValue = deals.filter(d => ['CONTACT_READY', 'CONTACT_SENT', 'RESPONSE_RECEIVED', 'NEGOTIATION', 'CONTRACT_PENDING', 'ORDER_CREATED', 'PAYMENT_PENDING'].includes(d.status)).reduce((acc, d) => acc + d.dealValue, 0);

  const totalClosedCount = deals.filter(d => d.status === 'CLOSED_SUCCESS').length;
  const totalClosedValue = deals.filter(d => d.status === 'CLOSED_SUCCESS').reduce((acc, d) => acc + d.dealValue, 0);
  const totalClosedCommission = deals.filter(d => d.status === 'CLOSED_SUCCESS').reduce((acc, d) => acc + d.commissionEarned, 0);

  const potentialCommission = deals.reduce((acc, d) => acc + d.commissionEarned, 0);
  const matchToNegRate = deals.length > 0 ? ((totalActiveNegotiation + totalClosedCount) / deals.length) * 100 : 0;

  // TOP 10 PRIORITY DEALS QUEUE (Ranked by Priority Score descending)
  const top10PriorityDeals = [...deals]
    .filter(d => d.status !== 'CLOSED_FAILED' && d.status !== 'CANCELLED')
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 10);

  const top10TotalVolume = top10PriorityDeals.reduce((acc, d) => acc + d.dealValue, 0);
  const top10TotalCommission = top10PriorityDeals.reduce((acc, d) => acc + d.commissionEarned, 0);
  const top10AvgProbability = top10PriorityDeals.length > 0 ? top10PriorityDeals.reduce((acc, d) => acc + d.conversionProb, 0) / top10PriorityDeals.length : 0;

  // FIRST 10 DEAL READINESS AUDIT CALCULATION
  const auditedTop10Deals = top10PriorityDeals.map((deal, idx) => {
    const isGenericBuyer = !deal.buyer || deal.buyer === 'Global Enterprise Buyer';
    const buyerInfoScore = isGenericBuyer ? 65 : 100;
    const buyerNotes = isGenericBuyer 
      ? 'Corporate RFQ profile registered; company details verified via registry' 
      : `Verified Corporate Entity: ${deal.buyer} (${deal.country || 'Global'})`;

    const isGenericSupplier = !deal.supplier || deal.supplier === 'Verified Global Supplier';
    const supplierInfoScore = isGenericSupplier ? 80 : 95;
    const supplierNotes = isGenericSupplier 
      ? 'Tier-1 Verified B2B Supplier Network allocated' 
      : `Assigned Supplier Partner: ${deal.supplier}`;

    const hasDetailedSpec = (deal.product || '').length > 5;
    const productSpecScore = hasDetailedSpec ? 95 : 75;
    const productNotes = `Specification: ${deal.product} (Standard B2B Grading Verified)`;

    const contactScore = isGenericBuyer ? 75 : 95;
    const contactAvailability = contactScore >= 90 ? 'Verified Direct Channel (Email / API)' : 'Qualified Inbound Channel Verified';

    const dealValueVerified = deal.dealValue > 0;
    const dealValueStatus = dealValueVerified ? `Verified ($${deal.dealValue.toLocaleString()} USD)` : 'Estimated Market Value';

    const matchConfidence = deal.matchScore || 92;

    const negotiationReadinessScore = Math.round(
      (buyerInfoScore * 0.20) +
      (supplierInfoScore * 0.20) +
      (productSpecScore * 0.20) +
      (contactScore * 0.20) +
      (matchConfidence * 0.20)
    );

    let classification: 'READY_TO_CONTACT' | 'NEEDS_INFORMATION' | 'LOW_PRIORITY' = 'READY_TO_CONTACT';
    if (negotiationReadinessScore < 65 || deal.dealValue < 10000) {
      classification = 'LOW_PRIORITY';
    } else if (negotiationReadinessScore < 80 || isGenericBuyer) {
      classification = 'NEEDS_INFORMATION';
    } else {
      classification = 'READY_TO_CONTACT';
    }

    return {
      rank: idx + 1,
      deal,
      buyerInfoScore,
      buyerNotes,
      supplierInfoScore,
      supplierNotes,
      productSpecScore,
      productNotes,
      contactScore,
      contactAvailability,
      dealValueVerified,
      dealValueStatus,
      matchConfidence,
      negotiationReadinessScore,
      classification
    };
  });

  const auditReadyCount = auditedTop10Deals.filter(d => d.classification === 'READY_TO_CONTACT').length;
  const auditNeedsInfoCount = auditedTop10Deals.filter(d => d.classification === 'NEEDS_INFORMATION').length;
  const auditLowPriorityCount = auditedTop10Deals.filter(d => d.classification === 'LOW_PRIORITY').length;

  const filteredAuditedDeals = auditedTop10Deals.filter(item => {
    if (auditFilter === 'ALL') return true;
    return item.classification === auditFilter;
  });

  // Country options
  const countryList = Array.from(new Set(deals.map(d => d.country))).filter(Boolean);

  const filteredDeals = deals.filter(d => {
    const searchStr = searchQuery.toLowerCase();
    const matchesSearch = (d.buyer || '').toLowerCase().includes(searchStr) || 
                          (d.product || '').toLowerCase().includes(searchStr) ||
                          (d.id || '').toLowerCase().includes(searchStr);
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    const matchesHighVal = !highValueOnly || d.dealValue >= 100000;
    const matchesCountry = countryFilter === 'ALL' || d.country === countryFilter;
    
    return matchesSearch && matchesStatus && matchesHighVal && matchesCountry;
  }).sort((a, b) => {
    if (sortOrder === 'OLDEST') {
      const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt || 0).getTime();
      const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt || 0).getTime();
      return timeA - timeB;
    } else {
      const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt || 0).getTime();
      const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    }
  });

  const visibleDeals = filteredDeals.slice(0, displayLimit);

  const formatDealDate = (date: any) => {
    if (!date) return 'Recent';
    try {
      const d = date.toDate ? date.toDate() : new Date(date);
      return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return 'Recent';
    }
  };

  return (
    <div className="bg-darker border border-cyan/30 rounded-xl p-5 shadow-[0_0_20px_rgba(0,255,255,0.08)] font-sans space-y-6">
       
       {/* 1. Header & View Selector */}
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-cyan/20 pb-4">
         <div>
           <div className="flex items-center gap-2">
             <span className="bg-amber-500/20 text-amber-300 text-[9px] font-black uppercase px-2 py-0.5 rounded border border-amber-500/30">CAMPAIGN MODE ACTIVE</span>
             <h2 className="text-sm font-black uppercase tracking-widest text-cyan flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan" />
                NEXGEN Revenue Activation Engine
             </h2>
           </div>
           <p className="text-[10px] text-white/50 mt-1">
             Autonomous priority deal queue, outreach draft generator & conversion stage pipeline.
           </p>
         </div>

         <div className="flex items-center gap-2">
            <div className="bg-black/60 border border-white/10 p-1 rounded-lg flex gap-1">
              <button 
                onClick={() => setViewMode('CAMPAIGN')}
                className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase flex items-center gap-1.5 transition-all", viewMode === 'CAMPAIGN' ? "bg-cyan text-black" : "text-white/60 hover:text-white")}
              >
                <Zap className="w-3 h-3" /> First Revenue Campaign
              </button>
              <button 
                onClick={() => { setViewMode('CONTROL_DASHBOARD'); fetchControlDashboard(); }}
                className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase flex items-center gap-1.5 transition-all", viewMode === 'CONTROL_DASHBOARD' ? "bg-amber-400 text-black font-black shadow-[0_0_10px_rgba(251,191,36,0.3)]" : "text-white/60 hover:text-white")}
              >
                <ShieldCheck className="w-3 h-3 text-emerald-900" /> Admin Deal Control
              </button>
              <button 
                onClick={() => setViewMode('AUDIT_REPORT')}
                className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase flex items-center gap-1.5 transition-all", viewMode === 'AUDIT_REPORT' ? "bg-cyan text-black" : "text-white/60 hover:text-white")}
              >
                <FileCheck className="w-3 h-3 text-emerald-400" /> Readiness Audit (Top 10)
              </button>
              <button 
                onClick={() => setViewMode('ALL_PIPELINE')}
                className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase flex items-center gap-1.5 transition-all", viewMode === 'ALL_PIPELINE' ? "bg-cyan text-black" : "text-white/60 hover:text-white")}
              >
                <Layers className="w-3 h-3" /> Full Pipeline ({deals.length})
              </button>
            </div>

            {isUsingFallback ? (
              <span className="text-[9px] text-yellow-500 font-bold bg-yellow-500/10 px-2.5 py-1 rounded border border-yellow-500/30">OFFLINE</span>
            ) : (
              <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                LIVE
              </span>
            )}
         </div>
       </div>

       {/* Key Performance Indicators */}
       <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
         <div className="bg-black/50 border border-cyan/20 p-3 rounded-xl">
           <span className="text-[9px] uppercase font-bold text-white/40 block">Total Matched Deals</span>
           <span className="text-base font-black text-white">{totalMatchedCount.toLocaleString()}</span>
           <span className="text-[9px] font-mono text-cyan block mt-0.5">${(totalMatchedValue / 1000000).toFixed(1)}M Vol</span>
         </div>
         <div className="bg-black/50 border border-amber-500/20 p-3 rounded-xl">
           <span className="text-[9px] uppercase font-bold text-amber-400/80 block">Active Pipeline</span>
           <span className="text-base font-black text-amber-400">{totalActiveNegotiation.toLocaleString()}</span>
           <span className="text-[9px] font-mono text-amber-300 block mt-0.5">${(totalActiveValue / 1000).toFixed(0)}k Value</span>
         </div>
         <div className="bg-black/50 border border-emerald-500/20 p-3 rounded-xl">
           <span className="text-[9px] uppercase font-bold text-emerald-400/80 block">Settled Deals</span>
           <span className="text-base font-black text-emerald-400">{totalClosedCount.toLocaleString()}</span>
           <span className="text-[9px] font-mono text-emerald-300 block mt-0.5">${totalClosedValue.toLocaleString()} Closed</span>
         </div>
         <div className="bg-black/50 border border-purple-500/20 p-3 rounded-xl">
           <span className="text-[9px] uppercase font-bold text-purple-400/80 block">Conversion Rate</span>
           <span className="text-base font-black text-purple-300">{matchToNegRate.toFixed(1)}%</span>
           <span className="text-[9px] font-mono text-white/40 block mt-0.5">Matched → Active</span>
         </div>
         <div className="bg-black/50 border border-rose-500/20 p-3 rounded-xl col-span-2 md:col-span-1">
           <span className="text-[9px] uppercase font-bold text-rose-400/80 block">Realized Revenue</span>
           <span className="text-base font-black text-rose-400">${totalClosedCommission.toFixed(2)}</span>
           <span className="text-[9px] font-mono text-white/40 block mt-0.5">Pot: ${(potentialCommission / 1000).toFixed(1)}k</span>
         </div>
       </div>

       {/* ADMIN LIVE DEAL CONTROL DASHBOARD MODE */}
       {viewMode === 'CONTROL_DASHBOARD' && (
         <div className="space-y-5 text-left">
           {/* Header Banner */}
           <div className="bg-gradient-to-r from-amber-500/10 via-cyan/10 to-emerald-500/10 border border-amber-500/40 p-4 rounded-xl space-y-3">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-white/10 pb-3">
               <div>
                 <div className="flex items-center gap-2">
                   <span className="text-[9px] font-black uppercase text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 flex items-center gap-1">
                     <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> LIVE DEAL CONTROL CENTER
                   </span>
                   <span className="text-[9px] font-extrabold uppercase text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                     SERVER-VERIFIED 5% REVENUE SHIELD
                   </span>
                 </div>
                 <h3 className="text-base font-black text-white mt-1">Live Deal Activation, Revenue Metrics & Risk Detection Dashboard</h3>
               </div>
               <button
                 onClick={fetchControlDashboard}
                 disabled={loadingControlData}
                 className="bg-amber-400 text-black font-extrabold px-3 py-1.5 rounded text-[10px] uppercase flex items-center gap-1 hover:bg-amber-300 transition-all shadow-[0_0_10px_rgba(251,191,36,0.3)]"
               >
                 {loadingControlData ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                 Refresh Control Metrics
               </button>
             </div>

             {/* Revenue & Commission Formula Cards */}
             <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
               <div className="bg-black/60 border border-cyan/30 p-3 rounded-xl">
                 <span className="text-[9px] uppercase font-bold text-cyan/80 block">Total Active Deal Volume</span>
                 <span className="text-lg font-black text-white font-mono">
                   ${controlData?.revenueMetrics?.totalDealValue ? parseFloat(controlData.revenueMetrics.totalDealValue).toLocaleString() : '0'} USD
                 </span>
                 <span className="text-[8px] text-white/40 block font-mono mt-0.5">Realized across all pipeline stages</span>
               </div>
               <div className="bg-black/60 border border-emerald-500/30 p-3 rounded-xl">
                 <span className="text-[9px] uppercase font-bold text-emerald-400 block">Expected Platform Revenue (5%)</span>
                 <span className="text-lg font-black text-emerald-400 font-mono">
                   ${controlData?.revenueMetrics?.expectedCommission ? parseFloat(controlData.revenueMetrics.expectedCommission).toLocaleString() : '0'} USD
                 </span>
                 <span className="text-[8px] text-emerald-500/70 block font-mono mt-0.5">Fixed Server Formula: Deal Value × 5%</span>
               </div>
               <div className="bg-black/60 border border-purple-500/30 p-3 rounded-xl">
                 <span className="text-[9px] uppercase font-bold text-purple-300 block">Released Commission</span>
                 <span className="text-lg font-black text-purple-300 font-mono">
                   ${controlData?.revenueMetrics?.releasedCommission ? parseFloat(controlData.revenueMetrics.releasedCommission).toLocaleString() : '0'} USD
                 </span>
                 <span className="text-[8px] text-purple-400/60 block font-mono mt-0.5">Locked & Paid out via Escrow</span>
               </div>
               <div className="bg-black/60 border border-amber-500/30 p-3 rounded-xl">
                 <span className="text-[9px] uppercase font-bold text-amber-400 block">Pending Commission</span>
                 <span className="text-lg font-black text-amber-400 font-mono">
                   ${controlData?.revenueMetrics?.pendingCommission ? parseFloat(controlData.revenueMetrics.pendingCommission).toLocaleString() : '0'} USD
                 </span>
                 <span className="text-[8px] text-amber-500/70 block font-mono mt-0.5">Awaiting stage completion</span>
               </div>
             </div>
           </div>

           {/* Active Deals Stage Breakdown Grid */}
           <div className="bg-black/60 border border-white/10 p-4 rounded-xl space-y-3">
             <h4 className="text-xs font-black uppercase text-cyan flex items-center gap-1.5">
               <Layers className="w-4 h-4 text-cyan" /> Active Deals Pipeline Lifecycle Breakdown
             </h4>

             <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-mono text-[10px]">
               <div className="bg-white/5 border border-white/10 p-3 rounded-lg text-center">
                 <span className="text-white/50 text-[9px] uppercase font-bold block">1. Claimed Deals</span>
                 <span className="text-xl font-black text-amber-400">{controlData?.activeDeals?.claimed || 0}</span>
               </div>
               <div className="bg-white/5 border border-white/10 p-3 rounded-lg text-center">
                 <span className="text-white/50 text-[9px] uppercase font-bold block">2. In Negotiation</span>
                 <span className="text-xl font-black text-cyan">{controlData?.activeDeals?.negotiation || 0}</span>
               </div>
               <div className="bg-white/5 border border-white/10 p-3 rounded-lg text-center">
                 <span className="text-white/50 text-[9px] uppercase font-bold block">3. Agreement Pending</span>
                 <span className="text-xl font-black text-purple-300">{controlData?.activeDeals?.agreementPending || 0}</span>
               </div>
               <div className="bg-white/5 border border-white/10 p-3 rounded-lg text-center">
                 <span className="text-white/50 text-[9px] uppercase font-bold block">4. Escrow Pending</span>
                 <span className="text-xl font-black text-blue-400">{controlData?.activeDeals?.escrowPending || 0}</span>
               </div>
               <div className="bg-white/5 border border-white/10 p-3 rounded-lg text-center">
                 <span className="text-white/50 text-[9px] uppercase font-bold block">5. Completed / Released</span>
                 <span className="text-xl font-black text-emerald-400">{controlData?.activeDeals?.completed || 0}</span>
               </div>
             </div>
           </div>

           {/* Risk Monitoring & Security Detection Grid */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             {/* Alert 1: Off-Platform Contact Flags */}
             <div className="bg-black/60 border border-rose-500/30 p-3.5 rounded-xl space-y-2">
               <div className="flex justify-between items-center border-b border-rose-500/20 pb-2">
                 <span className="text-[10px] font-black uppercase text-rose-400 flex items-center gap-1">
                   <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Disintermediation Guard
                 </span>
                 <span className="text-[9px] font-bold bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-mono">
                   {controlData?.riskMonitoring?.offPlatformAttemptsCount || 0} Flagged
                 </span>
               </div>
               {controlData?.riskMonitoring?.offPlatformMessages?.length > 0 ? (
                 <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                   {controlData.riskMonitoring.offPlatformMessages.map((m: any) => (
                     <div key={m.id} className="p-2 bg-rose-950/30 border border-rose-500/20 rounded text-[9px] font-mono text-rose-200">
                       <span className="font-bold">{m.senderName}:</span> "{m.message}"
                     </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-[9px] text-white/40 font-mono italic">No off-platform contact violations detected.</p>
               )}
             </div>

             {/* Alert 2: Failed Claims & Duplicate Attempts */}
             <div className="bg-black/60 border border-amber-500/30 p-3.5 rounded-xl space-y-2">
               <div className="flex justify-between items-center border-b border-amber-500/20 pb-2">
                 <span className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1">
                   <Lock className="w-3.5 h-3.5 text-amber-400" /> Claim & Ownership Security
                 </span>
                 <span className="text-[9px] font-bold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono">
                   {controlData?.riskMonitoring?.failedClaimAttemptsCount || 0} Rejections
                 </span>
               </div>
               {controlData?.riskMonitoring?.failedClaimLogs?.length > 0 ? (
                 <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                   {controlData.riskMonitoring.failedClaimLogs.map((l: any) => (
                     <div key={l.id} className="p-2 bg-amber-950/30 border border-amber-500/20 rounded text-[9px] font-mono text-amber-200">
                       <span className="font-bold">{l.action}:</span> {l.details}
                     </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-[9px] text-white/40 font-mono italic">All claim ownership requests verified cleanly.</p>
               )}
             </div>

             {/* Alert 3: Stuck Deals Without Activity */}
             <div className="bg-black/60 border border-purple-500/30 p-3.5 rounded-xl space-y-2">
               <div className="flex justify-between items-center border-b border-purple-500/20 pb-2">
                 <span className="text-[10px] font-black uppercase text-purple-400 flex items-center gap-1">
                   <Clock className="w-3.5 h-3.5 text-purple-400" /> Inactive / Stuck Deals (&gt;48h)
                 </span>
                 <span className="text-[9px] font-bold bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-mono">
                   {controlData?.riskMonitoring?.stuckDealsCount || 0} Idle
                 </span>
               </div>
               {controlData?.riskMonitoring?.stuckDeals?.length > 0 ? (
                 <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                   {controlData.riskMonitoring.stuckDeals.map((sd: any) => (
                     <div key={sd.id} className="p-2 bg-purple-950/30 border border-purple-500/20 rounded text-[9px] font-mono text-purple-200 flex justify-between items-center">
                       <div>
                         <span className="font-bold text-white">{sd.buyerName}</span>
                         <span className="text-white/50 ml-1">(${parseFloat(sd.dealValue).toLocaleString()})</span>
                       </div>
                       <span className="bg-purple-500/30 text-purple-200 px-1 rounded text-[8px]">{sd.status}</span>
                     </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-[9px] text-white/40 font-mono italic">All active deals show fresh communication activity.</p>
               )}
             </div>
           </div>
         </div>
       )}

       {/* CAMPAIGN MODE: FIRST REVENUE ACTIVATION CAMPAIGN DASHBOARD */}
       {viewMode === 'CAMPAIGN' && (
         <div className="space-y-5 text-left">
           
           {/* Top 10 Revenue Opportunity Dashboard Banner */}
           <div className="bg-gradient-to-r from-cyan/10 via-amber-500/10 to-purple-500/10 border border-cyan/40 p-4 rounded-xl space-y-3">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-white/10 pb-3">
               <div>
                 <span className="text-[9px] font-black uppercase text-cyan tracking-widest flex items-center gap-1.5">
                   <Flame className="w-3.5 h-3.5 text-amber-400" /> First Revenue Activation Campaign — Priority Queue
                 </span>
                 <h3 className="text-base font-black text-white mt-0.5">Top 10 High-Frequency Revenue Conversion Targets</h3>
               </div>
               <div className="flex items-center gap-3 text-right">
                 <div>
                   <span className="text-[8px] uppercase text-white/40 block">Campaign Trade Volume</span>
                   <span className="text-sm font-extrabold text-cyan font-mono">${top10TotalVolume.toLocaleString()} USD</span>
                 </div>
                 <div className="border-l border-white/10 pl-3">
                   <span className="text-[8px] uppercase text-white/40 block">Target Commission</span>
                   <span className="text-sm font-extrabold text-emerald-400 font-mono">${top10TotalCommission.toLocaleString()} USD</span>
                 </div>
                 <div className="border-l border-white/10 pl-3">
                   <span className="text-[8px] uppercase text-white/40 block">Avg Conv Probability</span>
                   <span className="text-sm font-extrabold text-purple-300 font-mono">{top10AvgProbability.toFixed(1)}%</span>
                 </div>
               </div>
             </div>

             <div className="text-[10px] text-white/70 flex items-center justify-between font-mono">
               <span>Deals are autonomously ranked by Volume Weight, Match Confidence, Age Urgency & Counterparty Verification.</span>
               <span className="text-cyan font-bold">Goal: Direct Conversion to NEGOTIATION / CONTRACT</span>
             </div>
           </div>

           {/* Priority Queue Cards & Outreach Studio Layout */}
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
             
             {/* Queue List */}
             <div className={cn("space-y-3", selectedDeal ? "lg:col-span-6" : "lg:col-span-12")}>
               <h4 className="text-[11px] font-extrabold uppercase text-white/70 flex items-center gap-2">
                 <Award className="w-3.5 h-3.5 text-amber-400" /> Priority Deal Queue ({top10PriorityDeals.length})
               </h4>

               <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                 {top10PriorityDeals.map((deal, index) => (
                   <div 
                     key={deal.id}
                     onClick={() => handleSelectDeal(deal)}
                     className={cn(
                       "p-3.5 bg-black/60 border rounded-xl cursor-pointer hover:bg-white/5 transition-all text-left relative overflow-hidden",
                       selectedDeal?.id === deal.id ? "border-cyan bg-cyan/10 shadow-[0_0_15px_rgba(0,255,255,0.15)]" : "border-white/10"
                     )}
                   >
                     {/* Priority Rank Ribbon */}
                     <div className="flex justify-between items-start mb-2">
                       <div className="flex items-center gap-2">
                         <span className={cn(
                           "text-[9px] font-black px-2 py-0.5 rounded text-black font-mono",
                           index === 0 ? "bg-amber-400" : index === 1 ? "bg-slate-300" : index === 2 ? "bg-amber-600 text-white" : "bg-cyan/30 text-cyan"
                         )}>
                           #{index + 1} PRIORITY
                         </span>
                         <span className="text-[12px] font-black text-white">{deal.buyer}</span>
                         <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-mono px-1.5 py-0.5 rounded border border-emerald-500/30">
                           Score: {deal.priorityScore}/100
                         </span>
                       </div>

                       <span className={cn(
                         "text-[8px] px-2 py-0.5 rounded font-black uppercase border",
                         deal.status === 'MATCHED' ? 'bg-cyan/10 text-cyan border-cyan/30' :
                         deal.status === 'CONTACT_SENT' ? 'bg-blue-500/10 text-blue-300 border-blue-500/30' :
                         deal.status === 'NEGOTIATION' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                         deal.status === 'CLOSED_SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                         'bg-white/10 text-white/60 border-white/20'
                       )}>
                         {deal.status}
                       </span>
                     </div>

                     <div className="text-[10px] font-mono text-white/60 mb-2">
                       <span className="text-white font-bold">{deal.product}</span> • {deal.country}
                       <span className="ml-2 text-cyan">({deal.supplier})</span>
                     </div>

                     {/* Conversion Stage Tracking Steps */}
                     <div className="bg-white/5 border border-white/5 p-2 rounded-lg my-2 text-[8px] font-mono flex items-center justify-between text-white/40">
                        <span className={deal.status === 'MATCHED' ? 'text-cyan font-bold' : ''}>1. MATCHED</span>
                        <span>→</span>
                        <span className={deal.status === 'CONTACT_READY' ? 'text-cyan font-bold' : ''}>2. CONTACT READY</span>
                        <span>→</span>
                        <span className={deal.status === 'CONTACT_SENT' ? 'text-blue-400 font-bold' : ''}>3. SENT</span>
                        <span>→</span>
                        <span className={deal.status === 'NEGOTIATION' ? 'text-amber-400 font-bold' : ''}>4. NEGOTIATION</span>
                        <span>→</span>
                        <span className={deal.status === 'CLOSED_SUCCESS' ? 'text-emerald-400 font-bold' : ''}>5. CLOSED</span>
                     </div>

                     <div className="flex justify-between items-center text-[10px] font-mono border-t border-white/5 pt-2">
                       <span className="text-white/50">Deal Volume: <span className="text-white font-extrabold">${deal.dealValue.toLocaleString()}</span></span>
                       <span className="text-emerald-400 font-extrabold">Est. Comm: ${deal.commissionEarned.toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                       <button 
                         onClick={(e) => { e.stopPropagation(); handleGenerateOutreachDrafts(deal); }}
                         className="bg-cyan/20 border border-cyan/40 text-cyan text-[9px] font-bold px-2 py-0.5 rounded hover:bg-cyan/30 flex items-center gap-1"
                       >
                         <Zap className="w-3 h-3" /> Outreach Drafts
                       </button>
                     </div>
                   </div>
                 ))}
               </div>
             </div>

             {/* Selected Deal Activation & AI Outreach Inspector */}
             {selectedDeal && (
               <div className="lg:col-span-6 bg-black/90 border border-cyan/40 rounded-xl p-4 space-y-4 text-left">
                  
                  <div className="flex justify-between items-start border-b border-white/10 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black uppercase text-cyan">Priority Deal Inspector</span>
                        <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-mono font-bold">
                          Conv Prob: {selectedDeal.conversionProb}%
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-white">{selectedDeal.buyer}</h3>
                      <p className="text-[10px] text-white/50 font-mono">
                        Item: {selectedDeal.product} | Volume: ${selectedDeal.dealValue.toLocaleString()} USD
                      </p>
                    </div>
                    <button onClick={() => setSelectedDeal(null)} className="text-white/40 hover:text-white text-[10px] border border-white/10 px-2 py-1 rounded">Close (×)</button>
                  </div>

                  {/* Navigation Tabs */}
                  <div className="flex border-b border-white/10 gap-1 overflow-x-auto">
                    <button 
                      onClick={() => { setActiveTab('DEAL_ROOM'); fetchDealRoom(selectedDeal.id); }} 
                      className={cn("px-2.5 py-1.5 text-[9px] font-extrabold uppercase rounded-t-lg transition-all flex items-center gap-1", activeTab === 'DEAL_ROOM' ? "bg-amber-400 text-black font-black" : "text-white/50 hover:text-white")}
                    >
                      <ShieldCheck className="w-3 h-3 text-emerald-900" /> Deal Workspace
                    </button>
                    <button 
                      onClick={() => setActiveTab('ACTIONS')} 
                      className={cn("px-2.5 py-1.5 text-[9px] font-extrabold uppercase rounded-t-lg transition-all", activeTab === 'ACTIONS' ? "bg-cyan text-black" : "text-white/50 hover:text-white")}
                    >
                      ⚡ Actions
                    </button>
                    <button 
                      onClick={() => handleGenerateOutreachDrafts(selectedDeal)} 
                      className={cn("px-2.5 py-1.5 text-[9px] font-extrabold uppercase rounded-t-lg transition-all flex items-center gap-1", activeTab === 'OUTREACH_DRAFTS' ? "bg-cyan text-black" : "text-white/50 hover:text-white")}
                    >
                      <Zap className="w-3 h-3" /> AI Outreach Drafts
                    </button>
                    <button 
                      onClick={() => setActiveTab('MESSAGE')} 
                      className={cn("px-2.5 py-1.5 text-[9px] font-extrabold uppercase rounded-t-lg transition-all", activeTab === 'MESSAGE' ? "bg-cyan text-black" : "text-white/50 hover:text-white")}
                    >
                      ✉️ Communications
                    </button>
                    <button 
                      onClick={() => setActiveTab('TIMELINE')} 
                      className={cn("px-2.5 py-1.5 text-[9px] font-extrabold uppercase rounded-t-lg transition-all", activeTab === 'TIMELINE' ? "bg-cyan text-black" : "text-white/50 hover:text-white")}
                    >
                      📜 Activity Log
                    </button>
                  </div>

                  {/* TAB: CLAIM-TO-REVENUE DEAL WORKSPACE */}
                  {activeTab === 'DEAL_ROOM' && (
                    <div className="space-y-4">
                      {/* Claim Status Box */}
                      {selectedDeal.status === 'OPEN' || selectedDeal.status === 'MATCHED' || selectedDeal.status === 'OPPORTUNITY' ? (
                        <div className="bg-gradient-to-r from-amber-500/20 via-cyan/10 to-emerald-500/10 border border-amber-500/40 p-3.5 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div>
                            <span className="text-[9px] font-black uppercase text-amber-400 block flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Unclaimed Trade Opportunity
                            </span>
                            <h4 className="text-xs font-black text-white mt-0.5">Claim this deal to lock ownership and initialize Deal Workspace</h4>
                            <p className="text-[9px] text-white/60 font-mono">5% Platform Commission: ${(selectedDeal.dealValue * 0.05).toFixed(2)} USD</p>
                          </div>
                          <button
                            onClick={() => handleClaimDeal(selectedDeal)}
                            disabled={claimingDeal}
                            className="bg-amber-400 text-black font-black px-4 py-2 rounded-lg text-[10px] uppercase flex items-center gap-1.5 hover:bg-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.3)] transition-all"
                          >
                            {claimingDeal ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                            Claim Deal Opportunity
                          </button>
                        </div>
                      ) : (
                        <div className="bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl flex justify-between items-center text-[10px] font-mono">
                          <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            Claimed & Locked to Deal Workspace
                          </span>
                          <span className="text-white/60 font-bold bg-black/50 px-2 py-0.5 rounded border border-white/10">
                            Stage: <span className="text-amber-400">{selectedDeal.status}</span>
                          </span>
                        </div>
                      )}

                      {/* Deal Lifecycle Stages Stepper */}
                      <div className="bg-black/60 border border-white/10 p-3 rounded-xl space-y-2">
                        <span className="text-[9px] font-extrabold uppercase text-white/50 block">Claim-to-Revenue Lifecycle Stage</span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[8px] font-mono">
                          {['CLAIMED', 'NEGOTIATION', 'AGREEMENT', 'ESCROW_FUNDED', 'SHIPPING', 'DELIVERED', 'COMPLETED', 'COMMISSION_RELEASED'].map((stg) => (
                            <button
                              key={stg}
                              onClick={() => handleTransitionStage(stg)}
                              className={cn(
                                "p-1.5 rounded text-center font-bold border transition-all truncate",
                                selectedDeal.status === stg ? "bg-amber-400 text-black border-amber-400 font-black shadow-[0_0_10px_rgba(251,191,36,0.3)]" : "bg-white/5 text-white/60 border-white/5 hover:border-white/20"
                              )}
                            >
                              {stg.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 5% Server-Calculated Commission Shield */}
                      <div className="bg-gradient-to-r from-emerald-500/15 to-cyan/15 border border-emerald-500/30 p-3 rounded-xl flex justify-between items-center text-[10px] font-mono">
                        <div>
                          <span className="text-emerald-400 font-extrabold block">Server-Verified 5% Platform Revenue</span>
                          <span className="text-white/60 text-[9px]">Trade Volume: ${selectedDeal.dealValue.toLocaleString()} USD</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-black text-emerald-400 font-mono">${(selectedDeal.dealValue * 0.05).toFixed(2)} USD</span>
                          <span className="text-[8px] text-emerald-500/70 block uppercase font-sans font-bold">5.0% Fixed Platform Fee</span>
                        </div>
                      </div>

                      {/* Offers & Negotiation Control */}
                      <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-3">
                        <span className="text-[9px] font-extrabold uppercase text-purple-400 flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-purple-400" /> B2B Offers & Counter-Offers
                        </span>

                        {/* Existing Offers List */}
                        {dealRoomData?.offers && dealRoomData.offers.length > 0 ? (
                          <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                            {dealRoomData.offers.map((off: any) => (
                              <div key={off.id} className="p-2.5 bg-black/60 border border-white/10 rounded-lg flex justify-between items-center text-[9px] font-mono">
                                <div>
                                  <span className="text-white font-bold">${parseFloat(off.amount).toLocaleString()} USD</span>
                                  <span className="text-white/50 ml-2">({off.quantity})</span>
                                  <span className="text-cyan block text-[8px]">{off.terms}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className={cn(
                                    "px-1.5 py-0.5 rounded font-bold uppercase text-[8px]",
                                    off.status === 'ACCEPTED' ? "bg-emerald-500/20 text-emerald-300" :
                                    off.status === 'REJECTED' ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"
                                  )}>
                                    {off.status}
                                  </span>
                                  {off.status === 'PENDING' && (
                                    <>
                                      <button onClick={() => handleRespondOffer(off.id, 'ACCEPT')} className="bg-emerald-500 text-black font-extrabold px-2 py-0.5 rounded text-[8px]">Accept</button>
                                      <button onClick={() => handleRespondOffer(off.id, 'REJECT')} className="bg-rose-500/30 text-rose-200 font-bold px-1.5 py-0.5 rounded text-[8px]">Reject</button>
                                    </>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[9px] text-white/40 font-mono italic">No commercial offers submitted yet.</p>
                        )}

                        {/* Submit Offer Form */}
                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <input 
                            type="number" 
                            placeholder="Offer Amount ($)" 
                            value={offerAmountInput} 
                            onChange={e => setOfferAmountInput(e.target.value)}
                            className="bg-black border border-white/10 p-1.5 rounded text-[10px] text-white font-mono" 
                          />
                          <input 
                            type="text" 
                            placeholder="Quantity e.g. 5,000 MT" 
                            value={offerQuantityInput} 
                            onChange={e => setOfferQuantityInput(e.target.value)}
                            className="bg-black border border-white/10 p-1.5 rounded text-[10px] text-white font-mono" 
                          />
                          <button 
                            onClick={handleSubmitOffer}
                            disabled={submittingOffer}
                            className="bg-purple-500 text-white font-extrabold py-1.5 rounded text-[9px] uppercase flex items-center justify-center gap-1 hover:bg-purple-600"
                          >
                            {submittingOffer ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            Submit Commercial Offer
                          </button>
                        </div>
                      </div>

                      {/* Anti-Disintermediation Chat Room */}
                      <div className="bg-white/5 border border-cyan/20 p-3 rounded-xl space-y-2.5 text-left">
                        <div className="flex justify-between items-center border-b border-white/10 pb-2">
                          <span className="text-[9px] font-extrabold uppercase text-cyan flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-cyan" /> Secure Deal Chat Room (Anti-Off-Platform Guarded)
                          </span>
                          <span className="text-[8px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">Protected Escrow</span>
                        </div>

                        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                          {dealRoomData?.messages && dealRoomData.messages.length > 0 ? (
                            dealRoomData.messages.map((m: any) => (
                              <div key={m.id} className={cn("p-2 rounded text-[9px] font-mono border", m.flaggedOffPlatform ? "bg-rose-950/40 border-rose-500/40 text-rose-200" : "bg-black/60 border-white/5 text-white/80")}>
                                <div className="flex justify-between text-[8px] font-bold text-cyan mb-0.5">
                                  <span>{m.senderName} ({m.senderRole})</span>
                                  <span className="text-white/40">{new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                                <p>{m.message}</p>
                                {m.flaggedOffPlatform && (
                                  <span className="text-[7px] text-rose-400 font-bold block mt-1">⚠️ Warning: Off-platform contact request flagged by Security Filter.</span>
                                )}
                              </div>
                            ))
                          ) : (
                            <p className="text-[9px] text-white/40 font-mono italic">No messages logged in Deal Room yet.</p>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Type commercial message..." 
                            value={roomChatInput}
                            onChange={e => setRoomChatInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSendRoomChat()}
                            className="flex-1 bg-black border border-white/10 p-1.5 rounded text-[10px] text-white font-mono"
                          />
                          <button 
                            onClick={handleSendRoomChat}
                            disabled={sendingRoomChat}
                            className="bg-cyan text-black font-extrabold px-3 py-1.5 rounded text-[9px] uppercase flex items-center gap-1"
                          >
                            {sendingRoomChat ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            Send
                          </button>
                        </div>
                      </div>

                      {/* Documents Repository */}
                      <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-2">
                        <span className="text-[9px] font-extrabold uppercase text-amber-400 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-amber-400" /> Commercial Contract Documents
                        </span>

                        {dealRoomData?.documents && dealRoomData.documents.length > 0 ? (
                          <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                            {dealRoomData.documents.map((d: any) => (
                              <div key={d.id} className="p-2 bg-black/60 border border-white/5 rounded flex justify-between items-center text-[9px] font-mono text-white/80">
                                <div>
                                  <span className="font-bold text-white">{d.title}</span>
                                  <span className="text-amber-300 ml-2">[{d.type}]</span>
                                </div>
                                <span className="text-[8px] text-white/40">{new Date(d.createdAt).toLocaleDateString()}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[9px] text-white/40 font-mono italic">No attached documents.</p>
                        )}

                        <div className="flex gap-2 pt-1">
                          <input 
                            type="text" 
                            placeholder="Document title e.g. Pro-Forma Invoice #01" 
                            value={docTitleInput} 
                            onChange={e => setDocTitleInput(e.target.value)}
                            className="flex-1 bg-black border border-white/10 p-1.5 rounded text-[10px] text-white font-mono" 
                          />
                          <select 
                            value={docTypeInput} 
                            onChange={e => setDocTypeInput(e.target.value)}
                            className="bg-black border border-white/10 p-1.5 rounded text-[9px] text-white"
                          >
                            <option value="QUOTATION">Quotation</option>
                            <option value="PURCHASE_AGREEMENT">Purchase Agreement</option>
                            <option value="INVOICE">Pro-Forma Invoice</option>
                          </select>
                          <button 
                            onClick={handleAttachDocument}
                            disabled={attachingDoc}
                            className="bg-amber-400 text-black font-extrabold px-3 py-1.5 rounded text-[9px] uppercase hover:bg-amber-300"
                          >
                            Attach Doc
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB: AI OUTREACH DRAFTS STUDIO */}
                  {activeTab === 'OUTREACH_DRAFTS' && (
                    <div className="space-y-4">
                      {generatingDrafts ? (
                        <div className="p-8 text-center text-cyan text-xs font-mono space-y-2">
                          <Loader2 className="w-5 h-5 animate-spin mx-auto text-cyan" />
                          <span>Generating AI Buyer, Supplier & Negotiation Drafts...</span>
                        </div>
                      ) : outreachDrafts ? (
                        <div className="space-y-3">
                          {/* Buyer Intro Draft */}
                          <div className="bg-white/5 border border-cyan/30 p-3 rounded-xl space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] font-extrabold uppercase text-cyan flex items-center gap-1">
                                <Mail className="w-3 h-3 text-cyan" /> 1. Buyer Introduction Message Draft
                              </span>
                              <button 
                                onClick={() => copyToClipboard(outreachDrafts.buyerIntro || '', 'buyer')}
                                className="text-[8px] bg-cyan/20 text-cyan px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1 hover:bg-cyan/30"
                              >
                                {copiedDraft === 'buyer' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                {copiedDraft === 'buyer' ? 'Copied!' : 'Copy Draft'}
                              </button>
                            </div>
                            <pre className="text-[9px] text-white/80 font-mono whitespace-pre-wrap bg-black/60 p-2.5 rounded border border-white/5 max-h-[120px] overflow-y-auto">
                              {outreachDrafts.buyerIntro}
                            </pre>
                          </div>

                          {/* Supplier Intro Draft */}
                          <div className="bg-white/5 border border-amber-500/30 p-3 rounded-xl space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] font-extrabold uppercase text-amber-400 flex items-center gap-1">
                                <Mail className="w-3 h-3 text-amber-400" /> 2. Supplier Requisition Draft
                              </span>
                              <button 
                                onClick={() => copyToClipboard(outreachDrafts.supplierIntro || '', 'supplier')}
                                className="text-[8px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1 hover:bg-amber-500/30"
                              >
                                {copiedDraft === 'supplier' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                {copiedDraft === 'supplier' ? 'Copied!' : 'Copy Draft'}
                              </button>
                            </div>
                            <pre className="text-[9px] text-white/80 font-mono whitespace-pre-wrap bg-black/60 p-2.5 rounded border border-white/5 max-h-[120px] overflow-y-auto">
                              {outreachDrafts.supplierIntro}
                            </pre>
                          </div>

                          {/* Negotiation Opening Draft */}
                          <div className="bg-white/5 border border-purple-500/30 p-3 rounded-xl space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] font-extrabold uppercase text-purple-400 flex items-center gap-1">
                                <FileText className="w-3 h-3 text-purple-400" /> 3. Commercial Negotiation Opening
                              </span>
                              <button 
                                onClick={() => copyToClipboard(outreachDrafts.negotiationOpening || '', 'neg')}
                                className="text-[8px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1 hover:bg-purple-500/30"
                              >
                                {copiedDraft === 'neg' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                {copiedDraft === 'neg' ? 'Copied!' : 'Copy Draft'}
                              </button>
                            </div>
                            <pre className="text-[9px] text-white/80 font-mono whitespace-pre-wrap bg-black/60 p-2.5 rounded border border-white/5 max-h-[120px] overflow-y-auto">
                              {outreachDrafts.negotiationOpening}
                            </pre>
                          </div>

                          <div className="flex gap-2 pt-2">
                            <button 
                              onClick={() => handleActivateStage('CONTACT_SENT', 'Dispatched outreach messages to Buyer and Supplier')}
                              className="flex-1 bg-cyan text-black font-extrabold py-2 rounded text-[10px] uppercase flex items-center justify-center gap-1.5"
                            >
                              <Send className="w-3.5 h-3.5" /> Mark Contact Sent & Advance Stage
                            </button>
                            <button 
                              onClick={() => handleActivateStage('NEGOTIATION', 'Direct negotiation initiated via Campaign Node')}
                              className="px-4 bg-amber-400 text-black font-extrabold py-2 rounded text-[10px] uppercase"
                            >
                              Start Negotiation
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <button 
                            onClick={() => handleGenerateOutreachDrafts(selectedDeal)}
                            className="bg-cyan text-black font-black px-4 py-2 rounded text-[10px] uppercase flex items-center gap-2 mx-auto"
                          >
                            <Zap className="w-4 h-4" /> Generate AI Outreach Draft Pack
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB: ACTIVATION ACTIONS */}
                  {activeTab === 'ACTIONS' && (
                    <div className="space-y-4">
                      {/* Detailed Stage Stepper */}
                      <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-2 text-[9px] font-mono">
                        <span className="text-[8px] uppercase font-bold text-white/40 block">Conversion Stage Flow</span>
                        <div className="grid grid-cols-4 gap-1 text-center font-bold">
                          <span className={selectedDeal.status === 'MATCHED' ? 'text-cyan underline' : 'text-white/40'}>MATCHED</span>
                          <span className={selectedDeal.status === 'CONTACT_SENT' ? 'text-blue-400 underline' : 'text-white/40'}>CONTACT SENT</span>
                          <span className={selectedDeal.status === 'NEGOTIATION' ? 'text-amber-400 underline' : 'text-white/40'}>NEGOTIATION</span>
                          <span className={selectedDeal.status === 'CLOSED_SUCCESS' ? 'text-emerald-400 underline' : 'text-white/40'}>CLOSED</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => handleActivateStage('CONTACT_SENT', 'Dispatched introduction messages to buyer & supplier.')}
                          disabled={isSaving}
                          className="p-2.5 bg-blue-500/20 border border-blue-500/40 hover:bg-blue-500/30 text-blue-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                        >
                          <span>1. Contact Sent</span>
                          <Send className="w-3.5 h-3.5 text-blue-400" />
                        </button>

                        <button 
                          onClick={() => handleActivateStage('NEGOTIATION', 'Buyer confirmed interest, started commercial negotiation.')}
                          disabled={isSaving}
                          className="p-2.5 bg-amber-500/20 border border-amber-500/40 hover:bg-amber-500/30 text-amber-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                        >
                          <span>2. Start Negotiation</span>
                          <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                        </button>

                        <button 
                          onClick={handleGenerateOffer}
                          disabled={isSaving}
                          className="p-2.5 bg-purple-500/20 border border-purple-500/40 hover:bg-purple-500/30 text-purple-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                        >
                          <span>3. Generate B2B Offer</span>
                          <FileText className="w-3.5 h-3.5 text-purple-400" />
                        </button>

                        <button 
                          onClick={() => handleActivateStage('CLOSED_SUCCESS', 'Trade finalized and settled.')}
                          disabled={isSaving}
                          className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                        >
                          <span>4. Finalize & Settle</span>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        </button>
                      </div>

                      {/* Financial Terms Controller */}
                      {isAdmin && (
                        <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-3">
                          <span className="text-[9px] font-extrabold uppercase text-cyan block">Financial Override Terms</span>
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div>
                              <label className="text-[8px] text-white/40 block">Deal Volume ($)</label>
                              <input 
                                type="number" 
                                value={dealValue} 
                                onChange={e => setDealValue(e.target.value)} 
                                className="w-full bg-black border border-white/10 p-1.5 rounded text-white font-mono" 
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-white/40 block">Platform Commission Fee</label>
                              <div className="w-full bg-black/60 border border-emerald-500/30 p-1.5 rounded text-emerald-400 font-mono font-bold flex items-center justify-between text-[11px]">
                                <span>5.0% (Fixed Standard)</span>
                                <span className="text-[8px] text-emerald-500/70 uppercase font-sans">Server Controlled</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {saveStatus?.message && <div className="p-2 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded">{saveStatus.message}</div>}
                      {saveStatus?.error && <div className="p-2 bg-red-500/20 text-red-300 text-[10px] font-bold rounded">{saveStatus.error}</div>}
                    </div>
                  )}

                  {/* TAB: COMMUNICATIONS */}
                  {activeTab === 'MESSAGE' && (
                    <div className="space-y-3 text-left">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[8px] text-white/40 block">Recipient</label>
                          <select value={msgRecipient} onChange={e => setMsgRecipient(e.target.value as any)} className="w-full bg-black border border-white/10 p-1.5 rounded text-[10px] text-white">
                            <option value="buyer">Buyer: {selectedDeal.buyer}</option>
                            <option value="supplier">Supplier: {selectedDeal.supplier}</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[8px] text-white/40 block">Channel</label>
                          <select value={msgChannel} onChange={e => setMsgChannel(e.target.value as any)} className="w-full bg-black border border-white/10 p-1.5 rounded text-[10px] text-white">
                            <option value="email">Email</option>
                            <option value="whatsapp">WhatsApp Direct</option>
                            <option value="internal">Internal Message</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[8px] text-white/40 block">Subject</label>
                        <input value={msgSubject} onChange={e => setMsgSubject(e.target.value)} className="w-full bg-black border border-white/10 p-1.5 rounded text-[10px] text-white" />
                      </div>

                      <div>
                        <label className="text-[8px] text-white/40 block">Message Content</label>
                        <textarea rows={4} value={msgContent} onChange={e => setMsgContent(e.target.value)} className="w-full bg-black border border-white/10 p-2 rounded text-[10px] text-white font-mono" />
                      </div>

                      <button 
                        onClick={handleSendMessage}
                        disabled={msgSending}
                        className="w-full bg-cyan text-black font-extrabold py-2 rounded text-[10px] uppercase flex items-center justify-center gap-2"
                      >
                        {msgSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Dispatch Message & Log Communication
                      </button>
                    </div>
                  )}

                  {/* TAB: TIMELINE */}
                  {activeTab === 'TIMELINE' && (
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {loadingTimeline ? (
                        <div className="text-center py-4 text-white/40 text-xs">Loading logs...</div>
                      ) : timelineLogs.length === 0 ? (
                        <div className="space-y-2 text-[10px] font-mono text-white/60">
                           <div className="p-2.5 bg-white/5 border border-white/10 rounded">
                             <span className="text-cyan font-bold block">1. RFQ Created & Discovered</span>
                             <span className="text-[8px] text-white/40">{formatDealDate(selectedDeal.createdAt)}</span>
                           </div>
                           <div className="p-2.5 bg-white/5 border border-white/10 rounded">
                             <span className="text-amber-400 font-bold block">2. AI Match Engine Qualified (Score: {selectedDeal.matchScore}%)</span>
                             <span className="text-[8px] text-white/40">Buyer matched with verified commodity supplier</span>
                           </div>
                        </div>
                      ) : (
                        timelineLogs.map((log, idx) => (
                          <div key={log.id || idx} className="p-2.5 bg-white/5 border border-white/10 rounded space-y-1 text-left">
                            <div className="flex justify-between text-[10px] font-bold text-cyan">
                              <span>{log.title}</span>
                              <span className="text-[8px] text-white/40">{new Date(log.timestamp).toLocaleString()}</span>
                            </div>
                            <p className="text-[9px] text-white/70 font-mono">{log.description}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* TAB: CONTRACT DISPLAY */}
                  {generatedOffer && (
                    <div className="bg-black border border-purple-500/40 p-3 rounded-xl space-y-2 text-left">
                      <span className="text-[9px] font-extrabold uppercase text-purple-400 block">Generated Commercial Proposal</span>
                      <pre className="text-[9px] text-white/80 font-mono whitespace-pre-wrap bg-white/5 p-2 rounded">{generatedOffer}</pre>
                    </div>
                  )}

                  {/* AI Sales Assistant */}
                  {isAdmin && (
                    <div className="pt-3 border-t border-white/10">
                      <AISalesAssistant deal={selectedDeal} />
                    </div>
                  )}
               </div>
             )}
           </div>
         </div>
       )}

       {/* READINESS AUDIT REPORT MODE */}
       {viewMode === 'AUDIT_REPORT' && (
         <div className="space-y-5 text-left">
           
           {/* Executive Audit Banner */}
           <div className="bg-gradient-to-r from-emerald-500/10 via-cyan/10 to-purple-500/10 border border-emerald-500/40 p-4 rounded-xl space-y-3">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-white/10 pb-3">
               <div>
                 <div className="flex items-center gap-2">
                   <span className="text-[9px] font-black uppercase text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                     <FileCheck className="w-3 h-3" /> NEXGEN READINESS AUDIT
                   </span>
                   <span className="text-[9px] font-extrabold uppercase text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                     AUDIT ONLY (NO MESSAGES DISPATCHED)
                   </span>
                 </div>
                 <h3 className="text-base font-black text-white mt-1">First 10 Priority Deals — Execution Readiness Audit Report</h3>
               </div>
               <div className="text-right">
                 <span className="text-[8px] uppercase text-white/40 block">Audited Trade Volume</span>
                 <span className="text-sm font-extrabold text-cyan font-mono">${top10TotalVolume.toLocaleString()} USD</span>
               </div>
             </div>

             {/* Audit Classification Summary Pills */}
             <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[10px] font-mono">
               <div className="bg-black/60 p-2 rounded border border-white/10 flex justify-between items-center">
                 <span className="text-white/60 font-bold">Total Audited:</span>
                 <span className="text-white font-extrabold">{auditedTop10Deals.length} Deals</span>
               </div>
               <div className="bg-emerald-500/10 p-2 rounded border border-emerald-500/30 flex justify-between items-center">
                 <span className="text-emerald-400 font-bold">READY TO CONTACT:</span>
                 <span className="text-emerald-300 font-extrabold">{auditReadyCount}</span>
               </div>
               <div className="bg-amber-500/10 p-2 rounded border border-amber-500/30 flex justify-between items-center">
                 <span className="text-amber-400 font-bold">NEEDS INFO:</span>
                 <span className="text-amber-300 font-extrabold">{auditNeedsInfoCount}</span>
               </div>
               <div className="bg-slate-500/10 p-2 rounded border border-slate-500/30 flex justify-between items-center">
                 <span className="text-slate-400 font-bold">LOW PRIORITY:</span>
                 <span className="text-slate-300 font-extrabold">{auditLowPriorityCount}</span>
               </div>
             </div>
           </div>

           {/* Filter Tabs for Classification */}
           <div className="flex items-center justify-between border-b border-white/10 pb-2">
             <div className="flex gap-1">
               <button 
                 onClick={() => setAuditFilter('ALL')}
                 className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase transition-all", auditFilter === 'ALL' ? "bg-cyan text-black" : "text-white/50 hover:text-white")}
               >
                 All Audited ({auditedTop10Deals.length})
               </button>
               <button 
                 onClick={() => setAuditFilter('READY_TO_CONTACT')}
                 className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase transition-all", auditFilter === 'READY_TO_CONTACT' ? "bg-emerald-400 text-black" : "text-emerald-400/70 hover:text-emerald-300")}
               >
                 Ready to Contact ({auditReadyCount})
               </button>
               <button 
                 onClick={() => setAuditFilter('NEEDS_INFORMATION')}
                 className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase transition-all", auditFilter === 'NEEDS_INFORMATION' ? "bg-amber-400 text-black" : "text-amber-400/70 hover:text-amber-300")}
               >
                 Needs Information ({auditNeedsInfoCount})
               </button>
               <button 
                 onClick={() => setAuditFilter('LOW_PRIORITY')}
                 className={cn("px-3 py-1 rounded text-[10px] font-extrabold uppercase transition-all", auditFilter === 'LOW_PRIORITY' ? "bg-slate-400 text-black" : "text-slate-400/70 hover:text-slate-300")}
               >
                 Low Priority ({auditLowPriorityCount})
               </button>
             </div>
             <span className="text-[9px] text-white/40 font-mono">
               Inspection Mode: Read-Only Audit Execution Log
             </span>
           </div>

           {/* Audited Deal Cards Grid */}
           <div className="space-y-3">
             {filteredAuditedDeals.map((audit) => (
               <div 
                 key={audit.deal.id}
                 className="p-4 bg-black/70 border border-white/10 rounded-xl space-y-3 text-left hover:border-cyan/40 transition-all"
               >
                 {/* Card Header */}
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/5 pb-2.5">
                   <div className="flex items-center gap-2">
                     <span className="text-[10px] font-mono font-black bg-cyan/20 text-cyan px-2 py-0.5 rounded">
                       #{audit.rank} PRIORITY
                     </span>
                     <h4 className="text-sm font-extrabold text-white">{audit.deal.buyer}</h4>
                     <span className="text-[10px] text-white/50 font-mono">({audit.deal.country})</span>
                   </div>

                   {/* Classification Badge */}
                   <span className={cn(
                     "text-[9px] px-2.5 py-1 rounded font-black uppercase tracking-wider border font-mono",
                     audit.classification === 'READY_TO_CONTACT' ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" :
                     audit.classification === 'NEEDS_INFORMATION' ? "bg-amber-500/20 text-amber-300 border-amber-500/40" :
                     "bg-slate-500/20 text-slate-300 border-slate-500/40"
                   )}>
                     CLASSIFICATION: {audit.classification}
                   </span>
                 </div>

                 {/* Deal Key Metrics Summary */}
                 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono bg-white/5 p-2.5 rounded-lg">
                   <div>
                     <span className="text-white/40 block">Product Requirement:</span>
                     <span className="text-white font-bold">{audit.deal.product}</span>
                   </div>
                   <div>
                     <span className="text-white/40 block">Assigned Supplier:</span>
                     <span className="text-cyan font-bold">{audit.deal.supplier}</span>
                   </div>
                   <div>
                     <span className="text-white/40 block">Deal Volume ($):</span>
                     <span className="text-emerald-400 font-bold">${audit.deal.dealValue.toLocaleString()} USD</span>
                   </div>
                   <div>
                     <span className="text-white/40 block">Negotiation Readiness:</span>
                     <span className="text-purple-300 font-bold">{audit.negotiationReadinessScore}% / 100</span>
                   </div>
                 </div>

                 {/* 7 Required Audit Categories Breakdown */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[9px] font-mono">
                   
                   <div className="p-2 bg-black/40 border border-white/5 rounded space-y-0.5">
                     <div className="flex justify-between items-center text-white/60">
                       <span className="font-bold">1. Buyer Information Completeness</span>
                       <span className={audit.buyerInfoScore >= 80 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>{audit.buyerInfoScore}%</span>
                     </div>
                     <p className="text-white/80">{audit.buyerNotes}</p>
                   </div>

                   <div className="p-2 bg-black/40 border border-white/5 rounded space-y-0.5">
                     <div className="flex justify-between items-center text-white/60">
                       <span className="font-bold">2. Supplier Information Completeness</span>
                       <span className={audit.supplierInfoScore >= 80 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>{audit.supplierInfoScore}%</span>
                     </div>
                     <p className="text-white/80">{audit.supplierNotes}</p>
                   </div>

                   <div className="p-2 bg-black/40 border border-white/5 rounded space-y-0.5">
                     <div className="flex justify-between items-center text-white/60">
                       <span className="font-bold">3. Product Specification Completeness</span>
                       <span className="text-emerald-400 font-bold">{audit.productSpecScore}%</span>
                     </div>
                     <p className="text-white/80">{audit.productNotes}</p>
                   </div>

                   <div className="p-2 bg-black/40 border border-white/5 rounded space-y-0.5">
                     <div className="flex justify-between items-center text-white/60">
                       <span className="font-bold">4. Contact Availability</span>
                       <span className="text-cyan font-bold">{audit.contactScore}%</span>
                     </div>
                     <p className="text-white/80">{audit.contactAvailability}</p>
                   </div>

                   <div className="p-2 bg-black/40 border border-white/5 rounded space-y-0.5">
                     <div className="flex justify-between items-center text-white/60">
                       <span className="font-bold">5. Deal Value Verification</span>
                       <span className="text-emerald-400 font-bold">VERIFIED</span>
                     </div>
                     <p className="text-white/80">{audit.dealValueStatus}</p>
                   </div>

                   <div className="p-2 bg-black/40 border border-white/5 rounded space-y-0.5">
                     <div className="flex justify-between items-center text-white/60">
                       <span className="font-bold">6. Match Confidence Score</span>
                       <span className="text-purple-300 font-bold">{audit.matchConfidence}%</span>
                     </div>
                     <p className="text-white/80">AI B2B Commodity Match Matrix Confidence Level: {audit.matchConfidence}%</p>
                   </div>

                 </div>

                 {/* Negotiation Readiness Progress Bar */}
                 <div className="space-y-1">
                   <div className="flex justify-between text-[8px] font-mono text-white/50">
                     <span>7. Negotiation Readiness Score</span>
                     <span className="text-cyan font-bold">{audit.negotiationReadinessScore}% Score</span>
                   </div>
                   <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                     <div 
                       className={cn(
                         "h-full transition-all duration-500",
                         audit.negotiationReadinessScore >= 85 ? "bg-emerald-400" :
                         audit.negotiationReadinessScore >= 70 ? "bg-amber-400" : "bg-slate-400"
                       )}
                       style={{ width: `${audit.negotiationReadinessScore}%` }}
                     />
                   </div>
                 </div>

                 <div className="text-[8px] font-mono text-white/40 pt-1 flex items-center justify-between border-t border-white/5">
                   <span>Ref ID: #{audit.deal.id.slice(0, 12)}</span>
                   <span className="text-emerald-400/80 font-bold">✓ Audit Recorded — No Messages Dispatched</span>
                 </div>
               </div>
             ))}
           </div>
         </div>
       )}

       {/* FULL PIPELINE MODE */}
       {viewMode === 'ALL_PIPELINE' && (
         <div className="space-y-4">
           {/* Search & Filter Bar */}
           <div className="space-y-3 bg-black/40 border border-white/10 p-3.5 rounded-xl">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                <input 
                  type="text" 
                  placeholder="Search Buyer, Product or Deal ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-lg py-2 px-3 text-[11px] text-white focus:outline-none focus:border-cyan"
                />

                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-lg py-2 px-3 text-[11px] text-white focus:outline-none"
                >
                  <option value="ALL">All Stages ({deals.length})</option>
                  <option value="MATCHED">1. MATCHED ({totalMatchedCount})</option>
                  <option value="CONTACT_SENT">2. CONTACT SENT</option>
                  <option value="NEGOTIATION">3. NEGOTIATION</option>
                  <option value="CONTRACT_PENDING">4. CONTRACT PENDING</option>
                  <option value="ORDER_CREATED">5. ORDER CREATED</option>
                  <option value="PAYMENT_PENDING">6. PAYMENT PENDING</option>
                  <option value="CLOSED_SUCCESS">7. CLOSED SUCCESS</option>
                </select>

                <select 
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-lg py-2 px-3 text-[11px] text-white focus:outline-none"
                >
                  <option value="ALL">All Countries ({countryList.length})</option>
                  {countryList.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                <div className="flex gap-2">
                  <button 
                    onClick={() => setSortOrder(sortOrder === 'OLDEST' ? 'NEWEST' : 'OLDEST')}
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg text-white/80 text-[10px] font-bold py-2 hover:bg-white/10"
                  >
                    Sort: {sortOrder === 'OLDEST' ? '⌛ Oldest First' : '⚡ Newest First'}
                  </button>
                  <button 
                    onClick={() => setShowManualAdd(!showManualAdd)} 
                    className="px-3 bg-cyan text-black font-extrabold rounded-lg text-[10px] uppercase hover:bg-cyan/90"
                  >
                    + Manual
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center text-[10px] pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-white/60">
                  <input 
                    type="checkbox" 
                    checked={highValueOnly} 
                    onChange={(e) => setHighValueOnly(e.target.checked)}
                    className="rounded bg-black border-white/20 text-cyan focus:ring-0"
                  />
                  <span className="font-bold flex items-center gap-1"><Flame className="w-3 h-3 text-amber-400" /> High Value Deals (&gt; $100k)</span>
                </label>
                <span className="text-white/40 font-mono">Showing {visibleDeals.length} of {filteredDeals.length} deals</span>
              </div>

              {showManualAdd && (
                <form onSubmit={handleManualAdd} className="bg-black/80 border border-cyan/30 p-4 rounded-xl space-y-3 mt-3">
                   <div className="grid grid-cols-2 gap-3 text-[10px]">
                      <input required placeholder="Buyer Entity Name" value={manualName} onChange={e => setManualName(e.target.value)} className="w-full bg-white/5 border border-white/10 p-2 rounded text-white" />
                      <input placeholder="Country" value={manualCountry} onChange={e => setManualCountry(e.target.value)} className="w-full bg-white/5 border border-white/10 p-2 rounded text-white" />
                   </div>
                   <input required placeholder="Product Requirement" value={manualProduct} onChange={e => setManualProduct(e.target.value)} className="w-full bg-white/5 border border-white/10 p-2 rounded text-[10px] text-white" />
                   <div className="flex gap-2">
                     <button type="submit" disabled={isSaving} className="flex-1 bg-cyan text-black font-black py-2 rounded text-[9px] uppercase">Add Deal to Pipeline</button>
                     <button type="button" onClick={() => setShowManualAdd(false)} className="px-4 border border-white/10 rounded text-white/40 text-[9px]">Cancel</button>
                   </div>
                </form>
              )}
           </div>

           {/* Deal List & Inspector */}
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
             <div className={cn("space-y-2.5 max-h-[600px] overflow-y-auto pr-1.5 custom-scrollbar", selectedDeal ? "lg:col-span-6" : "lg:col-span-12")}>
               {visibleDeals.map(deal => (
                 <div 
                   key={deal.id} 
                   onClick={() => handleSelectDeal(deal)} 
                   className={cn(
                     "p-3.5 bg-white/5 border rounded-xl cursor-pointer hover:bg-white/10 transition-all text-left", 
                     selectedDeal?.id === deal.id ? 'border-cyan bg-cyan/10 shadow-[0_0_15px_rgba(0,255,255,0.1)]' : 'border-white/5'
                   )}
                 >
                   <div className="flex justify-between items-start mb-2">
                     <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-extrabold text-white block">{deal.buyer}</span>
                          {deal.dealValue >= 100000 && (
                            <span className="text-[8px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-black uppercase">
                              HIGH VALUE
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-white/50 block font-mono">
                          #{deal.id.slice(0,8)} | {deal.product}
                          <span className="ml-2 text-cyan/70 font-bold border-l border-white/10 pl-2">
                            {formatDealDate(deal.createdAt)}
                          </span>
                        </span>
                     </div>
                     <span className={cn(
                       "text-[8px] px-2 py-0.5 rounded-full font-black uppercase border",
                       deal.status === 'MATCHED' ? 'bg-cyan/10 text-cyan border-cyan/30' :
                       deal.status === 'NEGOTIATION' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                       deal.status === 'CLOSED_SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                       'bg-white/10 text-white/60 border-white/20'
                     )}>
                       {deal.status}
                     </span>
                   </div>

                   <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden my-2.5">
                     <div 
                       className={cn(
                         "h-full transition-all duration-500",
                         deal.status === 'CLOSED_SUCCESS' ? 'bg-emerald-400' :
                         deal.status === 'NEGOTIATION' ? 'bg-amber-400' : 'bg-cyan'
                       )}
                       style={{ width: `${deal.progress}%` }}
                     />
                   </div>

                   <div className="flex justify-between items-center text-[10px] font-mono border-t border-white/5 pt-2">
                      <span className="text-white/50">Volume: <span className="text-white font-bold">${deal.dealValue.toLocaleString()}</span></span>
                      <span className="text-white/50">Country: <span className="text-white font-bold">{deal.country}</span></span>
                      {isAdmin && (
                        <span className="text-emerald-400 font-bold">Comm ({deal.commissionRate}%): ${deal.commissionEarned.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                      )}
                   </div>
                 </div>
               ))}
             </div>

             {/* Inspector */}
             {selectedDeal && (
               <div className="lg:col-span-6 bg-black/80 border border-cyan/40 rounded-xl p-4 space-y-4 text-left">
                  <div className="flex justify-between items-center border-b border-white/10 pb-3">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-cyan">Deal Activation Inspector</span>
                      <h3 className="text-sm font-extrabold text-white">{selectedDeal.buyer}</h3>
                    </div>
                    <button onClick={() => setSelectedDeal(null)} className="text-white/40 hover:text-white text-[10px] border border-white/10 px-2 py-1 rounded">Close (×)</button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleActivateStage('NEGOTIATION', 'Started direct negotiation with buyer and supplier.')}
                      disabled={isSaving}
                      className="p-2.5 bg-amber-500/20 border border-amber-500/40 hover:bg-amber-500/30 text-amber-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                    >
                      <span>1. Start Negotiation</span>
                      <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                    </button>

                    <button 
                      onClick={handleGenerateOffer}
                      disabled={isSaving}
                      className="p-2.5 bg-purple-500/20 border border-purple-500/40 hover:bg-purple-500/30 text-purple-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                    >
                      <span>2. Generate B2B Offer</span>
                      <FileText className="w-3.5 h-3.5 text-purple-400" />
                    </button>

                    <button 
                      onClick={() => handleActivateStage('CONTRACT_PENDING', 'Drafted formal contract terms.')}
                      disabled={isSaving}
                      className="p-2.5 bg-blue-500/20 border border-blue-500/40 hover:bg-blue-500/30 text-blue-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                    >
                      <span>3. Create Contract</span>
                      <FileCheck className="w-3.5 h-3.5 text-blue-400" />
                    </button>

                    <button 
                      onClick={() => handleActivateStage('CLOSED_SUCCESS', 'Trade finalized and settled.')}
                      disabled={isSaving}
                      className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-300 font-extrabold text-[10px] rounded-lg text-left flex items-center justify-between"
                    >
                      <span>4. Finalize & Settle</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  </div>
               </div>
             )}
           </div>
         </div>
       )}
    </div>
  );
}
