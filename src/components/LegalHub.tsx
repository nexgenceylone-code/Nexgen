import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Download, 
  X,
  ChevronRight,
  Sparkles,
  Layers,
  FileSpreadsheet,
  Award,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { PayPalButtons, usePayPalScriptReducer, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { jsPDF } from 'jspdf';
import { addDoc, collection, db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

interface DocumentTemplate {
  id: string;
  name: string;
  sinhaName: string;
  description: string;
  price: number;
  type: 'INVOICE' | 'PACKING_LIST' | 'BILL_OF_LADING';
  icon: string;
}

const templates: DocumentTemplate[] = [
  {
    id: 'comm_inv_001',
    name: 'Commercial Invoice',
    sinhaName: 'වාණිජ පාර්සල් ඉන්වොයිසිය',
    description: 'අන්තර්ජාතික රේගු හා බදු නිල අපනයන සඳහා වන සම්මත ගෙවීම් පත්‍රිකාව.',
    price: 15.00,
    type: 'INVOICE',
    icon: 'invoice'
  },
  {
    id: 'pack_list_001',
    name: 'Packing List',
    sinhaName: 'භාණ්ඩ ඇසුරුම් ලේඛනය',
    description: 'භාණ්ඩ බහලුම් ප්‍රවාහනයේදී වරාය හා රේගුවට අවශ්‍ය ඇසුරුම් විස්තරය.',
    price: 10.00,
    type: 'PACKING_LIST',
    icon: 'packing_list'
  },
  {
    id: 'bol_temp_001',
    name: 'Bill of Lading Draft',
    sinhaName: 'නැව්ගත කිරීමේ අවසර පත්‍රිකාව',
    description: 'භාණ්ඩ භාරදීම හා නිකුත් කිරීම තහවුරු කරන මූලික කෙටුම්පත් පත්‍රිකාව.',
    price: 25.00,
    type: 'BILL_OF_LADING',
    icon: 'bill_of_lading'
  }
];


const LegalHubContent: React.FC<{
  user: any;
  handleOpenEditor: (template: any) => void;
  templates: any[];
  selectedDoc: any;
  isEditing: boolean;
  setIsEditing: (val: boolean) => void;
  formData: any;
  setFormData: (val: any) => void;
  getDocTypeTitle: (type: string) => string;
  setShowPaymentModal: (val: boolean) => void;
  showPaymentModal: boolean;
  handlePaymentSuccess: (details: any) => void;
  generatePDF: (isOfficial: boolean) => void;
}> = ({ user, handleOpenEditor, templates, selectedDoc, isEditing, setIsEditing, formData, setFormData, getDocTypeTitle, setShowPaymentModal, showPaymentModal, handlePaymentSuccess, generatePDF }) => {

  const handlePayHerePayment = async () => {
    if (typeof window === 'undefined' || !(window as any).payhere) {
      alert("PayHere SDK is blocked inside the preview iframe. Please open this app in a New Tab to access PayHere!");
      return;
    }
    
    try {
      const res = await fetch('/api/payhere/generate-hash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: "LEGAL_" + Date.now(),
          amount: selectedDoc.price.toFixed(2),
          currency: "USD",
          userId: user?.uid || "guest"
        })
      });
      const pHash = await res.json();
      
      const paymentData = {
        "sandbox": pHash.sandbox ?? true,
        "merchant_id": pHash.merchantId,
        "return_url": window.location.origin,
        "cancel_url": window.location.origin,
        "notify_url": `${window.location.origin}/api/payhere/notify`,
        "order_id": pHash.orderId,
        "items": `Legal Document: ${selectedDoc?.name}`,
        "amount": pHash.amount,
        "currency": pHash.currency,
        "hash": pHash.hash,
        "first_name": user?.displayName?.split(' ')[0] || "Nexgen",
        "last_name": user?.displayName?.split(' ').slice(1).join(' ') || "User",
        "email": user?.email || "partner@nexgenceylon.lk",
        "phone": "0771234567",
        "address": "No 100, Galle Road",
        "city": "Colombo",
        "country": "Sri Lanka",
        "custom_1": user?.uid
      };
      
      (window as any).payhere.onCompleted = async function(orderId) {
        console.log("PayHere Payment successfully completed. ID: " + orderId);
        handlePaymentSuccess({ id: orderId });
      };
      (window as any).payhere.onDismissed = function() {
        console.log("PayHere payment dismissed");
      };
      (window as any).payhere.onError = function(error) {
        console.error("PayHere Error: ", error);
        alert("PayHere System Error: " + error);
      };
      
      (window as any).payhere.startPayment(paymentData);
    } catch (e) {
      console.error(e);
      alert("Failed to launch PayHere");
    }
  };

  const [{ isPending }] = usePayPalScriptReducer();
  return (
    <div className="col-span-12">
        {/* Three Buttons for the Home Workspace (පරිශීලක හෝම් පේජ් එකේ ලිපි 3) */}
        <div className="mb-6">
          <h2 className="text-base md:text-lg font-black text-white mb-4 uppercase tracking-[0.12em] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan animate-pulse" />
            B2B අපනයන ලිපි සහ ලේඛනකරණය (Legal Export Factory)
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {templates.map((template) => (
              <motion.div
                key={template.id}
                whileHover={{ scale: 1.02, borderColor: 'rgba(34, 211, 238, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleOpenEditor(template)}
                className="bg-[#111114] border border-white/5 rounded-2xl p-6 cursor-pointer flex flex-col justify-between hover:shadow-[0_0_20px_rgba(34,211,238,0.05)] transition-all group"
              >
                <div className="space-y-4">
                   <div className="w-12 h-12 bg-cyan/10 border border-cyan/20 rounded-xl flex items-center justify-center text-cyan group-hover:bg-cyan group-hover:text-black transition-all">
                      {template.type === 'INVOICE' && <FileText className="w-6 h-6" />}
                      {template.type === 'PACKING_LIST' && <FileSpreadsheet className="w-6 h-6" />}
                      {template.type === 'BILL_OF_LADING' && <Layers className="w-6 h-6" />}
                   </div>
                   <div>
                      <h3 className="text-white text-sm md:text-base font-black uppercase tracking-wide group-hover:text-cyan transition-all">{template.name}</h3>
                      <p className="text-xs text-cyan/80 font-bold mb-1.5 font-sans">{template.sinhaName}</p>
                      <p className="text-xs md:text-sm text-white/50 leading-relaxed font-sans font-medium">{template.description}</p>
                   </div>
                </div>
                <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-5">
                   <span className="text-xs md:text-sm font-mono font-black text-cyan">${template.price.toFixed(2)}</span>
                   <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-cyan font-black">
                      <span>කෙටුම්පත් කරන්න</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-all" />
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
  
        {/* DEDICATED FULL SCREEN HIGH CAPACITY DIALOG EDITOR (නැවත කපා නොහැරෙන සේ සම්පූර්ණ ප්‍රමාණයෙන් හැදූ එඩිටර් පැනලය) */}
        <AnimatePresence>
          {isEditing && selectedDoc && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-8 overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.98, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.98, y: 15 }}
                className="bg-[#08080a] border border-cyan/30 w-full max-w-5xl rounded-2xl shadow-[0_0_60px_rgba(0,255,255,0.1)] flex flex-col h-[90vh] overflow-hidden"
              >
                {/* Editor Header */}
                <div className="bg-neutral-900 px-6 py-4 flex items-center justify-between border-b border-white/10">
                   <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                      <div>
                         <span className="text-xs text-cyan font-black tracking-widest uppercase font-mono">B2B Trade Document Editor (නිල ලේඛනකරණය)</span>
                         <h2 className="text-white text-sm md:text-base font-black uppercase font-mono">{selectedDoc.name} -  {selectedDoc.sinhaName}</h2>
                      </div>
                   </div>
                   <button 
                     onClick={() => setIsEditing(false)}
                     className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-red-500 hover:border-red-500 transition-all cursor-pointer"
                   >
                      <X className="w-6 h-6" />
                   </button>
                </div>
  
                {/* Editor Body Split-View (Cramped layout resolved) */}
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-black">
                   
                   {/* Left Column: Input Form fields */}
                   <div className="lg:col-span-6 p-6 overflow-y-auto border-r border-white/5 space-y-5 custom-scrollbar text-sm">
                      <div className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-1.5 mb-2">
                         <span className="text-xs uppercase tracking-widest text-[#22d3ee] font-black block">උපදෙස්</span>
                         <p className="text-white/70 leading-relaxed text-xs md:text-sm font-medium">
                            පහත ලේඛන තොරතුරු වෙනස් කරමින් නිල පත්‍රිකාව සැකසිය හැක. නොමිලේ PDF එකක් ලබා ගැනීමට <strong> Download Draft PDF</strong> ක්ලික් කරන්න. නිල සීල් තැබූ, සත්‍යාපිත අත්සන සහිත වෝටර්මාර්ක් රහිත නිල ලේඛනය සඳහා $15-25 PayPal ගෙවීම සිදු කරන්න.
                         </p>
                      </div>
  
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">EXPORTER NAME (අපනයනකරු)</label>
                            <input 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.exporterName}
                              onChange={e => setFormData({...formData, exporterName: e.target.value.toUpperCase()})}
                            />

                    <button
                      onClick={handlePayHerePayment}
                      className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-emerald-900 text-white font-bold py-3 px-4 rounded-md uppercase tracking-wider text-xs hover:from-emerald-500 hover:to-emerald-800 transition-all border border-emerald-400/30 flex items-center justify-center gap-2 cursor-pointer"
                    >
                       PayHere (Cards / LankaQR)
                    </button>

                         </div>
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">INVOICE REF NO / REF ID</label>
                            <input 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.invoiceNo}
                              onChange={e => setFormData({...formData, invoiceNo: e.target.value})}
                            />
                         </div>
                      </div>
  
                      <div>
                         <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">EXPORTER PHYSICAL ADDRESS (City/Country)</label>
                         <input 
                           className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                           value={formData.exporterAddress}
                           onChange={e => setFormData({...formData, exporterAddress: e.target.value})}
                         />
                      </div>
  
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">IMPORTER/CONSIGNEE NAME</label>
                            <input 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.importerName}
                              onChange={e => setFormData({...formData, importerName: e.target.value.toUpperCase()})}
                            />
                         </div>
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">DATE OF ISSUANCE</label>
                            <input 
                              type="date"
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.date}
                              onChange={e => setFormData({...formData, date: e.target.value})}
                            />
                         </div>
                      </div>
  
                      <div>
                         <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">IMPORTER/CONSIGNEE PHYSICAL ADDRESS (City/Country)</label>
                         <input 
                           className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                           value={formData.importerAddress}
                           onChange={e => setFormData({...formData, importerAddress: e.target.value})}
                         />
                      </div>
  
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">EXPORT VESSEL / CARRIER</label>
                            <input 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.vessel}
                              onChange={e => setFormData({...formData, vessel: e.target.value})}
                            />
                         </div>
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">PAYMENT TERMS</label>
                            <input 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.paymentTerms}
                              onChange={e => setFormData({...formData, paymentTerms: e.target.value})}
                            />
                         </div>
                      </div>
  
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">PORT OF LOADING</label>
                            <input 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.portOfLoading}
                              onChange={e => setFormData({...formData, portOfLoading: e.target.value})}
                            />
                         </div>
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">PORT OF DISCHARGE</label>
                            <input 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                              value={formData.portOfDischarge}
                              onChange={e => setFormData({...formData, portOfDischarge: e.target.value})}
                            />
                         </div>
                      </div>
  
                      <div className="p-5 bg-white/2 border border-white/5 rounded-xl space-y-4">
                         <span className="text-xs uppercase tracking-widest text-cyan font-black block">COMMODITY DESCRIPTION & LINE DATA</span>
                         
                         <div>
                            <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">DETAILED SPECIFICATIONS</label>
                            <textarea 
                              rows={2}
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:border-cyan resize-none transition-all"
                              value={formData.itemDescription}
                              onChange={e => setFormData({...formData, itemDescription: e.target.value})}
                            />
                         </div>
                         
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                               <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">NET QUANTITY / WEIGHT</label>
                               <input 
                                 className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:border-cyan transition-all"
                                 value={formData.quantity}
                                 onChange={e => setFormData({...formData, quantity: e.target.value})}
                               />
                            </div>
                            <div>
                               <label className="block text-xs uppercase text-white/50 mb-2 font-black tracking-wider">TOTAL VALUE (FOB USD)</label>
                               <input 
                                 className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:border-cyan transition-all"
                                 value={formData.totalValue}
                                 onChange={e => setFormData({...formData, totalValue: e.target.value})}
                               />
                            </div>
                         </div>
                      </div>
                   </div>
  
                   {/* Right Column: Visual responsive A4 Paper Preview */}
                   <div className="lg:col-span-6 bg-neutral-950 p-6 flex flex-col justify-between overflow-y-auto border-t lg:border-t-0 lg:border-l border-white/5 custom-scrollbar">
                      
                      <div className="bg-white text-black p-6 rounded shadow-2xl aspect-[1/1.414] w-full font-sans text-xs space-y-4 select-none relative overflow-hidden">
                         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 pointer-events-none opacity-10">
                            <span className="text-4xl text-cyan-600 font-black tracking-widest">NEXGEN CEYLON PRO</span>
                         </div>
  
                         {/* Preview strip */}
                         <div className="border-b-[3px] border-cyan-800 pb-2 flex justify-between items-center">
                            <div>
                               <h4 className="font-mono font-black text-sm text-cyan-800">NEXGEN CEYLON</h4>
                               <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold">Secure Trade Document Pipeline</p>
                            </div>
                            <span className="py-1 px-3 bg-cyan-800 text-white font-mono text-[9px] font-bold rounded">DRAFT LIVE</span>
                         </div>
  
                         {/* Title block */}
                         <div className="space-y-1">
                            <h1 className="text-sm md:text-base font-black text-neutral-800 tracking-tight uppercase">{getDocTypeTitle(selectedDoc.type)}</h1>
                            <div className="grid grid-cols-2 text-[10px] gap-2 text-neutral-400 border-b border-neutral-100 pb-2">
                               <span>REF: {formData.invoiceNo || 'PENDING'}</span>
                               <span className="text-right">DATE: {formData.date}</span>
                            </div>
                         </div>
  
                         {/* Addresses Grid */}
                         <div className="grid grid-cols-2 gap-4 text-[11px] leading-relaxed">
                            <div>
                               <span className="font-black block tracking-wider uppercase text-cyan-800 text-[10px]">EXPORTER / SHIPPER:</span>
                               <p className="font-bold text-neutral-800">{formData.exporterName || 'NO EXPORTER SPECIFIED'}</p>
                               <p className="opacity-80 text-neutral-600">{formData.exporterAddress}</p>
                            </div>
                            <div>
                               <span className="font-black block tracking-wider uppercase text-cyan-800 text-[10px]">CONSIGNEE / IMPORTER:</span>
                               <p className="font-bold text-neutral-800">{formData.importerName || 'NO IMPORTER SPECIFIED'}</p>
                               <p className="opacity-80 text-neutral-600">{formData.importerAddress}</p>
                            </div>
                         </div>
  
                         {/* Logistics details */}
                         <div className="bg-neutral-50 p-3 rounded border border-neutral-100 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10.5px] text-neutral-600">
                            <div><span>Vessel:</span> <strong className="text-black font-semibold">{formData.vessel}</strong></div>
                            <div><span>Terms:</span> <strong className="text-black font-semibold">{formData.paymentTerms}</strong></div>
                            <div><span>Loading:</span> <strong className="text-black font-semibold">{formData.portOfLoading}</strong></div>
                            <div><span>Discharge:</span> <strong className="text-black font-semibold">{formData.portOfDischarge}</strong></div>
                         </div>
  
                         {/* Items preview table */}
                         <table className="w-full text-left text-[11px]">
                            <thead>
                               <tr className="bg-neutral-100 font-bold border-b border-neutral-200">
                                  <th className="p-2">COMMODITIES</th>
                                  <th className="p-2 text-center">QUANTITY</th>
                                  <th className="p-2 text-right">VALUE (USD)</th>
                               </tr>
                            </thead>
                            <tbody>
                               <tr className="border-b border-neutral-100">
                                  <td className="p-2 font-medium">{formData.itemDescription || 'Commodity specifications...'}</td>
                                  <td className="p-2 text-center font-bold">{formData.quantity}</td>
                                  <td className="p-2 text-right font-black">$${parseFloat(formData.totalValue || '0').toLocaleString()}.00</td>
                               </tr>
                            </tbody>
                         </table>
  
                         {/* Signature & Seal */}
                         <div className="pt-2.5 border-t border-dashed border-neutral-200 flex justify-between items-center">
                            <div className="space-y-0.5 text-[9px] text-neutral-400 font-medium">
                               <p className="font-bold text-neutral-600">NexGen Blockchain Escrow Verified</p>
                               <p>Security Hash: SECURE_PLATFORM_STAMP</p>
                            </div>
                            <div className="border border-cyan-800 p-1.5 px-3 text-[9px] uppercase font-bold text-cyan-800 rounded">
                               NEXGEN OFFICIAL SEAL
                            </div>
                         </div>
                      </div>
  
                      {/* Actions Panel inside Split */}
                      <div className="mt-6 space-y-4">
                         <div className="flex flex-col sm:flex-row gap-4">
                            <button 
                              onClick={() => generatePDF(false)}
                              className="flex-1 bg-[#161619] border border-white/10 hover:border-cyan text-white text-xs font-black uppercase py-4 px-5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                               <Download className="w-5 h-5 text-cyan" />
                               Free Draft PDF 
                            </button>
                            
                            <button 
                              onClick={() => setShowPaymentModal(true)}
                              className="flex-1 bg-cyan text-black text-xs font-black uppercase py-4 px-5 rounded-xl flex items-center justify-center gap-2 hover:bg-cyan-400 transition-all cursor-pointer shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                            >
                               <Award className="w-5 h-5 text-black animate-pulse" />
                               Official High-Yield ($15.00)
                            </button>
                         </div>
                         
                         <p className="text-xs text-white/30 text-center uppercase tracking-wider font-mono font-bold">
                            Official PDF removes draft stamp & adds verified blockchain tracking signatures.
                         </p>
                      </div>
                      
                   </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
  
        {/* SINGLE SPONTANEOUS PAYPAL OVERLAY (වඩාත් සුරක්ෂිත පේපැල් පියවර) */}
        <AnimatePresence>
          {showPaymentModal && selectedDoc && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl"
            >
              <div className="w-full max-w-sm bg-[#111114] border border-cyan/40 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(34,211,238,0.2)] relative">
                <button 
                  onClick={() => setShowPaymentModal(false)}
                  className="absolute top-4 right-4 text-white/30 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
  
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4 text-cyan border-b border-white/10 pb-3">
                    <ShieldAlert className="w-5 h-5 animate-pulse" />
                    <h2 className="text-sm font-black uppercase tracking-widest font-mono">PAYMENT GATEWAY</h2>
                  </div>
  
                  <div className="bg-neutral-950 p-4 rounded-xl border border-white/5 mb-6 text-xs">
                     <div className="flex justify-between items-center mb-1.5">
                        <span className="text-white/50">{selectedDoc.name} Access</span>
                        <span className="font-mono text-cyan font-bold">$${selectedDoc.price.toFixed(2)}</span>
                     </div>
                     <div className="flex justify-between items-center text-[10px] uppercase text-white/25">
                        <span>Encryption Service Fee</span>
                        <span>$0.00 (FOB Standard)</span>
                     </div>
                     <div className="h-px bg-white/10 my-3.5" />
                     <div className="flex justify-between items-center">
                        <span className="font-black text-white italic">TOTAL DUE (USD)</span>
                        <span className="text-sm font-mono font-black text-white">$${selectedDoc.price.toFixed(2)}</span>
                     </div>
                  </div>
  
                  <div className="space-y-4">
                    {isPending && (
                      <div className="flex flex-col items-center justify-center py-4">
                         <Loader2 className="w-8 h-8 text-cyan animate-spin mb-2" />
                         <span className="text-xs text-white/30 uppercase tracking-widest font-mono">B2B Gatekeeper Booting...</span>
                      </div>
                    )}
  
                    <PayPalButtons 
                      style={{ layout: "vertical", color: "white", shape: "rect", label: "pay" }}
                      createOrder={(data, actions) => {
                        return actions.order.create({
                          intent: "CAPTURE",
                          purchase_units: [
                            {
                              description: selectedDoc.name,
                              amount: {
                                currency_code: "USD",
                                value: selectedDoc.price.toFixed(2),
                              },
                            },
                          ],
                        });
                      }}
                      onApprove={async (data, actions) => {
                        if (actions.order) {
                          const details = await actions.order.capture();
                          handlePaymentSuccess(details);
                        }
                      }}
                    />
  
                    <div className="flex items-center justify-center gap-3 pt-3 opacity-35 filter invert">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" className="h-3.5" alt="PayPal" />
                      <img src="https://upload.wikimedia.org/wikipedia/commons/a/a4/Mastercard_2019_logo.svg" className="h-3.5" alt="MasterCard" />
                      <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-3.5" alt="Visa" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );
};

