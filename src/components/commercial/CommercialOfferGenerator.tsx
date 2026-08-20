import React, { useState } from 'react';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  Send, 
  ShieldAlert, 
  DollarSign, 
  Sparkles, 
  Building2, 
  Check, 
  AlertCircle, 
  ArrowRight,
  Printer,
  Copy,
  CreditCard
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { RealityBadge } from './RealityBadge';

interface CommercialOfferGeneratorProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  initialCompany?: string;
  initialProblem?: string;
  onSendToAuthorization?: (offer: any) => void;
  onCreatePaymentRequest?: (offer: any) => void;
}

export const CommercialOfferGenerator: React.FC<CommercialOfferGeneratorProps> = ({
  tenantId,
  dataMode,
  initialCompany = 'Apex Logistics Ltd',
  initialProblem = 'High volume of inbound WhatsApp & email inquiries requiring manual qualification and delayed response times.',
  onSendToAuthorization,
  onCreatePaymentRequest
}) => {
  const [customerCompany, setCustomerCompany] = useState(initialCompany);
  const [verifiedProblem, setVerifiedProblem] = useState(initialProblem);
  const [selectedService, setSelectedService] = useState('NEXGEN AI Business Automation Setup');
  const [setupPrice, setSetupPrice] = useState('199');
  const [monthlySupport, setMonthlySupport] = useState('49');
  const [timeline, setTimeline] = useState('24 to 48 Hours');
  const [paymentTerms, setPaymentTerms] = useState('100% Upfront via Stripe or PayPal Secure Gateway');
  
  const [generatedOffer, setGeneratedOffer] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  // Deliverables checklist with capabilities mapping
  const deliverables = [
    { title: 'AI Customer Inquiry Assistant', capability: 'IMPLEMENTED', desc: 'Autonomous 24/7 AI responder for website & chat inquiries.' },
    { title: 'Multi-Channel Lead Capture Workflow', capability: 'CONFIGURABLE', desc: 'Webform, Facebook, & WhatsApp lead ingest pipeline.' },
    { title: 'Automatic Lead Recording & CRM Log', capability: 'IMPLEMENTED', desc: 'Instant DB recording & lead attribution tagging.' },
    { title: 'Customer Inquiry Classification', capability: 'IMPLEMENTED', desc: 'Intent scoring, urgency detection, and RFQ tagging.' },
    { title: 'Follow-Up Workflow Automation', capability: 'CONFIGURABLE', desc: 'Automated 24h & 48h email/SMS reminder sequence.' },
    { title: 'Basic Business Dashboard', capability: 'IMPLEMENTED', desc: 'Real-time inquiry metrics, lead counts, and deal stages.' },
    { title: 'AI-Assisted FAQ & Response System', capability: 'IMPLEMENTED', desc: 'Domain-trained knowledge base for instant accurate replies.' },
    { title: 'Initial Configuration & Testing', capability: 'CONFIGURABLE', desc: 'Zero-downtime integration setup & live end-to-end test.' },
    { title: 'Short Post-Deployment Support Period', capability: 'CONFIGURABLE', desc: '14 days dedicated technical monitoring and tuning.' }
  ];

  const handleGenerateOffer = () => {
    const offer = {
      offerId: `OFFER-NEX-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      customerCompany,
      verifiedProblem,
      selectedService,
      deliverables,
      timeline,
      setupPrice: `$${setupPrice} USD`,
      monthlySupport: `$${monthlySupport} USD/month (Optional)`,
      paymentTerms,
      status: 'PROPOSED — AWAITING CUSTOMER ACCEPTANCE',
      priceState: 'PROPOSED_PRICE — NOT CUSTOMER_ACCEPTED',
      executiveSummary: `NEXGEN MATRIX™ proposes a high-efficiency B2B AI Automation Setup for ${customerCompany} to eliminate customer response latency and automate lead capture with zero human overhead.`,
      customerResponsibilities: 'Provide domain FAQ documentation, approve lead routing rules, and provide API access credentials where required.',
      assumptionsExclusions: 'Standard setup includes up to 500 inquiries/month. Custom API integrations beyond standard webhooks subject to scope extension.',
      nextStep: 'Human operator authorizes outreach dispatch. Upon customer acceptance, payment request checkout link is created.'
    };

    setGeneratedOffer(offer);
    setAuthorized(false);
  };

  const handleCopyOffer = () => {
    if (!generatedOffer) return;
    const text = `
====================================================
NEXGEN MATRIX™ COMMERCIAL OFFER — B2B PROPOSAL
====================================================
Offer Reference: ${generatedOffer.offerId}
Date: ${new Date().toLocaleDateString()}
Status: ${generatedOffer.status}

1. CLIENT
Company: ${generatedOffer.customerCompany}
Verified Business Problem: ${generatedOffer.verifiedProblem}

2. PROPOSED SERVICE
Service: ${generatedOffer.selectedService}
Implementation Timeline: ${generatedOffer.timeline}

3. CORE DELIVERABLES
${generatedOffer.deliverables.map((d: any, idx: number) => `  [${idx+1}] ${d.title} (${d.capability}) - ${d.desc}`).join('\n')}

4. PRICING & TERMS
Setup Fee: ${generatedOffer.setupPrice} (${generatedOffer.priceState})
Ongoing Support: ${generatedOffer.monthlySupport}
Payment Terms: ${generatedOffer.paymentTerms}

5. NEXT STEP
${generatedOffer.nextStep}
====================================================
`.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-extrabold text-white">Commercial Offer Generator</h3>
            <RealityBadge status="PROPOSED" size="sm" />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Create professional, zero-fabrication B2B proposals for NEXGEN AI Business Automation Setup.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl">
            Target: $149–$299 First Sale
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Configuration Panel */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
            <Building2 className="w-4 h-4" /> Proposal Inputs
          </h4>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Target Customer Company</label>
            <input
              type="text"
              value={customerCompany}
              onChange={(e) => setCustomerCompany(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              placeholder="e.g. Apex Logistics Ltd"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Verified Business Problem</label>
            <textarea
              rows={3}
              value={verifiedProblem}
              onChange={(e) => setVerifiedProblem(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              placeholder="Describe customer pain point..."
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Service Package</label>
            <input
              type="text"
              value={selectedService}
              disabled
              className="w-full bg-slate-950 border border-slate-800/50 rounded-xl px-3 py-2 text-xs text-indigo-300 font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Setup Fee ($ USD)</label>
              <input
                type="number"
                value={setupPrice}
                onChange={(e) => setSetupPrice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Monthly Support ($ USD)</label>
              <input
                type="number"
                value={monthlySupport}
                onChange={(e) => setMonthlySupport(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Implementation Timeline</label>
            <input
              type="text"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Payment Terms</label>
            <input
              type="text"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerateOffer}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Generate Commercial Offer
          </button>
        </div>

        {/* Generated Proposal Output Preview */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          {!generatedOffer ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-3">
              <FileText className="w-12 h-12 text-slate-700" />
              <p className="text-xs">Configure proposal parameters on the left and click "Generate Commercial Offer" to preview document.</p>
            </div>
          ) : (
            <div className="space-y-6 text-slate-300">
              {/* Proposal Document Header */}
              <div className="pb-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">
                    NEXGEN B2B Commercial Proposal • {generatedOffer.offerId}
                  </span>
                  <h3 className="text-base font-extrabold text-white mt-1">{generatedOffer.selectedService}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono uppercase">
                    PROPOSED — AWAITING ACCEPTANCE
                  </span>
                </div>
              </div>

              {/* Executive Summary & Client Target */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-indigo-400" /> Client: {generatedOffer.customerCompany}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{generatedOffer.executiveSummary}</p>
                <div className="text-[11px] text-amber-300/80 bg-amber-950/30 p-2 rounded border border-amber-500/20 font-mono mt-2">
                  <strong>Verified Problem:</strong> {generatedOffer.verifiedProblem}
                </div>
              </div>

              {/* Deliverables Matrix */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Core Deliverables & Capability Status</h4>
                <div className="grid grid-cols-1 gap-2">
                  {generatedOffer.deliverables.map((d: any, idx: number) => (
                    <div key={idx} className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-lg flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-semibold text-slate-200">{d.title}</span>
                        <p className="text-[10px] text-slate-400">{d.desc}</p>
                      </div>
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                        d.capability === 'IMPLEMENTED' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                          : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                      }`}>
                        {d.capability}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing & Terms */}
              <div className="p-4 bg-slate-950 rounded-xl border border-indigo-500/20 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-white border-b border-slate-800 pb-2">
                  <span>Investment Summary</span>
                  <span className="text-indigo-400 font-mono">{generatedOffer.priceState}</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Setup & Integration</span>
                    <span className="text-lg font-extrabold text-white font-mono">{generatedOffer.setupPrice}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Optional Support</span>
                    <span className="text-sm font-bold text-slate-300 font-mono">{generatedOffer.monthlySupport}</span>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 pt-2 border-t border-slate-800/60">
                  <strong>Payment Terms:</strong> {generatedOffer.paymentTerms}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleCopyOffer}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-700"
                >
                  <Copy className="w-3.5 h-3.5" /> {copied ? 'Copied to Clipboard!' : 'Copy Proposal Text'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthorized(true);
                    if (onSendToAuthorization) onSendToAuthorization(generatedOffer);
                  }}
                  disabled={authorized}
                  className={`flex-1 py-2.5 font-bold text-xs uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                    authorized 
                      ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 cursor-default'
                      : 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/20'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> {authorized ? 'Sent to Authorization Gate' : 'Submit to Authorization Gate'}
                </button>

                {onCreatePaymentRequest && (
                  <button
                    type="button"
                    onClick={() => onCreatePaymentRequest(generatedOffer)}
                    className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/20"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Payment Request
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
