import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Briefcase, Target, DollarSign, Key, ShieldCheck, Database, Settings, Globe, Award, Activity, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import { useLanguage } from '../LanguageSwitcher';

const ModuleCard = ({ icon: Icon, title, description, path, status, badge }: any) => {
    const navigate = useNavigate();
    return (
        <button 
            onClick={() => navigate(path)}
            className="p-6 bg-slate-950 border border-slate-800 rounded-2xl hover:border-indigo-500/50 hover:bg-slate-900 transition-all text-left group shadow-lg"
            style={{ minHeight: '160px' }}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-slate-900 rounded-xl group-hover:bg-indigo-950 transition-colors">
                    <Icon className="w-6 h-6 text-indigo-400" />
                </div>
                <div className="flex items-center gap-2">
                    {badge && <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-950/80 px-2.5 py-1 rounded-full border border-indigo-900">{badge}</span>}
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-900">{status}</span>
                </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-indigo-300 transition-colors">{title}</h3>
            <p className="text-sm text-slate-400 line-clamp-2">{description}</p>
        </button>
    );
};

export const NexGenDashboard = () => {
    const { mode } = useWorkspace();
    const navigate = useNavigate();
    const { t } = useLanguage();

    return (
        <div className="space-y-10 pb-12">
            {/* Executive Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-800 pb-6 gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 bg-indigo-950 text-indigo-400 border border-indigo-800 rounded-full text-xs font-black uppercase tracking-wider">
                            {t('dash.title')}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">Global B2B Trade & Brokerage</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">NEXGEN MATRIX™</h1>
                    <p className="text-slate-400 mt-2 text-base sm:text-lg">{t('dash.subtitle')}</p>
                </div>
                <div className="flex items-center gap-4 bg-slate-950 px-5 py-3 rounded-2xl border border-slate-800">
                    <div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase">{t('dash.realityContext')}</div>
                        <div className={`text-sm sm:text-base font-black ${mode === 'LIVE' ? 'text-emerald-400' : 'text-purple-400'}`}>[{mode} VERIFIED DATA]</div>
                    </div>
                    <button 
                        onClick={() => navigate('/registry')}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-1.5"
                        style={{ minHeight: '44px' }}
                    >
                        <span>{t('dash.viewRevenue')}</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </header>

            {/* Global Discovery Status Banner */}
            <section className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="flex h-3 w-3 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                            </span>
                            <h2 className="text-xl font-black text-white uppercase tracking-wide">{t('dash.discoveryWorker')}</h2>
                            <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-900 px-3 py-0.5 rounded-full">● ACTIVE</span>
                        </div>
                        <p className="text-sm text-slate-400">{t('dash.workerDesc')}</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full lg:w-auto">
                        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
                            <div className="text-xs text-slate-400 font-bold uppercase mb-1">{t('dash.liveToday')}</div>
                            <div className="text-2xl font-black text-white">7</div>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
                            <div className="text-xs text-slate-400 font-bold uppercase mb-1">{t('dash.microDealsMetric')}</div>
                            <div className="text-2xl font-black text-indigo-400">4</div>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
                            <div className="text-xs text-slate-400 font-bold uppercase mb-1">{t('dash.pipelineEst')}</div>
                            <div className="text-2xl font-black text-amber-400">$142.5K</div>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
                            <div className="text-xs text-slate-400 font-bold uppercase mb-1">{t('dash.settledRevenue')}</div>
                            <div className="text-2xl font-black text-emerald-400">$0.00</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* AI Revenue Intelligence & Priority Panel */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Zap className="w-5 h-5 text-indigo-400" />
                            {t('dash.aiPriorities')}
                        </h2>
                        <span className="text-xs text-slate-400 font-bold uppercase">Real-Time Scoring</span>
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-between">
                            <div>
                                <div className="text-xs font-bold uppercase text-indigo-400 mb-1">{t('dash.topPriority')}</div>
                                <div className="text-base font-bold text-white">Industrial Machinery RFQ (Europe - Germany)</div>
                                <div className="text-xs text-slate-400 mt-1">Conversion Probability: 88% | Estimated Commission: $12,500</div>
                            </div>
                            <button onClick={() => navigate('/admin')} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase rounded-xl transition-all">
                                {t('dash.openDeal')}
                            </button>
                        </div>
                        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-between">
                            <div>
                                <div className="text-xs font-bold uppercase text-emerald-400 mb-1">{t('dash.readyNegotiation')}</div>
                                <div className="text-base font-bold text-white">Agricultural Bulk Export (Asia-Pacific - Vietnam)</div>
                                <div className="text-xs text-slate-400 mt-1">Reality Truth: LIVE_VERIFIED | Match Score: 94/100</div>
                            </div>
                            <button onClick={() => navigate('/workspace')} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase rounded-xl transition-all">
                                {t('dash.negotiate')}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-emerald-400" />
                            {t('dash.pipelinePath')}
                        </h2>
                        <div className="space-y-3 text-sm text-slate-300">
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Global Discovery (Active)</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Verified Micro Deals</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Human Authorization Gate</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Secure Settlement & Commission</span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 pt-6 border-t border-slate-800 text-xs text-slate-500">
                        *Authoritative revenue increments only upon verified provider settlement.
                    </div>
                </div>
            </section>

            {/* Enterprise Command Modules Grid */}
            <section className="space-y-4">
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">{t('dash.modules')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <ModuleCard icon={Globe} title={t('mod.globalDiscovery')} description={t('mod.globalDiscoveryDesc')} path="/b2b" status="ACTIVE" badge="New" />
                    <ModuleCard icon={Award} title={t('mod.microDeals')} description={t('mod.microDealsDesc')} path="/admin" status="ACTIVE" badge="Priority" />
                    <ModuleCard icon={Briefcase} title={t('mod.dealPipeline')} description={t('mod.dealPipelineDesc')} path="/admin" status="ACTIVE" />
                    <ModuleCard icon={Target} title={t('mod.matches')} description={t('mod.matchesDesc')} path="/workspace" status="ACTIVE" />
                    <ModuleCard icon={Zap} title={t('mod.aiCommander')} description={t('mod.aiCommanderDesc')} path="/trade-platform" status="ACTIVE" />
                    <ModuleCard icon={DollarSign} title={t('mod.revenueCenter')} description={t('mod.revenueCenterDesc')} path="/registry" status="ACTIVE" />
                    <ModuleCard icon={ShieldCheck} title={t('mod.realityTruth')} description={t('mod.realityTruthDesc')} path="/database" status="ACTIVE" />
                    <ModuleCard icon={Key} title={t('mod.appKeyWallet')} description={t('mod.appKeyWalletDesc')} path="/keys" status="ACTIVE" />
                </div>
            </section>
        </div>
    );
};


