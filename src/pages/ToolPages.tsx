import React, { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { ArrowLeft, Key, Shield } from 'lucide-react';
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { CorporateRegistry } from '../components/CorporateRegistry';
import { LegalHub } from '../components/LegalHub';
import { B2BPartnerRegistration } from '../components/B2BPartnerRegistration';
import { APIKeyManagement } from '../components/APIKeyManagement';
import { AppKeyWalletDashboard } from '../components/AppKeyWalletDashboard';
import { AdminDatabaseViewer } from '../components/AdminDatabaseViewer';
import { GigsConsole } from '../components/GigsConsole';
import { WalletPage } from './WalletPage';

export const LayoutWrapper: React.FC<{ children: React.ReactNode, title: string }> = ({ children, title }) => (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full">
        <div className="mb-6 flex items-center gap-4">
            <Link to="/" className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all">
                <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-black text-white uppercase tracking-wider">{title}</h1>
        </div>
        {children}
    </div>
);

export const RegistryPage = () => <LayoutWrapper title="Corporate Legal Hub"><CorporateRegistry /></LayoutWrapper>;
export const LegalPage = () => (
  <LayoutWrapper title="Contract Generation Engine">
    <PayPalScriptProvider options={{ "clientId": import.meta.env.VITE_PAYPAL_CLIENT_ID || "test", currency: "USD" }}>
      <LegalHub />
    </PayPalScriptProvider>
  </LayoutWrapper>
);
export const B2BPage = () => <LayoutWrapper title="B2B Wholesale Matrix"><B2BPartnerRegistration /></LayoutWrapper>;

export const APIPage = () => {
  const [activeTab, setActiveTab] = useState<'wallet' | 'api_keys'>('wallet');

  return (
    <LayoutWrapper title="Credential & Connection Matrix">
      <div className="flex items-center gap-4 mb-6 border-b border-white/5 pb-4">
        <button
          onClick={() => setActiveTab('wallet')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all border cursor-pointer ${
            activeTab === 'wallet'
              ? 'bg-[#121216] text-purple-400 border-purple-500/30'
              : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
          }`}
        >
          <Shield className="w-4 h-4" /> App Key Wallet
        </button>
        <button
          onClick={() => setActiveTab('api_keys')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all border cursor-pointer ${
            activeTab === 'api_keys'
              ? 'bg-[#121216] text-cyan border-cyan/30'
              : 'text-white/40 border-transparent hover:text-white hover:bg-white/5'
          }`}
        >
          <Key className="w-4 h-4" /> System Access Keys
        </button>
      </div>

      {activeTab === 'wallet' ? (
        <AppKeyWalletDashboard onClose={() => {}} />
      ) : (
        <APIKeyManagement />
      )}
    </LayoutWrapper>
  );
};

export const DatabaseViewerPage = () => <LayoutWrapper title="MySQL Data Warehouse Console"><AdminDatabaseViewer /></LayoutWrapper>;
export const GigsPage = () => <LayoutWrapper title="Micro-Deals & Gigs Matrix ($600/day Tracker)"><GigsConsole /></LayoutWrapper>;
export const WalletPageWrapper = () => <LayoutWrapper title="Finance Matrix"><WalletPage /></LayoutWrapper>;
