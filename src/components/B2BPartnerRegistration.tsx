import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  UserCheck, 
  MapPin, 
  Mail, 
  Phone, 
  Globe, 
  FileSpreadsheet, 
  Tag, 
  BadgeCheck, 
  Send, 
  Sparkles,
  Info
} from 'lucide-react';
import { collection, addDoc, db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

export const B2BPartnerRegistration: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'buyer' | 'supplier'>('buyer');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [generatedId, setGeneratedId] = useState('');

  // Buyer Form State
  const [buyerName, setBuyerName] = useState('');
  const [buyerCountry, setBuyerCountry] = useState('Sri Lanka');
  const [buyerMaterial, setBuyerMaterial] = useState('');
  const [buyerQuantity, setBuyerQuantity] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerWebsite, setBuyerWebsite] = useState('');
  const [buyerDesc, setBuyerDesc] = useState('');

  // Supplier Form State
  const [supplierName, setSupplierName] = useState('');
  const [supplierCountry, setSupplierCountry] = useState('Sri Lanka');
  const [supplierCategories, setSupplierCategories] = useState<string[]>([]);
  const [supplierEmail, setSupplierEmail] = useState('');
  const [supplierPhone, setSupplierPhone] = useState('');
  const [supplierWebsite, setSupplierWebsite] = useState('');
  const [supplierDesc, setSupplierDesc] = useState('');

  const categoriesOptions = [
    { label: 'Spices (කුළුබඩු)', value: 'Spices' },
    { label: 'Tea (තේ නිෂ්පාදන)', value: 'Tea' },
    { label: 'Apparel (ඇඟලුම්)', value: 'Apparel' },
    { label: 'Gems (මැණික් හා ස්වර්ණාභරණ)', value: 'Gems' },
    { label: 'Renewable Solar (නැවත උත්පාදනය කළ හැකි බලශක්ති)', value: 'Renewable Solar' },
    { label: 'Coconut Products (පොල් ආශ්‍රිත නිෂ්පාදන)', value: 'Coconut Products' }
  ];

  const handleCategoryToggle = (val: string) => {
    if (supplierCategories.includes(val)) {
      setSupplierCategories(supplierCategories.filter(c => c !== val));
    } else {
      setSupplierCategories([...supplierCategories, val]);
    }
  };

  const handleBuyerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerMaterial) return;
    setLoading(true);
    setSuccess(false);

    try {
      // 1. Add to RFQs collection
      const newRFQ = {
        buyerName: buyerName,
        country: buyerCountry,
        material: buyerMaterial,
        productRequirement: buyerMaterial, // mapping for compatibility
        quantity: buyerQuantity || 'As agreed',
        status: 'OPEN',
        source: 'B2B_PARTNER_REGISTRATION',
        createdAt: new Date().toISOString(),
        email: buyerEmail || user?.email || 'buyer@nexgen.lk',
        phone: buyerPhone || '',
        website: buyerWebsite || '',
        companyDescription: buyerDesc,
        dataSource: 'Nexgen B2B Client Registration'
      };

      const docRef = await addDoc(collection(db, 'rfqs'), newRFQ);
      
      // 2. Add log entry
      await addDoc(collection(db, 'system_logs'), {
        type: 'BUYER_REGISTERED',
        message: `B2B ගැනුම්කරුවෙකු සාර්ථකව ලියාපදිංචි විය: ${buyerName} | අවශ්‍ය ද්‍රව්‍යය: ${buyerMaterial}`,
        timestamp: new Date().toISOString()
      });

      setGeneratedId(docRef.id);
      setSuccess(true);
      
      // Clear fields
      setBuyerName('');
      setBuyerMaterial('');
      setBuyerQuantity('');
      setBuyerEmail('');
      setBuyerPhone('');
      setBuyerWebsite('');
      setBuyerDesc('');

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSupplierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName || supplierCategories.length === 0) return;
    setLoading(true);
    setSuccess(false);

    try {
      // 1. Add to suppliers collection
      const newSupplier = {
        name: supplierName,
        companyName: supplierName, // redundancy support
        country: supplierCountry,
        categories: supplierCategories,
        verified: true,
        updatedAt: new Date().toISOString(),
        email: supplierEmail || user?.email || 'supplier@nexgen.lk',
        phone: supplierPhone || '',
        website: supplierWebsite || '',
        description: supplierDesc,
        contactEmail: supplierEmail || user?.email || 'supplier@nexgen.lk'
      };

      const docRef = await addDoc(collection(db, 'suppliers'), newSupplier);
      
      // 2. Add log entry
      await addDoc(collection(db, 'system_logs'), {
        type: 'SUPPLIER_REGISTERED',
        message: `B2B සැපයුම්කරුවෙකු සාර්ථකව ලියාපදිංචි විය: ${supplierName} | කාණ්ඩ: ${supplierCategories.join(', ')}`,
        timestamp: new Date().toISOString()
      });

      setGeneratedId(docRef.id);
      setSuccess(true);

      // Clear fields
      setSupplierName('');
      setSupplierCategories([]);
      setSupplierEmail('');
      setSupplierPhone('');
      setSupplierWebsite('');
      setSupplierDesc('');

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#111114] border border-white/5 rounded-2xl overflow-hidden shadow-xl" id="b2b-registration">
      <div className="p-6 border-b border-white/5 bg-white/2 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Building2 className="w-6 h-6 text-cyan" />
          <div>
            <h3 className="text-sm md:text-base font-black text-white uppercase tracking-wider">B2B සහකාර සංසදය (B2B Partner Portal)</h3>
            <span className="text-[10px] text-cyan uppercase font-bold tracking-widest block mt-0.5">ලියාපදිංචි වීමේ පෝරමය (Registration Panel)</span>
          </div>
        </div>
        
        {/* Toggle Option Tabs */}
        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 self-start md:self-auto">
          <button
            onClick={() => { setActiveTab('buyer'); setSuccess(false); }}
            className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'buyer' 
                ? 'bg-cyan text-black shadow-[0_0_10px_rgba(34,211,238,0.3)]' 
                : 'text-white/50 hover:text-white'
            }`}
          >
            මිලදීගන්නන් (Buyers)
          </button>
          <button
            onClick={() => { setActiveTab('supplier'); setSuccess(false); }}
            className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === 'supplier' 
                ? 'bg-cyan text-black shadow-[0_0_10px_rgba(34,211,238,0.3)]' 
                : 'text-white/50 hover:text-white'
            }`}
          >
            සැපයුම්කරුවන් (Suppliers)
          </button>
        </div>
      </div>

      <div className="p-6 md:p-8">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-8 text-center flex flex-col items-center justify-center"
            >
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mb-4">
                <BadgeCheck className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">ලියාපදිංචිය සාර්ථකයි! (Registration Successful)</h4>
              <p className="text-xs md:text-sm text-white/65 max-w-md leading-relaxed mb-4">
                {activeTab === 'buyer' 
                  ? 'ඔබගේ B2B මිලදීගන්නා පැතිකඩ සාර්ථකව පද්ධතියේ සක්‍රීය විය. අපගේ AI සාර්ථකව ගැලපෙන සැපයුම්කරුවන් සබඳතා ආරම්භ කරනු ඇත.'
                  : 'සැපයුම්කරු පැතිකඩ සාර්ථකව සහතික කරන ලදී. නව වෙළඳ අවස්ථා පිරික්සීමේදී ඔබගේ ආයතනය ගැලපීම් සඳහා යෝජනා කරනු ඇත.'}
              </p>
              <div className="bg-black/30 border border-white/5 px-4 py-2.5 rounded-xl font-mono text-cyan text-xs mb-6">
                ID: {generatedId}
              </div>
              <button
                onClick={() => setSuccess(false)}
                className="bg-white/5 border border-white/10 text-white hover:text-cyan text-xs font-black px-6 py-3 rounded-lg uppercase tracking-wider transition-colors cursor-pointer"
              >
                තවත් ලියාපදිංචි කරන්න (New Registration)
              </button>
            </motion.div>
          ) : activeTab === 'buyer' ? (
            <motion.form
              key="buyer-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleBuyerSubmit}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">සමාගමේ / ගැනුම්කරුගේ නම (Company/Buyer Name) *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      required
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="e.g. Ceylon Spice Importers Ltd"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">කලාපය / රට (Country / Region) *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      required
                      type="text"
                      value={buyerCountry}
                      onChange={(e) => setBuyerCountry(e.target.value)}
                      placeholder="e.g. Germany, Japan, USA"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">අවශ්‍ය අපනයන ද්‍රව්‍යය (Required Commodity) *</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      required
                      type="text"
                      value={buyerMaterial}
                      onChange={(e) => setBuyerMaterial(e.target.value)}
                      placeholder="e.g. Organic Black Pepper, Ceylon Cinnamon Grade AL"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">ඇස්තමේන්තුගත අවශ්‍යතාවය (Est. Quantity Needed)</label>
                  <div className="relative">
                    <FileSpreadsheet className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      type="text"
                      value={buyerQuantity}
                      onChange={(e) => setBuyerQuantity(e.target.value)}
                      placeholder="e.g. 5,000 kg per dispatch"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">විද්‍යුත් තැපෑල (Contact Email) *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      required
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="e.g. purchasing@goldenspice.de"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">දුරකථන අංකය (Contact Phone)</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      type="text"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="e.g. +49 176 1234567"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">වෙබ් අඩවිය (Company Website)</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                  <input
                    type="url"
                    value={buyerWebsite}
                    onChange={(e) => setBuyerWebsite(e.target.value)}
                    placeholder="e.g. https://www.goldenspices.de"
                    className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">සමාගම පිළිබඳ හැඳින්වීම (Company Profile & Special Instructions)</label>
                <textarea
                  value={buyerDesc}
                  onChange={(e) => setBuyerDesc(e.target.value)}
                  placeholder="e.g. Leading biological distributor of spices in Western Europe. Looking for organic farming standards."
                  rows={3}
                  className="w-full bg-[#161619] border border-white/10 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all resize-none"
                />
              </div>

              <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-white/40 text-[11px] font-medium leading-relaxed">
                  <Info className="w-4 h-4 text-cyan flex-shrink-0" />
                  <span>ලියාපදිංචි කිරීමෙන් අනතුරුව, AI ගැලපුම් එන්ජිම ක්‍රියාත්මක වේ.</span>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto bg-cyan text-black px-8 py-3.5 rounded-xl font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 hover:bg-cyan-400 transition-colors cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.2)] disabled:opacity-50"
                >
                  {loading ? 'ලියාපදිංචි කරමින්...' : 'ලියාපදිංචි කරන්න (Register Buyer)'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="supplier-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSupplierSubmit}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">සැපයුම්කරුගේ / සමාගමේ නම (Supplier/Brand Name) *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      required
                      type="text"
                      value={supplierName}
                      onChange={(e) => setSupplierName(e.target.value)}
                      placeholder="e.g. Lanka Spice Valley Exports"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">සම්භවය වන රට (Country of Origin) *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      required
                      type="text"
                      value={supplierCountry}
                      onChange={(e) => setSupplierCountry(e.target.value)}
                      placeholder="e.g. Sri Lanka"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all font-sans"
                    />
                  </div>
                </div>
              </div>

              {/* Supply Categories (Checkboxes) */}
              <div>
                <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2.5">
                  සවිකළ හැකි / සැපයිය හැකි නිෂ්පාදන ඛණ්ඩ (Supply Segments) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categoriesOptions.map(cat => (
                    <div 
                      key={cat.value}
                      onClick={() => handleCategoryToggle(cat.value)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        supplierCategories.includes(cat.value)
                          ? 'border-cyan bg-cyan/5 text-cyan'
                          : 'border-white/5 bg-[#161619] text-white/60 hover:border-white/10'
                      }`}
                    >
                      <span className="text-xs font-bold leading-normal">{cat.label}</span>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                        supplierCategories.includes(cat.value)
                          ? 'border-cyan bg-cyan'
                          : 'border-white/20 bg-transparent'
                      }`}>
                        {supplierCategories.includes(cat.value) && (
                          <div className="w-1.5 h-1.5 bg-black rounded-full" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">විද්‍යුත් තැපෑල (Contact Email) *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      required
                      type="email"
                      value={supplierEmail}
                      onChange={(e) => setSupplierEmail(e.target.value)}
                      placeholder="e.g. exports@coopspice.lk"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">දුරකථන අංකය (Contact Phone)</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                    <input
                      type="text"
                      value={supplierPhone}
                      onChange={(e) => setSupplierPhone(e.target.value)}
                      placeholder="e.g. +94 77 123 4567"
                      className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all font-sans"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">වෙබ් අඩවිය (Website / Portfolio)</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3.5 w-4 h-4 text-white/30" />
                  <input
                    type="url"
                    value={supplierWebsite}
                    onChange={(e) => setSupplierWebsite(e.target.value)}
                    placeholder="e.g. https://www.lankaspricevalley.lk"
                    className="w-full bg-[#161619] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-white/50 uppercase tracking-widest mb-2">නිෂ්පාදන සහතිකකරණ සහ ධාරිතාවය (Certificates & Capacity Details)</label>
                <textarea
                  value={supplierDesc}
                  onChange={(e) => setSupplierDesc(e.target.value)}
                  placeholder="e.g. FDA Approved, GMP, ISO 22000 Certified processing plant. Monthly capacity of 25 tons."
                  rows={3}
                  className="w-full bg-[#161619] border border-white/10 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-cyan/50 font-medium placeholder-white/20 transition-all resize-none"
                />
              </div>

              <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-white/40 text-[11px] font-medium leading-relaxed">
                  <UserCheck className="w-4 h-4 text-cyan flex-shrink-0" />
                  <span>ලියාපදිංචි වී සක්‍රීය වූ සැනින් AI Matchmaker මඟින් ස්වයංක්‍රීයව ගැලපීම් සිදු කරයි.</span>
                </div>
                <button
                  type="submit"
                  disabled={loading || supplierCategories.length === 0}
                  className="w-full sm:w-auto bg-cyan text-black px-8 py-3.5 rounded-xl font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 hover:bg-cyan-400 transition-colors cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.2)] disabled:opacity-50"
                >
                  {loading ? 'ලියාපදිංචි කරමින්...' : 'ලියාපදිංචි කරන්න (Register Supplier)'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