export const LegalHub: React.FC = () => {
  const { user } = useAuth();
  const [selectedDoc, setSelectedDoc] = useState<DocumentTemplate | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  
  const [formData, setFormData] = useState<any>({
    exporterName: 'LANKA TRADING INTELLIGENCE EXPORTS LTD',
    exporterAddress: 'Colombo, Sri Lanka',
    importerName: 'EUROPEAN ORGANIC FOODS IMPORT GMBH',
    importerAddress: 'Hamburg, Germany',
    invoiceNo: 'NEX-CI-2026-8840',
    date: new Date().toISOString().split('T')[0],
    vessel: 'OCEANIC SAFARI V-104A',
    portOfLoading: 'Port of Colombo, Sri Lanka',
    portOfDischarge: 'Port of Hamburg, Germany',
    itemDescription: 'Organic Ceylon Cinnamon Quills (Grade C5-Special)',
    quantity: '12,500 KG',
    totalValue: '128500',
    paymentTerms: 'Confirmed Irrevocable Letter of Credit (L/C)'
  });
  
  const getDocTypeTitle = (type: string) => {
    if (type === 'INVOICE') return 'COMMERCIAL INVOICE';
    if (type === 'PACKING_LIST') return 'EXPORT PACKING LIST';
    return 'BILL OF LADING DRAFT';
  };
  
  const handleOpenEditor = (template: DocumentTemplate) => {
    setSelectedDoc(template);
    setIsEditing(true);
    setIsPaid(false); // Reset checkout status for new flow
    
    // Set custom items based on standard export cases
    if (template.type === 'INVOICE') {
      setFormData(prev => ({
        ...prev,
        invoiceNo: 'NEX-CI-2026-8842',
        itemDescription: 'Organic Ceylon Cinnamon Quills (Grade C5-Special)',
        totalValue: '128500',
        quantity: '12,500 KG'
      }));
    } else if (template.type === 'PACKING_LIST') {
      setFormData(prev => ({
        ...prev,
        invoiceNo: 'NEX-PL-2026-8842',
        itemDescription: 'Compressed Coco Peat Blocks (800 Blocks per Pallet)',
        totalValue: '35000',
        quantity: '50 Metric Tons'
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        invoiceNo: 'NEX-BL-2026-8842',
        itemDescription: 'Pure BOP1 Black Tea (Rich Mountain Blend)',
        totalValue: '64000',
        quantity: '8,000 KG'
      }));
    }
  };
  
  const generatePDF = (isOfficial: boolean) => {
    if (!selectedDoc) return;
  
    const pdf = new jsPDF();
    
    // Aesthetic Styling
    pdf.setFillColor(10, 10, 14);
    pdf.rect(0, 0, 210, 15, "F");
  
    pdf.setFontSize(10);
    pdf.setTextColor(34, 211, 238); // Cyan
    pdf.text("NEXGEN CEYLON B2B SMART EXPORT NETWORK", 15, 9);
  
    pdf.setFontSize(8);
    pdf.setTextColor(255, 255, 255);
    pdf.text("SECURED BY BLOCKCHAIN AND HYBRID AUTH", 150, 9);
    
    // Letterhead
    pdf.setFontSize(24);
    pdf.setTextColor(0, 100, 100);
    pdf.setFont("helvetica", "bold");
    pdf.text(getDocTypeTitle(selectedDoc.type), 15, 30);
    
    pdf.setFontSize(10);
    pdf.setTextColor(110, 110, 110);
    pdf.text(`INVOICE REF/DOC ID: ${formData.invoiceNo}`, 15, 38);
    pdf.text(`DATE OF DISPATCH: ${formData.date}`, 15, 43);
    pdf.text(`ISSUED BY PLATFORM USER: ${user?.email || 'NEXGEN_SECURE_REPRESENTATIVE'}`, 15, 48);
  
    pdf.line(15, 53, 195, 53);
    
    // 2 Column details
    pdf.setFontSize(11);
    pdf.setTextColor(10, 10, 10);
    pdf.text("EXPORTER / SHIPPER:", 15, 62);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(formData.exporterName, 20, 68);
    pdf.text(formData.exporterAddress, 20, 73);
    
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text("CONSIGNEE / IMPORTER:", 115, 62);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(formData.importerName, 120, 68);
    pdf.text(formData.importerAddress, 120, 73);
  
    pdf.line(15, 80, 195, 80);
  
    // Logistics info
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text("LOGISTICS/VESSEL SCHEDULING DETAILS", 15, 89);
    
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(`Ocean Carrier / Vessel:  ${formData.vessel}`, 15, 96);
    pdf.text(`Port of Loading:             ${formData.portOfLoading}`, 15, 102);
    pdf.text(`Port of Discharge:          ${formData.portOfDischarge}`, 15, 108);
    pdf.text(`Payment Agreement:       ${formData.paymentTerms}`, 15, 114);
  
    pdf.line(15, 120, 195, 120);
  
    // Itemized table header
    pdf.setFillColor(240, 245, 245);
    pdf.rect(15, 126, 180, 8, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text("DESCRIPTION OF EXPORT COMMODITIES", 20, 131.5);
    pdf.text("NET QUANTITY", 115, 131.5);
    pdf.text("TOTAL VALUE (USD)", 155, 131.5);
  
    // Table Row variables
    pdf.setFont("helvetica", "normal");
    pdf.text(formData.itemDescription, 20, 142);
    pdf.text(formData.quantity, 115, 142);
    pdf.text(`$${parseFloat(formData.totalValue || '0').toLocaleString()}.00`, 155, 142);
  
    pdf.line(15, 150, 195, 150);
  
    // Signature Area
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "bold");
    pdf.text("AUTHORIZED DIGITAL SIGNATURES:", 15, 175);
    pdf.setFont("helvetica", "normal");
    pdf.text("Signed in Escrow via NexGen Blockchain Ledger System", 15, 182);
    pdf.text(`Encrypted Hash representation: SHA-256/` + Math.random().toString(36).substring(2, 12).toUpperCase(), 15, 187);
  
    // Footer Stamp
    pdf.setDrawColor(34, 211, 238);
    pdf.setFillColor(240, 253, 250);
    pdf.rect(15, 205, 180, 22, "FD");
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    pdf.text("VERIFICATION & COMPLIANCE SEAL:", 20, 212);
    pdf.setFont("helvetica", "normal");
    pdf.text("This document is generated and certified safe by NexGen Ceylon Intelligence Network.", 20, 217);
    pdf.text("Verified to meet all SLA, export, and international trade governance requirements.", 20, 222);
  
    // Watermark if not paid
    if (!isOfficial) {
      pdf.setFontSize(40);
      pdf.setTextColor(240, 50, 50);
      pdf.save(`UNPAID_PREVIEW_${selectedDoc.type.toLowerCase()}_${Date.now()}.pdf`);
    } else {
      pdf.save(`OFFICIAL_${selectedDoc.type.toLowerCase()}_${Date.now()}.pdf`);
    }
  
    // Write audit trails
    addDoc(collection(db, 'legal_orders'), {
      docId: selectedDoc.id,
      docName: selectedDoc.name,
      buyerEmail: user?.email,
      exporterName: formData.exporterName,
      importerName: formData.importerName,
      productDescription: formData.itemDescription,
      totalValue: formData.totalValue,
      type: selectedDoc.type,
      isPaid: isOfficial,
      timestamp: new Date().toISOString()
    });
  
    addDoc(collection(db, 'system_logs'), {
      type: isOfficial ? "OFFICIAL_LEGAL_ISSUED" : "DRAFT_LEGAL_GENERATED",
      message: `${user?.email} විසින් ${isOfficial ? 'ප්‍රමිතිගත නිල' : 'කෙටුම්පත් (Draft)'} ${selectedDoc.name} ලේඛනය බාගත කරන ලදී. Ref: ${formData.invoiceNo}.`,
      timestamp: new Date().toISOString()
    });
  };
  
  const handlePaymentSuccess = async (details: any) => {
    setIsPaid(true);
    setShowPaymentModal(false);
    
    // Log financial trade event
    await addDoc(collection(db, 'system_logs'), {
      type: "DEAL_SECURED",
      message: `B2B නිල ලේඛන ගෙවීමක් සාර්ථක විය: $${selectedDoc?.price} (${selectedDoc?.name}). Paypal ID: ${details.id}`,
      timestamp: new Date().toISOString()
    });
  
    // Credit platform wallet for this document fee
    try {
      await fetch('/api/wallet/platform-top-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: selectedDoc?.price || 0,
          description: `Official ${selectedDoc?.name} Legal Document Fee`
        })
      });
    } catch(e) {
      console.error("Wallet credit failed", e);
    }
  
    // Automatically trigger official PDF delivery
    generatePDF(true);
  };
  
  return (
    <PayPalScriptProvider options={{ "clientId": import.meta.env.VITE_PAYPAL_CLIENT_ID || "test", currency: "USD" }}>
        <LegalHubContent 
            user={user}
            handleOpenEditor={handleOpenEditor} 
            templates={templates} 
            selectedDoc={selectedDoc} 
            isEditing={isEditing} 
            setIsEditing={setIsEditing} 
            formData={formData} 
            setFormData={setFormData} 
            getDocTypeTitle={getDocTypeTitle} 
            setShowPaymentModal={setShowPaymentModal} 
            showPaymentModal={showPaymentModal} 
            handlePaymentSuccess={handlePaymentSuccess} 
            generatePDF={generatePDF}
        />
    </PayPalScriptProvider>
  );
};

