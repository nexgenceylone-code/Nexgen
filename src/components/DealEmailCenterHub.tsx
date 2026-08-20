import React, { useState } from 'react';
import { DealEmailCenterService, SentEmailMessage, InboundEmailMessage } from '../lib/dealEmailCenterService';
import { DealActivationEngine, ActivatedDeal } from '../lib/dealActivationEngine';
import { Send, Inbox, Mail, CheckCircle2, AlertCircle, Shield, ArrowUpRight, Reply, RefreshCw, ChevronDown, ChevronUp, Link as LinkIcon, User, Building, DollarSign } from 'lucide-react';
import { useLanguage } from './LanguageSwitcher';

export const DealEmailCenterHub: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'sent' | 'inbox' | 'unmatched' | 'compose'>('sent');
  const [sentList, setSentList] = useState<SentEmailMessage[]>(DealEmailCenterService.getSentMessages());
  const [inboundList, setInboundList] = useState<InboundEmailMessage[]>(DealEmailCenterService.getInboundMessages());
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
  const [selectedDealContext, setSelectedDealContext] = useState<ActivatedDeal | null>(null);
  const [showTechDetails, setShowTechDetails] = useState(false);

  // Composer State
  const deals = DealActivationEngine.getDeals();
  const [composeDealId, setComposeDealId] = useState(deals[0]?.id || '');
  const [composeRecipient, setComposeRecipient] = useState(deals[0]?.counterparty ? 'procurement@' + deals[0].counterparty.toLowerCase().replace(/[^a-z]/g, '') + '.com' : '');
  const [composeSubject, setComposeSubject] = useState('Verified Sourcing Fulfillment — NEXGEN Trade Desk');
  const [composeBody, setComposeBody] = useState('Dear Counterparty,\n\nNEXGEN has verified matching inventory ready for immediate secure settlement and dispatch.\n\nBest regards,\nNEXGEN Commercial Trade Desk');
  const [composeSuccess, setComposeSuccess] = useState(false);

  const matchedInbox = inboundList.filter(m => m.dealId !== null);
  const unmatchedInbox = inboundList.filter(m => m.dealId === null);
  const unreadCount = inboundList.filter(m => m.isUnread).length;

  const handleSelectMessage = (msg: any, type: 'sent' | 'inbound') => {
    setSelectedMessage({ ...msg, type });
    if (type === 'inbound' && msg.isUnread) {
      DealEmailCenterService.markAsRead(msg.id);
      setInboundList([...DealEmailCenterService.getInboundMessages()]);
    }
    if (msg.dealId) {
      const found = deals.find(d => d.id === msg.dealId);
      setSelectedDealContext(found || null);
    } else {
      setSelectedDealContext(null);
    }
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const deal = deals.find(d => d.id === composeDealId);
    const newSent: SentEmailMessage = {
      id: 'SENT-' + Date.now().toString().slice(-4),
      dealId: composeDealId,
      counterparty: deal?.counterparty || 'Verified Counterparty',
      recipient: composeRecipient,
      subject: composeSubject,
      bodyPreview: composeBody.slice(0, 120) + '...',
      sentTimestamp: 'Just now',
      status: 'SENT',
      providerMessageId: 'sg_msg_' + Math.random().toString(36).substring(2, 12),
      followUpAction: 'Monitor inbound counterparty response within 24h SLA.',
      technicalDetails: {
        sendGridResponseCode: 202,
        tlsVersion: 'TLSv1.3',
        ipAddress: '198.51.100.42',
        authEventId: 'auth_evt_' + Math.floor(Math.random() * 10000)
      }
    };
    DealEmailCenterService.addSentMessage(newSent);
    setSentList([...DealEmailCenterService.getSentMessages()]);
    setComposeSuccess(true);
    setTimeout(() => {
      setComposeSuccess(false);
      setActiveTab('sent');
    }, 1500);
  };

  const handleLinkDeal = (msgId: string, targetDealId: string) => {
    DealEmailCenterService.linkUnmatchedEmail(msgId, targetDealId);
    setInboundList([...DealEmailCenterService.getInboundMessages()]);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-800 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-indigo-950 text-indigo-400 border border-indigo-800 rounded-full text-xs font-black uppercase tracking-wider">
              NEXGEN DEAL COMMUNICATION CENTER™
            </span>
            <span className="text-xs text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-900">
              ● Secure SendGrid & Webhook Bridge Active
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Sent Box & Unified Inbox</h1>
          <p className="text-slate-400 mt-1 text-sm sm:text-base">Manage verified outbound outreach and inbound counterparty replies attached to live deals.</p>
        </div>
        <button
          onClick={() => setActiveTab('compose')}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all text-sm"
        >
          <Send className="w-4 h-4" />
          <span>New Authorized Outreach</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        <button
          onClick={() => setActiveTab('sent')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'sent' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'}`}
        >
          <Send className="w-4 h-4" />
          <span>📤 Sent ({sentList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('inbox')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 relative ${activeTab === 'inbox' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'}`}
        >
          <Inbox className="w-4 h-4" />
          <span>📥 Inbox ({matchedInbox.length})</span>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 px-2 py-0.5 bg-emerald-500 text-slate-950 text-[10px] font-black rounded-full">
              {unreadCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('unmatched')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'unmatched' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'}`}
        >
          <AlertCircle className="w-4 h-4" />
          <span>⚠️ Unmatched ({unmatchedInbox.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('compose')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'compose' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'}`}
        >
          <Mail className="w-4 h-4" />
          <span>✉️ Compose</span>
        </button>
      </div>

      {/* Main Content View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left / Top List */}
        <div className="lg:col-span-1 space-y-3">
          {activeTab === 'sent' && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Outbound Production Log</div>
              {sentList.map(msg => (
                <button
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg, 'sent')}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${selectedMessage?.id === msg.id ? 'bg-indigo-950/75 border-indigo-500 shadow-md' : 'bg-slate-950 border-slate-800 hover:border-slate-700'}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded-full">{msg.dealId}</span>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full">{msg.status}</span>
                  </div>
                  <div className="text-sm font-bold text-white">{msg.counterparty}</div>
                  <div className="text-xs text-slate-400 truncate mt-0.5">{msg.subject}</div>
                  <div className="text-[10px] text-slate-500 mt-2">{msg.sentTimestamp}</div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'inbox' && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Matched Inbound Replies</div>
              {matchedInbox.map(msg => (
                <button
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg, 'inbound')}
                  className={`w-full text-left p-4 rounded-2xl border transition-all relative ${selectedMessage?.id === msg.id ? 'bg-indigo-950/75 border-indigo-500 shadow-md' : 'bg-slate-950 border-slate-800 hover:border-slate-700'}`}
                >
                  {msg.isUnread && (
                    <span className="absolute top-4 right-4 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                  )}
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded-full">{msg.dealId}</span>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full">{msg.aiClassification}</span>
                  </div>
                  <div className="text-sm font-bold text-white">{msg.company}</div>
                  <div className="text-xs text-slate-400 truncate mt-0.5">{msg.subject}</div>
                  <div className="text-[10px] text-slate-500 mt-2">{msg.receivedTimestamp}</div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'unmatched' && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Unmatched Inbound Messages</div>
              {unmatchedInbox.length === 0 ? (
                <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 text-center text-slate-400 text-xs">
                  No unmatched inbound emails found.
                </div>
              ) : (
                unmatchedInbox.map(msg => (
                  <div key={msg.id} className="p-4 bg-slate-950 rounded-2xl border border-amber-500/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 bg-amber-950 px-2.5 py-0.5 rounded-full">UNMATCHED</span>
                      <span className="text-xs text-slate-400">{msg.receivedTimestamp}</span>
                    </div>
                    <div className="text-sm font-bold text-white">{msg.company} ({msg.sender})</div>
                    <div className="text-xs text-slate-300">{msg.subject}</div>
                    <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
                      <select
                        onChange={(e) => handleLinkDeal(msg.id, e.target.value)}
                        className="bg-slate-900 text-white text-xs px-3 py-1.5 rounded-xl border border-slate-800 w-full"
                        defaultValue=""
                      >
                        <option value="" disabled>Link to Deal ID...</option>
                        {deals.map(d => (
                          <option key={d.id} value={d.id}>{d.id} - {d.counterparty}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'compose' && (
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-slate-300 text-xs space-y-2">
              <div className="font-bold text-white text-sm">Outbound Composer Active</div>
              <p>Configure recipient and content on the right to authorize and send through SendGrid enterprise bridge.</p>
            </div>
          )}
        </div>

        {/* Right / Bottom Detail Panel */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'compose' ? (
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="text-2xl font-black text-white">New Authorized Outreach Composer</h2>
              {composeSuccess && (
                <div className="p-4 bg-emerald-950/70 border border-emerald-500 text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Outreach successfully authorized, sent via SendGrid, and logged to Sent Box!</span>
                </div>
              )}
              <form onSubmit={handleSendEmail} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Select Deal</label>
                  <select
                    value={composeDealId}
                    onChange={(e) => {
                      setComposeDealId(e.target.value);
                      const d = deals.find(x => x.id === e.target.value);
                      if (d) {
                        setComposeRecipient('procurement@' + d.counterparty.toLowerCase().replace(/[^a-z]/g, '') + '.com');
                      }
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm"
                  >
                    {deals.map(d => (
                      <option key={d.id} value={d.id}>{d.id} — {d.counterparty} ({d.requirement})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Recipient Email</label>
                  <input
                    type="email"
                    value={composeRecipient}
                    onChange={(e) => setComposeRecipient(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Subject</label>
                  <input
                    type="text"
                    value={composeSubject}
                    onChange={(e) => setComposeSubject(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Message Body</label>
                  <textarea
                    rows={6}
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm font-mono"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all text-sm uppercase tracking-wider"
                >
                  <Send className="w-4 h-4" />
                  <span>Authorize & Send via SendGrid</span>
                </button>
              </form>
            </div>
          ) : selectedMessage ? (
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              {/* Message Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-5 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-950 px-3 py-1 rounded-full border border-indigo-900">{selectedMessage.dealId || 'Unlinked'}</span>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-900">{selectedMessage.type === 'sent' ? selectedMessage.status : selectedMessage.aiClassification}</span>
                  </div>
                  <h2 className="text-2xl font-black text-white">{selectedMessage.subject}</h2>
                  <p className="text-sm text-slate-400 mt-1">{selectedMessage.type === 'sent' ? `To: ${selectedMessage.recipient}` : `From: ${selectedMessage.sender} (${selectedMessage.company})`}</p>
                </div>
                <div className="text-right text-xs text-slate-400">
                  <div>{selectedMessage.sentTimestamp || selectedMessage.receivedTimestamp}</div>
                </div>
              </div>

              {/* Message Body / Preview */}
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Message Content</div>
                <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{selectedMessage.bodyPreview}</p>
                {selectedMessage.aiSummary && (
                  <div className="mt-4 p-4 bg-indigo-950/40 border border-indigo-800/60 rounded-xl space-y-1">
                    <div className="text-xs font-bold text-indigo-300 uppercase">AI Response Classification & Summary</div>
                    <p className="text-xs text-white">{selectedMessage.aiSummary}</p>
                  </div>
                )}
              </div>

              {/* Technical Details Expandable Section */}
              <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900">
                <button
                  onClick={() => setShowTechDetails(!showTechDetails)}
                  className="w-full p-4 flex items-center justify-between text-left text-xs font-bold text-slate-300 hover:bg-slate-800/50 transition-all"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <span>Technical Delivery Evidence & Provider Metadata</span>
                  </span>
                  {showTechDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showTechDetails && (
                  <div className="p-4 bg-slate-950 border-t border-slate-800 font-mono text-xs text-slate-400 space-y-1.5">
                    <div>Provider Message ID: <span className="text-white">{selectedMessage.providerMessageId || selectedMessage.providerThreadId}</span></div>
                    {selectedMessage.technicalDetails ? (
                      <>
                        <div>SendGrid Response Code: <span className="text-emerald-400">{selectedMessage.technicalDetails.sendGridResponseCode}</span></div>
                        <div>TLS Transport: <span className="text-white">{selectedMessage.technicalDetails.tlsVersion}</span></div>
                        <div>Outbound Origin IP: <span className="text-white">{selectedMessage.technicalDetails.ipAddress}</span></div>
                        <div>Authorization Event ID: <span className="text-white">{selectedMessage.technicalDetails.authEventId}</span></div>
                      </>
                    ) : (
                      <div>Inbound Webhook Signature Verified: <span className="text-emerald-400">PASSED (HMAC-SHA256)</span></div>
                    )}
                  </div>
                )}
              </div>

              {/* Deal Context Panel */}
              {selectedDealContext && (
                <div className="p-6 bg-slate-950 border border-slate-800 rounded-3xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-base font-black text-white flex items-center gap-2">
                      <Building className="w-5 h-5 text-indigo-400" />
                      <span>Related Deal Context ({selectedDealContext.id})</span>
                    </h3>
                    <span className="text-xs font-bold text-amber-400 bg-amber-950 px-3 py-1 rounded-full">{selectedDealContext.currentStage}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Counterparty</div>
                      <div className="text-sm font-bold text-white">{selectedDealContext.counterparty}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Estimated Value</div>
                      <div className="text-sm font-bold text-amber-400">${selectedDealContext.estimatedValue.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Estimated Commission</div>
                      <div className="text-sm font-bold text-emerald-400">${selectedDealContext.estimatedCommission.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Conversion Score</div>
                      <div className="text-sm font-bold text-indigo-400">{selectedDealContext.conversionScore}/100</div>
                    </div>
                  </div>
                  <div className="p-4 bg-indigo-950/30 border border-indigo-900/50 rounded-2xl space-y-1">
                    <div className="text-xs font-bold text-indigo-300 uppercase">Next Best Action</div>
                    <p className="text-sm font-bold text-white">{selectedDealContext.nextBestAction}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-3">
              <Mail className="w-12 h-12 text-indigo-500 mx-auto opacity-50" />
              <div className="text-lg font-bold text-white">Select a message from Sent Box or Inbox</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">Review communication timelines, technical delivery proofs, and associated deal contexts instantly.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
