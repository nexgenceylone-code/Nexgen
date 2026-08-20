import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, CheckCircle2, ShieldCheck, AlertTriangle, TrendingUp, DollarSign, 
  FileText, Users, Link2, Zap, ArrowRight, RefreshCw, Plus, Search, Building2,
  Globe, Clock, Award, Check, Lock, ChevronRight, Scale, Activity, ShieldAlert, Bot, Sparkles
} from 'lucide-react';
import { authFetch, safeParseJson } from '../lib/authFetch';
import { DatadogInformationGate } from './DatadogInformationGate';
import { AICommercialCommandCenter } from './AICommercialCommandCenter';

export function CommercialLaunchEngine() {
  const [dataMode, setDataMode] = useState<'LIVE' | 'DEMO'>('LIVE');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'AI_COMMAND_CENTER' | 'OVERVIEW' | 'PARTNERS' | 'INFORMATION_GATE' | 'AGREEMENTS' | 'OPPORTUNITIES' | 'MATCHING' | 'REFERRALS' | 'COMMISSIONS' | 'CONFLICTS' | 'AUDIT'>('AI_COMMAND_CENTER');
  const [selectedGatePartner, setSelectedGatePartner] = useState<any>(null);
  
  const [overviewData, setOverviewData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Conflicts & Audit State
  const [auditRunning, setAuditRunning] = useState(false);
  const [auditResults, setAuditResults] = useState<any>(null);
  const [resolvingConflict, setResolvingConflict] = useState<any>(null);
  const [conflictResolutionNotes, setConflictResolutionNotes] = useState('');
  const [conflictResolutionDecision, setConflictResolutionDecision] = useState<'DISALLOWED_PRE_EXISTING' | 'ALLOWED_PRE_EXISTING_EXPIRED' | 'DISALLOWED_OTHER'>('DISALLOWED_PRE_EXISTING');

  // Forms State
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [newPartner, setNewPartner] = useState({
    company_name: '',
    website: '',
    country: 'United States',
    vertical: 'B2B SaaS',
    service_categories: 'Cloud Infrastructure, Cybersecurity',
    contact_name: '',
    contact_email: '',
    commission_model: 'PERCENTAGE_OF_ACV',
    commission_rate: 0.18,
    commission_basis: 'Annual Contract Value',
    commission_duration: 'First 12 Months',
    attribution_method: 'NXG Referral Code',
    payment_terms: 'Net 15',
    agreement_version: 'v1.0'
  });

  const [showOppForm, setShowOppForm] = useState(false);
  const [newOpp, setNewOpp] = useState({
    source_url: 'https://procurement.globalcorp.com/rfp/cloud-sec-2026',
    source_name: 'GlobalCorp Procurement Portal',
    source_type: 'PUBLIC_PROCUREMENT_PORTAL',
    company_name: '',
    company_domain: '',
    country: 'United States',
    requirement: '',
    technology_category: 'Cybersecurity Software',
    estimated_budget: 150000,
    currency: 'USD',
    timeline: 'Q3 2026',
    raw_source_reference: ''
  });

  const [verifyModalOpp, setVerifyModalOpp] = useState<any>(null);
  const [evidenceForm, setEvidenceForm] = useState({
    source_url: '',
    source_timestamp: new Date().toISOString(),
    raw_source_reference: '',
    company_identity: '',
    requirement_evidence: ''
  });

  const [selectedOppForMatch, setSelectedOppForMatch] = useState<any>(null);
  const [selectedPartnerForMatch, setSelectedPartnerForMatch] = useState<any>(null);
  const [matchResult, setMatchResult] = useState<any>(null);

  const [showCommissionForm, setShowCommissionForm] = useState(false);
  const [commissionPayload, setCommissionPayload] = useState({
    deal_id: 'DEAL-2026-101',
    referral_id: 'NXG-REF-90214',
    partner_id: 'PRT-SAAS-101',
    acv_amount: 250000,
    commission_rate: 0.18,
    commission_amount: 45000,
    currency: 'USD',
    payment_method: 'WIRE_TRANSFER',
    payment_reference: 'WIRE-FED-2026-904128',
    invoice_number: 'INV-NXG-2026-001',
    verified_by: 'Super Admin Verifier'
  });

  const fetchOverview = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await authFetch(`/api/commercial/overview?dataMode=${dataMode}`);
      const data = await safeParseJson(res);
      if (data && data.success) {
        setOverviewData(data);
      } else {
        setErrorMsg(data?.error || `Failed to fetch commercial overview (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [dataMode]);

  const handleRegisterPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch('/api/commercial/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newPartner,
          service_categories: newPartner.service_categories.split(',').map(s => s.trim()),
          commission_rate: Number(newPartner.commission_rate),
          dataMode
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`Partner ${data.partner.company_name} registered successfully with ID ${data.partner.partner_id}`);
        setShowPartnerForm(false);
        fetchOverview();
      } else {
        setErrorMsg(data?.error || `Partner registration failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleAcceptAgreement = async (agreement_id: string, partner_name: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch('/api/commercial/agreements/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agreement_id,
          signatory: {
            name: `${partner_name} Executive Signatory`,
            title: 'Authorized Corporate Representative',
            email: `legal@${partner_name.toLowerCase().replace(/\s+/g, '')}.com`,
            ip_address: '198.51.100.88'
          }
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`Agreement ${agreement_id} ACCEPTED. Partner is now commercially ACTIVE!`);
        fetchOverview();
      } else {
        setErrorMsg(data?.error || `Agreement acceptance failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleAddOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch('/api/commercial/opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newOpp,
          estimated_budget: Number(newOpp.estimated_budget),
          dataMode
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`Opportunity ${data.opportunity.opportunity_id} added in DISCOVERED state.`);
        setShowOppForm(false);
        fetchOverview();
      } else {
        setErrorMsg(data?.error || `Add opportunity failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleVerifyOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyModalOpp) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch('/api/commercial/opportunities/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunity_id: verifyModalOpp.opportunity_id,
          evidence: evidenceForm
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`Opportunity ${verifyModalOpp.opportunity_id} VERIFIED with Hash ${data.opportunity.source_evidence_hash}!`);
        setVerifyModalOpp(null);
        fetchOverview();
      } else {
        setErrorMsg(data?.error || `Verify opportunity failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleRun11FactorMatch = async () => {
    if (!selectedOppForMatch || !selectedPartnerForMatch) {
      setErrorMsg('Please select both a verified opportunity and an active partner to calculate match.');
      return;
    }
    setErrorMsg(null);
    try {
      const res = await authFetch('/api/commercial/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunity: selectedOppForMatch,
          partner: selectedPartnerForMatch
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setMatchResult(data.matchResult);
      } else {
        setErrorMsg(data?.error || `Matching calculation failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleCreateReferral = async (oppId: string, partnerId: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch('/api/commercial/referrals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunity_id: oppId,
          partner_id: partnerId,
          dataMode
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`Referral Introduction Created with Code: ${data.referral.referral_id}`);
        fetchOverview();
      } else {
        setErrorMsg(data?.error || `Create referral failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleRecordRealCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch('/api/commercial/commissions/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...commissionPayload,
          acv_amount: Number(commissionPayload.acv_amount),
          commission_rate: Number(commissionPayload.commission_rate),
          commission_amount: Number(commissionPayload.commission_amount),
          dataMode
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`FIRST REAL COMMISSION RECEIVED & RECORDED! Commission ID: ${data.commission.commission_id} for ${data.commission.commission_amount.toLocaleString()} USD.`);
        setShowCommissionForm(false);
        fetchOverview();
      } else {
        setErrorMsg(data?.error || `Record commission failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleResolveConflict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingConflict) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authFetch('/api/commercial/conflicts/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conflictId: resolvingConflict.conflict_id,
          resolution: conflictResolutionDecision,
          notes: conflictResolutionNotes
        })
      });
      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`Conflict ${resolvingConflict.conflict_id} resolved: ${conflictResolutionDecision}.`);
        setResolvingConflict(null);
        setConflictResolutionNotes('');
        fetchOverview();
      } else {
        setErrorMsg(data?.error || `Conflict resolution failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleRunAudit = async () => {
    setAuditRunning(true);
    setErrorMsg(null);
    try {
      const res = await authFetch('/api/commercial/audit-test-suite');
      const data = await safeParseJson(res);
      if (data && data.success) {
        setAuditResults(data.audit);
        setSuccessMsg(`Commercial Security & Tenant Audit completed: ${data.audit.passedCount} / ${data.audit.totalTests} tests passed.`);
      } else {
        setErrorMsg(data?.error || `Audit execution failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setAuditRunning(false);
    }
  };

  const summary = overviewData?.summary || {};
  const partners = overviewData?.partners || [];
  const agreements = overviewData?.agreements || [];
  const opportunities = overviewData?.opportunities || [];
  const referrals = overviewData?.referrals || [];
  const verifiedCommissions = overviewData?.verifiedCommissions || [];
  const conflicts = overviewData?.conflicts || [];

  return (
    <div className="space-y-6 text-white">
      {/* Top Header & Environment Toggle */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                NEXGEN MATRIX™ Commercial Launch Engine
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                  PHASE: FIRST REAL COMMISSION
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                B2B SaaS & IT Software Partner Recruitment, Digital Agreements, Verified Opportunity Matching & Commission Settlement
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setDataMode('LIVE')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                dataMode === 'LIVE'
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🟢 LIVE COMMERCIAL
            </button>
            <button
              onClick={() => setDataMode('DEMO')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                dataMode === 'DEMO'
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🟡 DEMO SIMULATOR
            </button>
          </div>

          <button
            onClick={fetchOverview}
            disabled={loading}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-all flex items-center justify-center"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-800 overflow-x-auto pb-1">
        {[
          { id: 'AI_COMMAND_CENTER', label: 'AI Command Center', icon: Bot },
          { id: 'OVERVIEW', label: 'Commercial Overview', icon: Briefcase },
          { id: 'PARTNERS', label: 'Partner Recruitment', icon: Users },
          { id: 'INFORMATION_GATE', label: 'Datadog App Gate', icon: Lock },
          { id: 'AGREEMENTS', label: 'Referral Agreements', icon: FileText },
          { id: 'OPPORTUNITIES', label: 'Opportunity Discovery', icon: Globe },
          { id: 'MATCHING', label: '11-Factor Engine', icon: Zap },
          { id: 'REFERRALS', label: 'Referral Attribution', icon: Link2 },
          { id: 'CONFLICTS', label: 'Attribution Conflicts', icon: ShieldAlert, count: conflicts.length },
          { id: 'COMMISSIONS', label: 'First Real Commission', icon: DollarSign },
          { id: 'AUDIT', label: 'Security & Tenant Audit', icon: ShieldCheck }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-slate-800 text-emerald-400 border-t-2 border-emerald-500'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono border border-amber-500/40">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: AI COMMAND CENTER */}
      {activeTab === 'AI_COMMAND_CENTER' && (
        <AICommercialCommandCenter
          tenantId="tenant_master"
          dataMode={dataMode}
          partners={partners}
          opportunities={opportunities}
          onRefreshData={fetchOverview}
        />
      )}

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
              <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Active Partners</div>
              <div className="text-2xl font-black text-white">{summary.activePartnersCount || 0} / {summary.totalPartnersCount || 0}</div>
              <div className="text-[11px] text-emerald-400 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Agreement Signed & Verified
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
              <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Verified Opportunities</div>
              <div className="text-2xl font-black text-white">{summary.verifiedOpportunitiesCount || 0}</div>
              <div className="text-[11px] text-emerald-400 mt-2 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Source Evidence Hash Verified
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
              <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Attributed Referrals</div>
              <div className="text-2xl font-black text-white">{summary.activeReferralsCount || 0}</div>
              <div className="text-[11px] text-emerald-400 mt-2 flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5" /> Code Format NXG-REF-xxxxx
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-slate-900">
              <div className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">First Commission Received</div>
              <div className="text-2xl font-black text-emerald-300">
                ${(summary.totalVerifiedCommissionsReceived || 0).toLocaleString()} USD
              </div>
              <div className="text-[11px] text-emerald-400 mt-2 flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" /> Settled in Immutable Ledger
              </div>
            </div>
          </div>

          {/* Vertical Restriction Guidelines Panel */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Commercial Launch Vertical Controls
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
                <div className="text-xs font-bold text-emerald-400 mb-2 uppercase tracking-wide flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Allowed Launch Verticals
                </div>
                <ul className="text-xs text-slate-300 space-y-1.5 font-mono">
                  {(overviewData?.approvedVerticals || []).map((v: string) => (
                    <li key={v} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {v}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-4">
                <div className="text-xs font-bold text-rose-400 mb-2 uppercase tracking-wide flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Restricted / Disabled Categories
                </div>
                <ul className="text-xs text-slate-400 space-y-1.5 font-mono">
                  {(overviewData?.restrictedVerticals || []).map((rv: string) => (
                    <li key={rv} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      {rv} (Automated Workflows Disabled)
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Quick First Real Commission Banner */}
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1 font-mono">
                REAL COMMERCIAL VALIDATION
              </div>
              <h2 className="text-lg font-bold text-white">
                Record First Real Commission Payment
              </h2>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Every commission payment must be backed by an authoritative partner agreement, bank wire/payment reference, and verified invoice prior to ledger entry.
              </p>
            </div>
            <button
              onClick={() => {
                setActiveTab('COMMISSIONS');
                setShowCommissionForm(true);
              }}
              className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 whitespace-nowrap flex items-center gap-2"
            >
              <DollarSign className="w-4 h-4" /> Record First Commission
            </button>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PARTNERS */}
      {activeTab === 'PARTNERS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Partner Recruitment Pipeline</h2>
              <p className="text-xs text-slate-400">PROSPECT → CONTACTED → INTERESTED → AGREEMENT_PENDING → AGREEMENT_SIGNED → ACTIVE</p>
            </div>
            <button
              onClick={() => setShowPartnerForm(true)}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" /> Onboard New B2B Partner
            </button>
          </div>

          {/* Partner Registration Modal Form */}
          {showPartnerForm && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white">Register B2B Partner Profile</h3>
                <button onClick={() => setShowPartnerForm(false)} className="text-slate-400 hover:text-white text-xs">✕ Close</button>
              </div>

              <form onSubmit={handleRegisterPartner} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    value={newPartner.company_name}
                    onChange={e => setNewPartner({ ...newPartner, company_name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                    placeholder="e.g. Acme Tech Solutions"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Website URL</label>
                  <input
                    type="text"
                    required
                    value={newPartner.website}
                    onChange={e => setNewPartner({ ...newPartner, website: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                    placeholder="https://acmetech.io"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Vertical</label>
                  <select
                    value={newPartner.vertical}
                    onChange={e => setNewPartner({ ...newPartner, vertical: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    {(overviewData?.approvedVerticals || ['B2B SaaS', 'IT Software', 'Cloud Software', 'Cybersecurity Software', 'IT Consulting', 'Software Development Agencies']).map((v: string) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Service Categories (comma separated)</label>
                  <input
                    type="text"
                    value={newPartner.service_categories}
                    onChange={e => setNewPartner({ ...newPartner, service_categories: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Contact Name</label>
                  <input
                    type="text"
                    required
                    value={newPartner.contact_name}
                    onChange={e => setNewPartner({ ...newPartner, contact_name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Contact Email</label>
                  <input
                    type="email"
                    required
                    value={newPartner.contact_email}
                    onChange={e => setNewPartner({ ...newPartner, contact_email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Commission Model</label>
                  <select
                    value={newPartner.commission_model}
                    onChange={e => setNewPartner({ ...newPartner, commission_model: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    <option value="PERCENTAGE_OF_ACV">PERCENTAGE_OF_ACV</option>
                    <option value="PERCENTAGE_FIRST_YEAR">PERCENTAGE_FIRST_YEAR</option>
                    <option value="RECURRING_REVENUE_SHARE">RECURRING_REVENUE_SHARE</option>
                    <option value="FIXED_REFERRAL_FEE">FIXED_REFERRAL_FEE</option>
                    <option value="CPL">CPL</option>
                    <option value="CPA">CPA</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Commission Rate / Fraction (e.g. 0.18 for 18%)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newPartner.commission_rate}
                    onChange={e => setNewPartner({ ...newPartner, commission_rate: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs"
                  >
                    Save Partner Profile
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Partners Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3.5">Partner ID</th>
                    <th className="p-3.5">Company</th>
                    <th className="p-3.5">Vertical</th>
                    <th className="p-3.5">Commission Rate</th>
                    <th className="p-3.5">Agreement Status</th>
                    <th className="p-3.5">Pipeline Stage</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {partners.map((p: any) => (
                    <tr key={p.partner_id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5 font-mono text-emerald-400 font-semibold">{p.partner_id}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-white">{p.company_name}</div>
                        <div className="text-[10px] text-slate-400">{p.website}</div>
                      </td>
                      <td className="p-3.5 font-mono">{p.vertical}</td>
                      <td className="p-3.5 font-mono text-amber-300 font-bold">
                        {(p.commission_rate * 100).toFixed(1)}% ({p.commission_model})
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          p.agreement_status === 'ACCEPTED' || p.agreement_status === 'ACTIVE'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {p.agreement_status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 font-mono text-[10px]">
                          {p.recruitment_stage}
                        </span>
                      </td>
                      <td className="p-3.5 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedGatePartner(p);
                            setActiveTab('INFORMATION_GATE');
                          }}
                          className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-[11px] font-mono rounded-lg border border-emerald-500/30 transition-all flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3 h-3" /> Information Gate
                        </button>
                        <button
                          onClick={() => {
                            setSelectedPartnerForMatch(p);
                            setActiveTab('MATCHING');
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] rounded-lg transition-all"
                        >
                          Select for Match
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: INFORMATION_GATE */}
      {activeTab === 'INFORMATION_GATE' && (
        <DatadogInformationGate
          partner={
            selectedGatePartner || 
            partners.find((p: any) => p.company_name?.toLowerCase().includes('datadog')) || 
            partners[0]
          }
          dataMode={dataMode}
          onUpdate={fetchOverview}
        />
      )}

      {/* TAB CONTENT: AGREEMENTS */}
      {activeTab === 'AGREEMENTS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Digital Referral Agreements</h2>
              <p className="text-xs text-slate-400">
                Rule: A partner referral cannot become commercially active until agreement_status = ACCEPTED
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agreements.map((a: any) => (
              <div key={a.agreement_id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="font-mono text-xs font-bold text-emerald-400">{a.agreement_id}</div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    a.status === 'ACCEPTED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    STATUS: {a.status}
                  </span>
                </div>

                <div className="text-xs space-y-1">
                  <div className="text-slate-300 font-bold">Partner ID: {a.partner_id}</div>
                  <div className="text-slate-400">Commission Rate: <span className="text-amber-300 font-mono font-bold">{(a.commission_terms.rate * 100)}%</span> ({a.commission_terms.basis})</div>
                  <div className="text-slate-400">Trigger: {a.commission_terms.payment_trigger}</div>
                  <div className="text-slate-400">Effective: {a.effective_date} to {a.expiration_date}</div>
                  <div className="text-slate-400 font-mono text-[10px] truncate">Ref Hash: {a.document_reference}</div>
                </div>

                {a.status !== 'ACCEPTED' ? (
                  <button
                    onClick={() => handleAcceptAgreement(a.agreement_id, a.partner_id)}
                    className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Sign & Accept Digital Agreement
                  </button>
                ) : (
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-300 flex items-center justify-between">
                    <span>Accepted by {a.signatory?.name || 'Signatory'}</span>
                    <span className="font-mono text-[10px]">{a.acceptance_timestamp?.split('T')[0]}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: OPPORTUNITIES */}
      {activeTab === 'OPPORTUNITIES' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Verified Opportunity Pipeline</h2>
              <p className="text-xs text-slate-400">
                Rule: Opportunities must be verified with source evidence hash before matching or introducing.
              </p>
            </div>
            <button
              onClick={() => setShowOppForm(true)}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Ingest Discovered Opportunity
            </button>
          </div>

          {showOppForm && (
            <form onSubmit={handleAddOpportunity} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Ingest New Opportunity</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    value={newOpp.company_name}
                    onChange={e => setNewOpp({ ...newOpp, company_name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Company Domain</label>
                  <input
                    type="text"
                    required
                    value={newOpp.company_domain}
                    onChange={e => setNewOpp({ ...newOpp, company_domain: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Source URL</label>
                  <input
                    type="text"
                    required
                    value={newOpp.source_url}
                    onChange={e => setNewOpp({ ...newOpp, source_url: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Estimated Budget (USD)</label>
                  <input
                    type="number"
                    required
                    value={newOpp.estimated_budget}
                    onChange={e => setNewOpp({ ...newOpp, estimated_budget: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-400 mb-1">Requirement Overview</label>
                  <input
                    type="text"
                    required
                    value={newOpp.requirement}
                    onChange={e => setNewOpp({ ...newOpp, requirement: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="submit" className="px-5 py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs">
                  Save Opportunity
                </button>
              </div>
            </form>
          )}

          {/* Verification Evidence Modal */}
          {verifyModalOpp && (
            <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verify Evidence for {verifyModalOpp.opportunity_id}
              </h3>
              <form onSubmit={handleVerifyOpportunity} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Source URL</label>
                  <input
                    type="text"
                    required
                    value={evidenceForm.source_url || verifyModalOpp.source_url}
                    onChange={e => setEvidenceForm({ ...evidenceForm, source_url: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Raw Source Excerpt / Text Evidence</label>
                  <textarea
                    required
                    rows={3}
                    value={evidenceForm.raw_source_reference}
                    onChange={e => setEvidenceForm({ ...evidenceForm, raw_source_reference: e.target.value })}
                    placeholder="Paste exact excerpt from official source..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Verified Company Identity</label>
                  <input
                    type="text"
                    required
                    value={evidenceForm.company_identity}
                    onChange={e => setEvidenceForm({ ...evidenceForm, company_identity: e.target.value })}
                    placeholder="e.g. GlobalCorp Inc (DUNS 9201481)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Requirement Evidence Details</label>
                  <input
                    type="text"
                    required
                    value={evidenceForm.requirement_evidence}
                    onChange={e => setEvidenceForm({ ...evidenceForm, requirement_evidence: e.target.value })}
                    placeholder="Verified official requirement specifications"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setVerifyModalOpp(null)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl">Generate Hash & Verify</button>
                </div>
              </form>
            </div>
          )}

          {/* Opportunities Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3.5">ID</th>
                  <th className="p-3.5">Company</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Est. Budget</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Evidence Hash</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {opportunities.map((o: any) => (
                  <tr key={o.opportunity_id} className="hover:bg-slate-800/50">
                    <td className="p-3.5 font-mono text-emerald-400 font-bold">{o.opportunity_id}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-white">{o.company_name}</div>
                      <div className="text-[10px] text-slate-400">{o.company_domain}</div>
                    </td>
                    <td className="p-3.5 font-mono">{o.technology_category}</td>
                    <td className="p-3.5 font-mono font-bold text-amber-300">${o.estimated_budget?.toLocaleString()} USD</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        o.verification_status === 'VERIFIED'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {o.verification_status}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-[10px] text-slate-400 truncate max-w-[150px]">
                      {o.source_evidence_hash}
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      {o.verification_status !== 'VERIFIED' && (
                        <button
                          onClick={() => {
                            setVerifyModalOpp(o);
                            setEvidenceForm({ ...evidenceForm, source_url: o.source_url });
                          }}
                          className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] rounded-lg border border-amber-500/30 font-bold"
                        >
                          Verify Evidence
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setSelectedOppForMatch(o);
                          setActiveTab('MATCHING');
                        }}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] rounded-lg"
                      >
                        Select for Match
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: MATCHING */}
      {activeTab === 'MATCHING' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" /> 11-Factor Proprietary Matching Engine
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Select Verified Opportunity</label>
                <select
                  value={selectedOppForMatch?.opportunity_id || ''}
                  onChange={e => {
                    const found = opportunities.find((o: any) => o.opportunity_id === e.target.value);
                    setSelectedOppForMatch(found);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                >
                  <option value="">-- Choose Opportunity --</option>
                  {opportunities.map((o: any) => (
                    <option key={o.opportunity_id} value={o.opportunity_id}>
                      {o.opportunity_id} - {o.company_name} ({o.technology_category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">Select Active Partner</label>
                <select
                  value={selectedPartnerForMatch?.partner_id || ''}
                  onChange={e => {
                    const found = partners.find((p: any) => p.partner_id === e.target.value);
                    setSelectedPartnerForMatch(found);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                >
                  <option value="">-- Choose Partner --</option>
                  {partners.map((p: any) => (
                    <option key={p.partner_id} value={p.partner_id}>
                      {p.partner_id} - {p.company_name} ({(p.commission_rate * 100).toFixed(0)}% ACV)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleRun11FactorMatch}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-emerald-500/20"
            >
              Evaluate 11-Factor Match
            </button>
          </div>

          {matchResult && (
            <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <div className="text-xs text-slate-400 font-mono">11-FACTOR EVALUATION RESULT</div>
                  <h3 className="text-xl font-black text-white">Overall Score: {matchResult.overall_score} / 100</h3>
                </div>
                <button
                  onClick={() => handleCreateReferral(matchResult.opportunity_id, matchResult.partner_id)}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2"
                >
                  <Link2 className="w-4 h-4" /> Issue Referral Code (NXG-REF-xxxxx)
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs font-mono">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">1. Technology Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.technology_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">2. Industry Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.industry_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">3. Geography Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.geography_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">4. Budget Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.budget_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">5. Service Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.service_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">6. Capacity Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.capacity_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">7. Timeline Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.timeline_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">8. Partner Quality</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.partner_quality}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">9. Commercial Fit</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.commercial_fit}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px]">10. Confidence</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.confidence}%</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 col-span-2">
                  <div className="text-slate-400 text-[10px]">11. Attribution Eligibility</div>
                  <div className="text-base font-bold text-emerald-400">{matchResult.attribution_eligibility}%</div>
                </div>
              </div>

              {/* MANDATORY DISCLAIMER BANNER */}
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[11px] text-amber-300">
                {matchResult.disclaimer}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: REFERRALS */}
      {activeTab === 'REFERRALS' && (
        <div className="space-y-6">
          <h2 className="text-base font-bold text-white">Referral Attribution Engine (NXG-REF-xxxxx)</h2>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3.5">Referral Code</th>
                  <th className="p-3.5">Opportunity ID</th>
                  <th className="p-3.5">Partner ID</th>
                  <th className="p-3.5">Attribution Status</th>
                  <th className="p-3.5">Introduced At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono">
                {referrals.map((r: any) => (
                  <tr key={r.referral_id} className="hover:bg-slate-800/50">
                    <td className="p-3.5 text-emerald-400 font-bold">{r.referral_id}</td>
                    <td className="p-3.5 text-slate-200">{r.opportunity_id}</td>
                    <td className="p-3.5 text-slate-200">{r.partner_id}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        r.attribution_status === 'WON'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {r.attribution_status}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-400 text-[10px]">
                      {r.introduced_at?.replace('T', ' ').substring(0, 16)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: COMMISSIONS */}
      {activeTab === 'COMMISSIONS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">First Real Commission Settlement Center</h2>
              <p className="text-xs text-slate-400">
                Record verified commercial commission received and log directly into the immutable Revenue Ledger.
              </p>
            </div>
            <button
              onClick={() => setShowCommissionForm(true)}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Record Real Commission Received
            </button>
          </div>

          {showCommissionForm && (
            <form onSubmit={handleRecordRealCommission} className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" /> Record Verified Commission Payment
                </h3>
                <button type="button" onClick={() => setShowCommissionForm(false)} className="text-slate-400">✕ Close</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Deal ID</label>
                  <input
                    type="text"
                    required
                    value={commissionPayload.deal_id}
                    onChange={e => setCommissionPayload({ ...commissionPayload, deal_id: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Referral Code (NXG-REF-xxxxx)</label>
                  <input
                    type="text"
                    required
                    value={commissionPayload.referral_id}
                    onChange={e => setCommissionPayload({ ...commissionPayload, referral_id: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Partner ID</label>
                  <input
                    type="text"
                    required
                    value={commissionPayload.partner_id}
                    onChange={e => setCommissionPayload({ ...commissionPayload, partner_id: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Annual Contract Value (ACV $)</label>
                  <input
                    type="number"
                    required
                    value={commissionPayload.acv_amount}
                    onChange={e => {
                      const acv = Number(e.target.value);
                      const calc = acv * commissionPayload.commission_rate;
                      setCommissionPayload({ ...commissionPayload, acv_amount: acv, commission_amount: calc });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Commission Rate Fraction (e.g. 0.18)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={commissionPayload.commission_rate}
                    onChange={e => {
                      const rate = Number(e.target.value);
                      const calc = commissionPayload.acv_amount * rate;
                      setCommissionPayload({ ...commissionPayload, commission_rate: rate, commission_amount: calc });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Calculated Commission Earned ($)</label>
                  <input
                    type="number"
                    required
                    value={commissionPayload.commission_amount}
                    onChange={e => setCommissionPayload({ ...commissionPayload, commission_amount: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-emerald-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Payment Method</label>
                  <select
                    value={commissionPayload.payment_method}
                    onChange={e => setCommissionPayload({ ...commissionPayload, payment_method: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    <option value="WIRE_TRANSFER">WIRE_TRANSFER</option>
                    <option value="STRIPE">STRIPE</option>
                    <option value="PAYPAL">PAYPAL</option>
                    <option value="BANK_ACH">BANK_ACH</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Bank Payment Reference Number</label>
                  <input
                    type="text"
                    required
                    value={commissionPayload.payment_reference}
                    onChange={e => setCommissionPayload({ ...commissionPayload, payment_reference: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Invoice Number</label>
                  <input
                    type="text"
                    required
                    value={commissionPayload.invoice_number}
                    onChange={e => setCommissionPayload({ ...commissionPayload, invoice_number: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Verified By</label>
                  <input
                    type="text"
                    required
                    value={commissionPayload.verified_by}
                    onChange={e => setCommissionPayload({ ...commissionPayload, verified_by: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs">
                  Record First Real Commission & Post to Ledger
                </button>
              </div>
            </form>
          )}

          {/* Verified Commissions List */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Settled Verified Commissions
            </h3>

            <div className="space-y-3 font-mono text-xs">
              {verifiedCommissions.map((c: any) => (
                <div key={c.commission_id} className="bg-slate-950 border border-emerald-500/30 p-4 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-400">{c.commission_id}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] border border-emerald-500/30">
                        {c.status}
                      </span>
                    </div>
                    <div className="text-slate-200 text-xs font-sans font-bold mt-1">{c.deal_title}</div>
                    <div className="text-[11px] text-slate-400 font-sans mt-0.5">
                      Partner: {c.partner_name} ({c.partner_id}) | Invoice: {c.invoice_number} | Ref: {c.payment_reference}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-black text-emerald-400">
                      +${c.commission_amount.toLocaleString()} USD
                    </div>
                    <div className="text-[10px] text-slate-400 font-sans">
                      ACV: ${c.acv_amount.toLocaleString()} ({(c.commission_rate * 100).toFixed(1)}%) via {c.payment_method}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CONFLICTS */}
      {activeTab === 'CONFLICTS' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" /> Pre-Existing Relationship Conflict Queue
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Automatic protection preventing unearned commissions on existing customer relationships or prior engagements
                </p>
              </div>
            </div>

            {conflicts.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800 text-slate-400 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                No active attribution conflicts detected. All introduction paths are clean.
              </div>
            ) : (
              <div className="space-y-4">
                {conflicts.map((cnf: any) => (
                  <div
                    key={cnf.conflict_id}
                    className={`p-5 rounded-xl border transition-all ${
                      cnf.status === 'DETECTED'
                        ? 'bg-amber-950/20 border-amber-500/40 shadow-lg shadow-amber-950/20'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-400 text-xs">{cnf.conflict_id}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            cnf.status === 'DETECTED'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          }`}>
                            {cnf.status}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px]">
                            {cnf.conflict_type}
                          </span>
                        </div>

                        <div className="text-white text-sm font-bold mt-2">
                          Target Opportunity: <span className="text-emerald-400">{cnf.opportunity_title}</span> ({cnf.opportunity_id})
                        </div>

                        <div className="text-slate-300 text-xs mt-1">
                          Partner: <span className="font-semibold">{cnf.partner_name}</span> ({cnf.partner_id})
                        </div>

                        <div className="text-xs text-amber-200/90 mt-2 bg-amber-950/40 border border-amber-500/20 rounded-lg p-2.5">
                          <span className="font-bold">Conflict Description:</span> {cnf.conflict_description}
                        </div>

                        {cnf.resolution && (
                          <div className="text-xs text-slate-400 mt-2">
                            Resolution: <span className="font-mono text-emerald-300">{cnf.resolution}</span> by <span className="text-slate-300">{cnf.resolved_by}</span>
                            {cnf.resolution_notes && <p className="text-[11px] text-slate-400 mt-0.5 italic">"{cnf.resolution_notes}"</p>}
                          </div>
                        )}
                      </div>

                      {cnf.status === 'DETECTED' && (
                        <button
                          onClick={() => setResolvingConflict(cnf)}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl whitespace-nowrap shadow-md transition-all"
                        >
                          Resolve Conflict
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Resolve Conflict Modal */}
          {resolvingConflict && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400" /> Resolve Attribution Conflict
                  </h3>
                  <button
                    onClick={() => setResolvingConflict(null)}
                    className="text-slate-400 hover:text-white text-sm font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <p><span className="text-slate-500">Conflict ID:</span> {resolvingConflict.conflict_id}</p>
                  <p><span className="text-slate-500">Opportunity:</span> {resolvingConflict.opportunity_title}</p>
                  <p><span className="text-slate-500">Partner:</span> {resolvingConflict.partner_name}</p>
                </div>

                <form onSubmit={handleResolveConflict} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Authoritative Resolution Decision</label>
                    <select
                      value={conflictResolutionDecision}
                      onChange={e => setConflictResolutionDecision(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value="DISALLOWED_PRE_EXISTING">DISALLOWED: Pre-Existing Direct Customer (Zero Commission)</option>
                      <option value="ALLOWED_PRE_EXISTING_EXPIRED">ALLOWED: Pre-Existing Contract Expired &gt; 180 Days (Allow Referral)</option>
                      <option value="DISALLOWED_OTHER">DISALLOWED: Internal Account Rep Disqualification</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Resolution Audit Notes / Justification</label>
                    <textarea
                      required
                      rows={3}
                      value={conflictResolutionNotes}
                      onChange={e => setConflictResolutionNotes(e.target.value)}
                      placeholder="Explain contractual basis, CRM verification records, and compliance justification..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setResolvingConflict(null)}
                      className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl"
                    >
                      Record Authoritative Resolution
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: AUDIT */}
      {activeTab === 'AUDIT' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Commercial Security & Multi-Tenant Audit Suite
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  12-Point Independent Validation: Multi-Tenant Isolation, Duplicate Prevention, Pre-Existing Conflict Interception & Revenue Ledger Integrity
                </p>
              </div>

              <button
                onClick={handleRunAudit}
                disabled={auditRunning}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
              >
                <RefreshCw className={`w-4 h-4 ${auditRunning ? 'animate-spin' : ''}`} />
                {auditRunning ? 'Running 12-Point Audit...' : 'Execute Security Audit Suite'}
              </button>
            </div>

            {auditResults ? (
              <div className="space-y-4">
                <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                  auditResults.allPassed
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
                }`}>
                  <div className="flex items-center gap-3">
                    {auditResults.allPassed ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold text-sm">
                        {auditResults.allPassed ? 'ALL AUDIT TESTS PASSED (100%)' : 'AUDIT FAILURES DETECTED'}
                      </div>
                      <div className="text-xs opacity-80">
                        {auditResults.passedCount} of {auditResults.totalTests} tests verified successfully | Timestamp: {new Date(auditResults.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-lg px-3 py-1 bg-black/40 rounded-lg border border-current">
                    {auditResults.passedCount}/{auditResults.totalTests} PASS
                  </span>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  {auditResults.results.map((res: any) => (
                    <div
                      key={res.testId}
                      className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
                        res.passed ? 'bg-slate-950 border-slate-800' : 'bg-rose-950/20 border-rose-500/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-400">TEST {res.testId}</span>
                          <span className="font-sans font-bold text-white text-xs">{res.testName}</span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-400 font-sans">
                            {res.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 font-sans">{res.details}</div>
                      </div>

                      <div className="shrink-0">
                        {res.passed ? (
                          <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> PASS
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-300 font-bold text-xs border border-rose-500/30 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> FAIL
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800 text-slate-400 text-xs">
                Click "Execute Security Audit Suite" to run all 12 multi-tenant, duplicate prevention, and conflict detection verification tests.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
