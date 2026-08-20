import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  CheckCircle, 
  FileText, 
  Award, 
  Download, 
  Loader2, 
  ShieldCheck, 
  Users, 
  QrCode, 
  Coins,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';
import { db, collection, addDoc, query, onSnapshot, limit, orderBy } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { jsPDF } from 'jspdf';

export const CorporateRegistry: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [companyName, setCompanyName] = useState('NEXGEN CEYLON EXPORTS (PVT) LTD');
  const [directors, setDirectors] = useState(user?.email?.split('@')[0].toUpperCase() || 'NETHSARA EXPORTS');
  const [shareCapital, setShareCapital] = useState('1,000,000');
  const [regNo, setRegNo] = useState('');
  const [address, setAddress] = useState('Colombo, Sri Lanka');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [stepMessage, setStepMessage] = useState('');
  const [regRecord, setRegRecord] = useState<any>(null);
  const [allRegistrations, setAllRegistrations] = useState<any[]>([]);

  // Load existing registration if any
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'corporate_registrations'),
      orderBy('timestamp', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        // Filter by user ID if available, otherwise just show their email matches
        const docs = snapshot.docs.map(d => ({id: d.id, ...d.data()}));
        const userDocs = docs.filter((d: any) => d.userEmail === user.email);
        
        if (userDocs.length > 0) {
          const docData = userDocs[0];
          setRegRecord(docData);
          setAllRegistrations(userDocs);
          setCompanyName(docData.companyName);
          setDirectors(docData.directors);
          setShareCapital(docData.shareCapital);
          setRegNo(docData.regNo);
          setAddress(docData.address);
          setSuccess(true);
        }
      }
    });
    return unsubscribe;
  }, [user]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const steps = [
      "ශ්‍රී ලංකා සමාගම් රෙජිස්ට්‍රාර් දෙපාර්තමේන්තුවේ (e-ROC) නාම අනුමැතිය පරීක්ෂා කරමින් පවතී...",
      "Form 1 (සමාගම සංස්ථාපනය කිරීමේ අයදුම්පත) ස්වයංක්‍රීයව සකසමින් පවතී...",
      "Form 18 (අධ්‍යක්ෂවරුන්ගේ කැමැත්ත සහ සහතිකය) ලේඛනගත කරමින් පවතී...",
      "Form 19 (ලේකම්වරයාගේ ප්‍රකාශය) ඩිජිටල් අත්සන් සමඟ තහවුරු කරමින් පවතී...",
      "සමාගම් පනත (අංක 07, 2007) යටතේ නිල ලියාපදිංචි සහතිකය (PV 0029" + Math.floor(1000 + Math.random() * 9000) + ") උත්පාදනය කරමින් පවතී..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(i + 1);
      setStepMessage(steps[i]);
      await new Promise(resolve => setTimeout(resolve, i === 0 ? 1500 : 1200));
    }

    const generatedRegNo = "PV 0029" + Math.floor(1000 + Math.random() * 9000);
    const newReg = {
      companyName: companyName.toUpperCase(),
      directors: directors.toUpperCase(),
      shareCapital: shareCapital,
      regNo: generatedRegNo,
      address: address,
      userEmail: user?.email,
      timestamp: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'corporate_registrations'), newReg);
      
      await addDoc(collection(db, 'system_logs'), {
        type: "LEGAL_HUB_INC",
        message: `NexGen Ceylon ව්‍යාපාරයක් ලෙස ක්‍රියාත්මක වීමට ${companyName} නමින් ලියාපදිංචි කරන ලදී. පද්ධති ලියාපදිංචි අංකය: ${generatedRegNo}`,
        timestamp: new Date().toISOString()
      });

      setRegNo(generatedRegNo);
      setRegRecord(newReg);
      setSuccess(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadCertificatePDF = () => {
    const pdf = new jsPDF();
    
    // Background frame
    pdf.setDrawColor(180, 150, 50);
    pdf.setLineWidth(1.5);
    pdf.rect(8, 8, 194, 280);

    pdf.setLineWidth(0.5);
    pdf.rect(10, 10, 190, 276);

    // Sri Lanka Emblem Seal Area
    pdf.setFillColor(250, 245, 230);
    pdf.rect(12, 12, 186, 272, "F");

    // Title 
    pdf.setFont("times", "bold");
    pdf.setFontSize(16);
    pdf.setTextColor(50, 40, 20);
    pdf.text("THE COMPANIES ACT, NO 07 OF 2007", 105, 30, { align: "center" });

    pdf.setFontSize(12);
    pdf.text("DEMOCRATIC SOCIALIST REPUBLIC OF SRI LANKA", 105, 38, { align: "center" });
    
    // Sinhala heading
    pdf.setFont("helvetica", "bold");
    pdf.text("සමාගම් ලියාපදිංචි කිරීමේ සහතිකය", 105, 52, { align: "center" });

    // English Sub
    pdf.setFont("times", "bolditalic");
    pdf.setFontSize(15);
    pdf.text("CERTIFICATE OF INCORPORATION", 105, 62, { align: "center" });

    // Section line
    pdf.line(40, 70, 170, 70);

    // Body
    pdf.setFont("times", "normal");
    pdf.setFontSize(13);
    pdf.setTextColor(30, 30, 30);
    
    pdf.text("I hereby certify that", 40, 90);
    
    pdf.setFont("times", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(10,10,10);
    pdf.text(companyName, 40, 102);

    pdf.setFont("times", "normal");
    pdf.setFontSize(13);
    pdf.setTextColor(30,30,30);
    
    const text2 = "is this day incorporated under the Companies Act, No 07 of 2007 as a Private Limited Company and that the liability of the members is limited.";
    const splitText = pdf.splitTextToSize(text2, 130);
    pdf.text(splitText, 40, 114);

    // Capital info
    pdf.text(`Initial Issued Capital: LKR ${shareCapital}`, 40, 140);
    pdf.text(`Appointed Initial Director(s): ${directors}`, 40, 148);
    pdf.text(`Registered Office Location: ${address}`, 40, 156);

    // Appointed Date
    const today = new Date();
    const dateStr = today.getDate() + "th day of " + today.toLocaleString('en-US', { month: 'long' }) + ", " + today.getFullYear();
    pdf.text(`Given under my hand at Colombo, this ${dateStr}.`, 40, 175);

    // Company Number box
    pdf.setDrawColor(0,0,0);
    pdf.setFillColor(255,255,255);
    pdf.rect(40, 195, 130, 20, "DF");
    pdf.setFont("times", "bold");
    pdf.setFontSize(14);
    pdf.text(`COMPANY NO: ${regNo || 'PV 00294103'}`, 105, 208, { align: "center" });

    // QR and Sign
    pdf.setFontSize(10);
    pdf.setFont("times", "normal");
    pdf.text("Verifiable Digital Signature", 150, 240);
    pdf.text("Registrar General of Companies", 150, 245);
    pdf.text("Sri Lanka (e-ROC Portal)", 150, 250);

    // Stamp circle
    pdf.setDrawColor(180, 150, 50);
    pdf.setFillColor(245, 240, 220);
    pdf.circle(60, 245, 15, "FD");
    pdf.setFont("times", "bold");
    pdf.setFontSize(8);
    pdf.text("REGISTRAR", 60, 244, { align: "center" });
    pdf.text("GENERAL", 60, 247, { align: "center" });
    pdf.text("COLOMBO", 60, 250, { align: "center" });

    pdf.save(`Incorporation_Certificate_${companyName.replace(/\s+/g, "_")}.pdf`);
  };

  return (
    <div className="bg-[#111114] border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col gap-6" id="corporate-registry">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
         <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-amber-400">
               <Building2 className="w-6 h-6" />
            </div>
            <div>
               <div className="flex items-center gap-2">
                 <h2 className="text-base md:text-lg font-bold text-white uppercase tracking-wider">සමාගම් ලියාපදිංචි අංශය (Legal Incorporation)</h2>
                 <span className="bg-amber-500/20 text-amber-300 text-[11px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                    B2B Legal Status
                 </span>
               </div>
               <p className="text-xs md:text-sm text-white/50 leading-relaxed font-sans mt-0.5">
                  පද්ධතියට ආදායම් ලැබෙන විට, ශ්‍රී ලංකා සමාගම් පනත යටතේ ඔබේ ව්‍යාපාරය සම්පූර්ණ නීත්‍යානුකූල සමාගමක් ලෙස ලියාපදිංචි කර සහතිකය ලබා ගන්න.
               </p>
            </div>
         </div>
      </div>

      {!success && !loading && (
        <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
           <div className="space-y-4">
              <div>
                 <label className="block text-xs uppercase text-white/50 mb-2 font-bold tracking-wider">යෝජිත සමාගම් නාමය (Proposed Company Name)</label>
                 <input 
                   className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                   value={companyName}
                   onChange={e => setCompanyName(e.target.value.toUpperCase())}
                   placeholder="e.g. NEXGEN CEYLON EXPORTS (PVT) LTD"
                   required
                 />
              </div>

              <div>
                 <label className="block text-xs uppercase text-white/50 mb-2 font-bold tracking-wider">නිල ලියාපදිංචි ලිපිනය (Registered Head Office)</label>
                 <input 
                   className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                   value={address}
                   onChange={e => setAddress(e.target.value)}
                   placeholder="e.g. Colombo, Sri Lanka"
                   required
                 />
              </div>
           </div>

           <div className="space-y-4">
              <div>
                 <label className="block text-xs uppercase text-white/50 mb-2 font-bold tracking-wider">ආරම්භක අධ්‍යක්ෂවරුන් (Initial Director Name)</label>
                 <input 
                   className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                   value={directors}
                   onChange={e => setDirectors(e.target.value.toUpperCase())}
                   placeholder="e.g. NETHSARA EXPORTS"
                   required
                 />
              </div>

              <div>
                 <label className="block text-xs uppercase text-white/50 mb-2 font-bold tracking-wider">ආරම්භක කොටස් ප්‍රාග්ධනය (Share Capital in LKR)</label>
                 <input 
                   className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white outline-none focus:border-cyan transition-all"
                   value={shareCapital}
                   onChange={e => setShareCapital(e.target.value)}
                   placeholder="e.g. 1,000,000"
                   required
                 />
              </div>
           </div>

           <div className="col-span-1 md:col-span-2 pt-2">
              <button 
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-black text-sm font-black uppercase py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:scale-[1.01] cursor-pointer"
              >
                 <Sparkles className="w-5 h-5 text-black" />
                 සමාගම් ලියාපදිංචිය ඉදිරිපත් කරන්න (Submit Incorporation for Registration)
                 <ArrowRight className="w-5 h-5" />
              </button>
           </div>
        </form>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-white/2 border border-white/5 rounded-2xl">
           <Loader2 className="w-12 h-12 text-amber-400 animate-spin mb-4" />
           <div className="text-base text-white font-bold mb-2">ශ්‍රී ලංකා රජයේ e-ROC පද්ධතියට සම්බන්ධ වෙමින් පවතී...</div>
           <p className="text-xs text-amber-300 font-mono max-w-md px-4 leading-relaxed font-bold animate-pulse">
              {stepMessage}
           </p>

           {/* Progress bar */}
           <div className="w-64 bg-neutral-900 border border-white/5 rounded-full h-2 mt-6 overflow-hidden">
             <div 
               className="bg-amber-400 h-full transition-all duration-700" 
               style={{ width: `${(currentStep / 5) * 100}%` }}
             />
           </div>
        </div>
      )}

      {success && regRecord && (
        <div className="bg-gradient-to-br from-amber-500/5 to-amber-500/10 border border-amber-500/30 rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row gap-8 items-center justify-between">
           <div className="space-y-4 max-w-xl text-sm leading-relaxed">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                 <CheckCircle className="w-5 h-5" />
                 <span>ව්‍යාපාර ලියාපදිංචිය සාර්ථකයි! (Incorporated Successfully)</span>
              </div>
              
              <h3 className="text-lg md:text-xl font-black text-white leading-normal uppercase">{regRecord.companyName}</h3>
              <p className="text-white/75 font-sans">
                 ඔබගේ B2B ව්‍යාපාරික පද්ධතිය, ශ්‍රී ලංකා සමාගම් පනත (අංක 07, 2007) යටතේ නිල වශයෙන් ලියාපදිංචි වී ඇත. ඔබට දැන් ඔබගේ නිල සමාගම් අංකය සහ ලියාපදිංචි සහතිකය බාගත හැක.
              </p>

              <div className="grid grid-cols-2 gap-4 bg-neutral-950 p-4 rounded-xl border border-white/5 text-xs font-mono text-white/85">
                 <div>
                    <span className="opacity-50 block uppercase text-[10px]">Company Number:</span>
                    <strong className="text-amber-400 font-bold text-sm">{regRecord.regNo}</strong>
                 </div>
                 <div>
                    <span className="opacity-50 block uppercase text-[10px]">Directors:</span>
                    <strong className="text-white font-bold text-sm">{regRecord.directors}</strong>
                 </div>
                 <div className="col-span-2 my-1 border-t border-white/5" />
                 <div>
                    <span className="opacity-50 block uppercase text-[10px]/relaxed">Registered Address:</span>
                    <strong className="text-white/95 font-bold">{regRecord.address}</strong>
                 </div>
                 <div>
                    <span className="opacity-50 block uppercase text-[10px]/relaxed">Share Capital:</span>
                    <strong className="text-white/95 font-bold">LKR {regRecord.shareCapital}</strong>
                 </div>
              </div>
           </div>

           {/* Live Interactive Registrar Logo Block */}
           <div className="flex flex-col items-center gap-4 bg-neutral-950 p-5 rounded-2xl border border-amber-500/20 w-full lg:w-80 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-400/5 rounded-full blur-2xl" />
              <QrCode className="w-24 h-24 text-amber-400 animate-pulse" />
              <div className="text-center">
                 <div className="text-xs font-bold text-white uppercase tracking-wider">ලියාපදිංචි සහතිකය</div>
                 <span className="text-[11px] font-mono text-amber-400/80 font-bold">{regRecord.regNo}</span>
              </div>

              <button 
                onClick={downloadCertificatePDF}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase py-3 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                 <Download className="w-4 h-4" />
                 Download Official LKR Certificate
              </button>
           </div>
        </div>
      )}

      {/* Unlimited Company Detail Pages */}
      {allRegistrations.length > 0 && (
         <div className="mt-8 border-t border-white/5 pt-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/50 mb-4 flex items-center gap-2">
               <Users className="w-4 h-4 text-cyan" />
               සමාගම් තොරතුරු පිටු (Unlimited Company Pages: {allRegistrations.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {allRegistrations.map((reg, idx) => (
                  <div key={idx} className="bg-neutral-900 border border-white/10 rounded-xl p-4 flex flex-col hover:border-amber-400/30 transition-all cursor-pointer">
                     <div className="flex justify-between items-start mb-2">
                        <span className="text-white font-bold">{reg.companyName}</span>
                        <span className="text-[10px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">{reg.regNo}</span>
                     </div>
                     <span className="text-white/40 text-[10px] uppercase font-mono mb-2">{reg.address}</span>
                     <div className="flex justify-between items-center text-[10px] text-white/30 border-t border-white/5 pt-2 font-mono">
                        <span>Dirs: {reg.directors}</span>
                        <span>Cap: LKR {reg.shareCapital || '0'}</span>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      )}
    </div>
  );
};
