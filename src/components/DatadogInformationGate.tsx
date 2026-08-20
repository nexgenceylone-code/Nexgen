import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  FileText, 
  Globe, 
  Mail, 
  Phone, 
  UserCheck, 
  Save, 
  Send, 
  Info,
  Lock,
  Tag,
  Clock,
  Sparkles
} from 'lucide-react';
import { authFetch, safeParseJson } from '../lib/authFetch';

export interface InformationGateProps {
  partner: any;
  dataMode: 'LIVE' | 'DEMO';
  onUpdate: () => void;
  onClose?: () => void;
}

export const DatadogInformationGate: React.FC<InformationGateProps> = ({
  partner,
  dataMode,
  onUpdate,
  onClose
}) => {
  const gateData = partner?.information_gate_data || {};

  // Form State initialized directly from partner gate data (NO AUTO-FILLED INVENTED VALUES)
  const [formData, setFormData] = useState({
    legal_company_name: gateData.legal_company_name || '',
    corporate_domain: gateData.corporate_domain || '',
    country_headquarters: gateData.country_headquarters || '',
    street_address: gateData.street_address || '',
    city: gateData.city || '',
    state_province: gateData.state_province || '',
    postal_code: gateData.postal_code || '',
    work_email: gateData.work_email || '',
    direct_phone: gateData.direct_phone || '',
    contact_first_name: gateData.contact_first_name || '',
    contact_last_name: gateData.contact_last_name || '',
    contact_title: gateData.contact_title || '',
    company_size_range: gateData.company_size_range || '',
    
    // Optional
    tax_id_business_reg: gateData.tax_id_business_reg || '',
    annual_revenue_range: gateData.annual_revenue_range || '',
    datadog_certifications: gateData.datadog_certifications || '',
    expected_annual_deal_volume: gateData.expected_annual_deal_volume || ''
  });

  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submissionConfirmationId, setSubmissionConfirmationId] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync form state if partner prop changes
  useEffect(() => {
    if (partner?.information_gate_data) {
      const g = partner.information_gate_data;
      setFormData({
        legal_company_name: g.legal_company_name || '',
        corporate_domain: g.corporate_domain || '',
        country_headquarters: g.country_headquarters || '',
        street_address: g.street_address || '',
        city: g.city || '',
        state_province: g.state_province || '',
        postal_code: g.postal_code || '',
        work_email: g.work_email || '',
        direct_phone: g.direct_phone || '',
        contact_first_name: g.contact_first_name || '',
        contact_last_name: g.contact_last_name || '',
        contact_title: g.contact_title || '',
        company_size_range: g.company_size_range || '',
        tax_id_business_reg: g.tax_id_business_reg || '',
        annual_revenue_range: g.annual_revenue_range || '',
        datadog_certifications: g.datadog_certifications || '',
        expected_annual_deal_volume: g.expected_annual_deal_volume || ''
      });
    }
  }, [partner]);

  // Compute Required Fields List & Missing Fields List
  const requiredFieldsDef = [
    { key: 'legal_company_name', label: 'Legal Company Name' },
    { key: 'corporate_domain', label: 'Primary Corporate Domain' },
    { key: 'country_headquarters', label: 'Country / Headquarters' },
    { key: 'street_address', label: 'Corporate Street Address' },
    { key: 'city', label: 'City' },
    { key: 'state_province', label: 'State / Province' },
    { key: 'postal_code', label: 'Postal / Zip Code' },
    { key: 'work_email', label: 'Work Email Address' },
    { key: 'direct_phone', label: 'Direct Phone Number' },
    { key: 'contact_first_name', label: 'First Name' },
    { key: 'contact_last_name', label: 'Last Name' },
    { key: 'contact_title', label: 'Job Title / Role' },
    { key: 'company_size_range', label: 'Company Size Range' }
  ];

  const missingRequiredFields = requiredFieldsDef.filter(
    f => !formData[f.key as keyof typeof formData] || String(formData[f.key as keyof typeof formData]).trim() === ''
  );

  const optionalFieldsDef = [
    { key: 'tax_id_business_reg', label: 'Tax ID / Business Registration Number' },
    { key: 'annual_revenue_range', label: 'Annual Revenue Range' },
    { key: 'datadog_certifications', label: 'Datadog Certifications Held' },
    { key: 'expected_annual_deal_volume', label: 'Expected Annual Referral Volume' }
  ];

  const missingOptionalFields = optionalFieldsDef.filter(
    f => !formData[f.key as keyof typeof formData] || String(formData[f.key as keyof typeof formData]).trim() === ''
  );

  const isComplete = missingRequiredFields.length === 0;
  const currentStage = partner?.recruitment_stage || 'PROSPECT';

  const handleSaveGateData = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const partnerId = partner?.partner_id || 'PRT-DATADOG-001';
      const res = await authFetch(`/api/commercial/partners/${partnerId}/gate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gateData: {
            ...formData,
            target_vendor: 'Datadog Inc.',
            program_track: 'Datadog Partner Network (DPN) - Solution Provider',
            application_url: 'https://partners.datadoghq.com'
          },
          dataMode
        })
      });

      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg('Information Gate prep data saved successfully. Partner status remains PROSPECT.');
        onUpdate();
      } else {
        setErrorMsg(data?.error || `Failed to save Information Gate data (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while saving Information Gate data.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionConfirmationId || submissionConfirmationId.trim() === '') {
      setErrorMsg('Authoritative portal submission confirmation ID or reference proof is required.');
      return;
    }

    if (!isComplete) {
      setErrorMsg(`Cannot submit: ${missingRequiredFields.length} required fields are still missing.`);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const partnerId = partner?.partner_id || 'PRT-DATADOG-001';
      const res = await authFetch(`/api/commercial/partners/${partnerId}/submit-application`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionConfirmationId,
          evidenceUrl,
          dataMode
        })
      });

      const data = await safeParseJson(res);
      if (data && data.success) {
        setSuccessMsg(`Official application logged! Partner recruitment stage moved from PROSPECT to CONTACTED with Ref #${submissionConfirmationId}.`);
        setShowSubmitModal(false);
        onUpdate();
      } else {
        setErrorMsg(data?.error || `Submission logging failed (HTTP ${res.status})`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during application submission.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 text-white shadow-2xl">
      {/* Header Banner & Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            NEXGEN MATRIX™ — INFORMATION GATE LEVEL 1
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-3">
            Datadog Partner Network (DPN) Application Gate
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700">
              Stage: {currentStage}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            This Information Gate manages official application preparation. Missing fields are tracked as preparation items, <strong>never</strong> as system errors. Partner status remains <span className="text-amber-400 font-mono font-bold">PROSPECT</span> until explicit user review and real submission evidence.
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="self-start md:self-auto px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl border border-slate-700 transition-all"
          >
            ✕ Close Gate
          </button>
        )}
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

      {/* Gate Overall Readiness Status Box */}
      <div className={`p-5 rounded-2xl border ${
        currentStage === 'CONTACTED'
          ? 'bg-purple-950/20 border-purple-500/40 text-purple-200'
          : isComplete
          ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
          : 'bg-amber-950/20 border-amber-500/40 text-amber-200'
      }`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            {currentStage === 'CONTACTED' ? (
              <CheckCircle2 className="w-6 h-6 text-purple-400" />
            ) : isComplete ? (
              <Sparkles className="w-6 h-6 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-amber-400" />
            )}
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-widest">
                {currentStage === 'CONTACTED'
                  ? 'OFFICIAL APPLICATION SUBMITTED (CONTACTED)'
                  : isComplete
                  ? 'READY FOR USER REVIEW'
                  : `MISSING INFORMATION (${missingRequiredFields.length} / ${requiredFieldsDef.length} Required Fields Missing)`}
              </div>
              <p className="text-xs opacity-90 mt-0.5">
                {currentStage === 'CONTACTED'
                  ? `Submission reference ID: ${gateData.submission_evidence?.submission_confirmation_id || 'Logged'}.`
                  : isComplete
                  ? 'All required fields have been supplied by the user. Application is NOT automatically submitted. Review details below and click "Submit Official Application" when ready.'
                  : 'Please supply the missing required fields below to make the application ready for official user review.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveGateData}
              disabled={saving}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4 text-emerald-400" />
              {saving ? 'Saving Gate Data...' : 'Save Gate Prep Data'}
            </button>

            {currentStage === 'PROSPECT' && (
              <button
                onClick={() => {
                  if (!isComplete) {
                    setErrorMsg(`Cannot submit: ${missingRequiredFields.length} required fields are missing.`);
                    return;
                  }
                  setShowSubmitModal(true);
                }}
                disabled={!isComplete}
                className={`px-4 py-2 font-bold text-xs rounded-xl flex items-center gap-2 transition-all ${
                  isComplete
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
                title={!isComplete ? 'Supply all required fields to enable submission' : 'Proceed to official submission'}
              >
                <Send className="w-4 h-4" />
                Submit Official Application
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CATEGORIZED FIELDS FORM */}
      <form onSubmit={handleSaveGateData} className="space-y-6">
        {/* SECTION A: REQUIRED BEFORE SUBMISSION */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider font-mono">
              <Building2 className="w-4 h-4" />
              A. REQUIRED BEFORE SUBMISSION ({requiredFieldsDef.length - missingRequiredFields.length} / {requiredFieldsDef.length} Completed)
            </div>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
              isComplete ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
            }`}>
              {isComplete ? 'ALL REQUIRED SUPPLIED' : `${missingRequiredFields.length} MISSING`}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {requiredFieldsDef.map(field => {
              const val = formData[field.key as keyof typeof formData];
              const isFilled = val && String(val).trim() !== '';

              return (
                <div key={field.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <label className="font-semibold">{field.label}</label>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                      isFilled
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {isFilled ? 'PROVIDED' : 'MISSING — USER INPUT REQUIRED'}
                    </span>
                  </div>

                  {field.key === 'company_size_range' ? (
                    <select
                      value={formData.company_size_range}
                      onChange={e => setFormData({ ...formData, company_size_range: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                    >
                      <option value="">-- Select Company Size --</option>
                      <option value="1-10 Employees">1-10 Employees</option>
                      <option value="11-50 Employees">11-50 Employees</option>
                      <option value="51-200 Employees">51-200 Employees</option>
                      <option value="201-500 Employees">201-500 Employees</option>
                      <option value="500+ Employees">500+ Employees</option>
                    </select>
                  ) : (
                    <input
                      type={field.key.includes('email') ? 'email' : field.key.includes('phone') ? 'tel' : 'text'}
                      value={formData[field.key as keyof typeof formData]}
                      onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                      className={`w-full bg-slate-900 border rounded-xl p-2.5 text-white font-mono ${
                        isFilled ? 'border-slate-800' : 'border-rose-500/40 bg-rose-950/10'
                      }`}
                      placeholder={`Enter ${field.label}...`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION B: OPTIONAL FIELDS */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
              <Tag className="w-4 h-4" />
              B. OPTIONAL FIELDS ({optionalFieldsDef.length - missingOptionalFields.length} / {optionalFieldsDef.length} Provided)
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
              OPTIONAL PREPARATION
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {optionalFieldsDef.map(field => {
              const val = formData[field.key as keyof typeof formData];
              const isFilled = val && String(val).trim() !== '';

              return (
                <div key={field.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <label className="font-semibold">{field.label}</label>
                    <span className="text-[9px] font-mono text-slate-400">
                      {isFilled ? 'PROVIDED' : 'OPTIONAL'}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={formData[field.key as keyof typeof formData]}
                    onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                    placeholder={`Enter ${field.label} (Optional)...`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION C: SYSTEM-DERIVED PARAMETERS */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider font-mono">
              <Lock className="w-4 h-4" />
              C. SYSTEM-DERIVED METADATA (READ-ONLY)
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300">
              AUTHORITATIVE CONTEXT
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Target Vendor</div>
              <div className="font-bold text-white mt-0.5">Datadog Inc.</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Program Track</div>
              <div className="font-bold text-white mt-0.5">DPN Solution Provider</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Official Portal URL</div>
              <a 
                href="https://partners.datadoghq.com" 
                target="_blank" 
                rel="noreferrer"
                className="font-bold text-emerald-400 hover:underline mt-0.5 block truncate"
              >
                partners.datadoghq.com ↗
              </a>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Partner Recruitment Stage</div>
              <div className="font-bold text-amber-400 mt-0.5">{currentStage}</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Cryptographic Reference</div>
              <div className="font-bold text-slate-300 mt-0.5">NXG-GATE-2026-DPN</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Data Mode</div>
              <div className="font-bold text-emerald-400 mt-0.5">{dataMode}</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Tenant Context</div>
              <div className="font-bold text-slate-300 mt-0.5">{partner?.tenantId || 'TENANT_MASTER'}</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <div className="text-[10px] text-slate-400">Last Gate Update</div>
              <div className="font-bold text-slate-400 mt-0.5 truncate">
                {gateData.updated_at ? new Date(gateData.updated_at).toLocaleTimeString() : 'Not yet saved'}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION D: NOT PROVIDED SUMMARY */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-400 uppercase tracking-wider font-mono">
              <AlertTriangle className="w-4 h-4" />
              D. NOT PROVIDED SUMMARY ({missingRequiredFields.length} Required / {missingOptionalFields.length} Optional Remaining)
            </div>
          </div>

          {missingRequiredFields.length === 0 ? (
            <div className="text-xs text-emerald-400 font-mono flex items-center gap-2 p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
              Zero required fields missing! Application is READY FOR USER REVIEW.
            </div>
          ) : (
            <div className="space-y-2 text-xs font-mono">
              <div className="text-rose-400 font-semibold">Required Fields Needed Before Official Submission:</div>
              <div className="flex flex-wrap gap-2">
                {missingRequiredFields.map(f => (
                  <span key={f.key} className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-lg text-[11px] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                    {f.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </form>

      {/* SUBMISSION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-400" />
                Confirm Official Datadog DPN Application
              </h3>
              <button onClick={() => setShowSubmitModal(false)} className="text-slate-400 hover:text-white text-xs">✕ Close</button>
            </div>

            <p className="text-xs text-slate-300">
              By logging this submission, you confirm that an official partner application was submitted to Datadog via <span className="text-emerald-400 font-mono">partners.datadoghq.com</span>. The partner stage will move from <span className="text-amber-400 font-mono font-bold">PROSPECT</span> to <span className="text-emerald-400 font-mono font-bold">CONTACTED</span>.
            </p>

            <form onSubmit={handleConfirmSubmission} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Authoritative Submission Confirmation ID / Portal Reference <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={submissionConfirmationId}
                  onChange={e => setSubmissionConfirmationId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  placeholder="e.g. DPN-APP-2026-90412 or Portal Ref ID"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Evidence Proof URL / Screen Reference (Optional)
                </label>
                <input
                  type="text"
                  value={evidenceUrl}
                  onChange={e => setEvidenceUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                  placeholder="https://partners.datadoghq.com/confirmation/..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-emerald-500/20"
                >
                  {submitting ? 'Logging Submission...' : 'Confirm Real Submission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
