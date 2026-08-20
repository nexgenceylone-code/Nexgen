import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  PlusCircle, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Globe, 
  Building2, 
  ExternalLink,
  RefreshCw,
  Filter,
  Award
} from 'lucide-react';
import { DataEnvironmentMode } from '../../types';
import { AutoCommercialIntelligenceEngine, RealB2BLead, LeadSourceProvider } from '../../lib/autoCommercialIntelligenceEngine';
import { RealityTruthEngine } from '../../lib/realityTruthEngine';
import { RealityBadge } from './RealityBadge';

interface RealLeadAcquisitionSectionProps {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  leadSummary?: any;
  onRefreshData?: () => void;
}

export const RealLeadAcquisitionSection: React.FC<RealLeadAcquisitionSectionProps> = ({
  tenantId,
  dataMode,
  leadSummary,
  onRefreshData
}) => {
  const [leads, setLeads] = useState<RealB2BLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterSource, setFilterSource] = useState<string>('ALL');
  
  // New Lead Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [newProvider, setNewProvider] = useState<LeadSourceProvider>('MANUAL_VERIFIED_IMPORT');
  const [newContactName, setNewContactName] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newRevenueRange, setNewRevenueRange] = useState('$1M - $10M');

  useEffect(() => {
    loadLeads();
  }, [tenantId, dataMode]);

  const loadLeads = () => {
    try {
      const allLeads = AutoCommercialIntelligenceEngine.getRealB2BLeads(tenantId, dataMode);
      setLeads(allLeads);
    } catch (err) {
      console.error('Error loading real B2B leads:', err);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newDomain.trim() || !newSourceUrl.trim()) return;

    setLoading(true);
    try {
      AutoCommercialIntelligenceEngine.ingestRealB2BLead({
        tenantId,
        dataMode,
        companyName: newCompany.trim(),
        companyDomain: newDomain.trim(),
        sourceUrl: newSourceUrl.trim(),
        sourceProvider: newProvider,
        contactName: newContactName.trim() || undefined,
        contactEmail: newContactEmail.trim() || undefined,
        estimatedRevenueRange: newRevenueRange
      });

      setShowAddModal(false);
      setNewCompany('');
      setNewDomain('');
      setNewSourceUrl('');
      setNewContactName('');
      setNewContactEmail('');
      loadLeads();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error('Error ingesting B2B lead:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLeads = leads.filter(l => {
    if (filterSource !== 'ALL' && l.sourceProvider !== filterSource) return false;
    return true;
  });

  return (
    <div className="space-y-6" id="real-lead-acquisition-container">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded text-[10px] font-mono font-bold tracking-wider">
                CONTROLLED ACQUISITION & IMPORT
              </span>
              <RealityBadge status={dataMode === 'LIVE' ? 'LIVE_VERIFIED' : 'DEMO'} size="sm" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-400" />
              Real B2B Lead Acquisition & Qualification
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Deterministic source verification • 11-Factor match scoring • Clean referral attribution protection
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/30"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Import Verified B2B Lead</span>
            </button>
            <button
              onClick={loadLeads}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-all"
              title="Refresh Leads"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lead Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">Total Leads</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">{leads.length}</div>
          </div>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">11-Factor Qualified</div>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
              {leads.filter(l => l.qualificationStatus === 'QUALIFIED').length}
            </div>
          </div>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">Attribution Protected</div>
            <div className="text-xl font-bold font-mono text-blue-400 mt-0.5">
              {leads.filter(l => l.attributionStatus === 'ATTRIBUTION_CLEAN').length}
            </div>
          </div>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <div className="text-[11px] text-slate-400">High Confidence</div>
            <div className="text-xl font-bold font-mono text-indigo-300 mt-0.5">
              {leads.filter(l => l.confidence === 'HIGH').length}
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Leads Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Filter Source:</span>
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Sources ({leads.length})</option>
              <option value="MANUAL_VERIFIED_IMPORT">Manual Verified Import</option>
              <option value="LINKEDIN">LinkedIn B2B</option>
              <option value="APOLLO">Apollo.io</option>
              <option value="HUNTER">Hunter.io</option>
              <option value="OFFICIAL_PARTNER_PORTAL">Official Partner Portal</option>
              <option value="GEMINI_SEARCH_DISCOVERY">Gemini Search Discovery</option>
            </select>
          </div>

          <span className="text-xs text-slate-400">
            Showing {filteredLeads.length} of {leads.length} verified records
          </span>
        </div>

        {/* Lead Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="pb-3 px-2">Company & Domain</th>
                <th className="pb-3 px-2">Source Provider</th>
                <th className="pb-3 px-2">Reality Status</th>
                <th className="pb-3 px-2">11-Factor Match</th>
                <th className="pb-3 px-2">Attribution</th>
                <th className="pb-3 px-2 text-right">Revenue Range</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No leads found matching criteria. Click "Import Verified B2B Lead" to add records.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const reality = RealityTruthEngine.classifyRecord({
                    id: lead.leadId,
                    tenantId: lead.tenantId,
                    dataEnvironmentMode: lead.dataMode,
                    companyDomain: lead.companyDomain,
                    sourceUrl: lead.sourceUrl
                  });
                  return (
                    <tr key={lead.leadId} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-2">
                        <div className="font-bold text-white text-xs">{lead.companyName}</div>
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                          <Globe className="w-3 h-3 text-slate-500" />
                          <span>{lead.companyDomain}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-mono text-[10px]">
                          {lead.sourceProvider}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <RealityBadge status={reality.realityStatus} size="sm" />
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-mono font-bold text-emerald-400">{lead.matchScore}/100</span>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          lead.attributionStatus === 'ATTRIBUTION_CLEAN'
                            ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                        }`}>
                          {lead.attributionStatus}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-bold text-slate-200">
                        {lead.estimatedRevenueRange || 'N/A'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-400" />
                Import Verified B2B Lead
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕ ESC
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="E.g., Global Enterprise Logistics Corp"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Company Domain *</label>
                  <input
                    type="text"
                    required
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="logistics-corp.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Source Provider *</label>
                  <select
                    value={newProvider}
                    onChange={(e) => setNewProvider(e.target.value as LeadSourceProvider)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="MANUAL_VERIFIED_IMPORT">Manual Verified Import</option>
                    <option value="LINKEDIN">LinkedIn B2B</option>
                    <option value="APOLLO">Apollo.io</option>
                    <option value="HUNTER">Hunter.io</option>
                    <option value="OFFICIAL_PARTNER_PORTAL">Official Partner Portal</option>
                    <option value="GEMINI_SEARCH_DISCOVERY">Gemini Search Discovery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Official Evidence / Profile URL *</label>
                <input
                  type="url"
                  required
                  value={newSourceUrl}
                  onChange={(e) => setNewSourceUrl(e.target.value)}
                  placeholder="https://www.linkedin.com/company/..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Contact Name</label>
                  <input
                    type="text"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    placeholder="Sarah Jenkins (VP Procurement)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Estimated Revenue Range</label>
                  <input
                    type="text"
                    value={newRevenueRange}
                    onChange={(e) => setNewRevenueRange(e.target.value)}
                    placeholder="$1M - $10M"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30"
                >
                  {loading ? 'Validating...' : 'Ingest & Verify Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
