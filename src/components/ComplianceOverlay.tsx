import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Info, X } from 'lucide-react';

export const ComplianceOverlay: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('cookie-consent');
    if (!accepted) {
      setShowBanner(true);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookie-consent', 'true');
    setShowBanner(false);
  };

  return (
    <>
      <AnimatePresence>
        {showBanner && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-6 right-6 left-6 md:left-auto md:w-96 z-[110] bg-[#1a1a1e] border border-cyan/20 rounded-xl p-5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 bg-cyan/10 rounded-full flex items-center justify-center text-cyan">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex-grow">
                <h3 className="text-base font-black text-white mb-1.5">දත්ත සහ පෞද්ගලිකත්වය</h3>
                <p className="text-xs md:text-sm text-white/70 leading-relaxed mb-4">
                  Nexgen Ceylon පද්ධතිය ඔබගේ අත්දැකීම් වැඩිදියුණු කිරීමට කුකීස් භාවිතා කරයි. මෙම පද්ධතිය භාවිතා කිරීමෙන් ඔබ අපගේ <button onClick={() => setShowPolicy(true)} className="text-cyan hover:underline font-bold">Privacy Policy</button> එකට එකඟත්වය ප්‍රකාශ කරයි.
                </p>
                <div className="flex gap-2">
                  <button 
                    onClick={acceptCookies}
                    className="flex-1 bg-cyan text-black text-xs font-black py-3 rounded-lg uppercase tracking-wider hover:bg-cyan-400 transition-colors cursor-pointer"
                  >
                    පිළිගන්න (Accept)
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPolicy && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/90 flex items-center justify-center p-6 backdrop-blur-xl"
          >
            <div className="w-full max-w-2xl bg-[#0a0a0c] border border-white/10 rounded-2xl p-8 max-h-[80vh] overflow-y-auto relative">
              <button 
                onClick={() => setShowPolicy(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
              
              <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Info className="w-6 h-6 text-cyan" />
                Privacy Policy & Safety Guide
              </h1>

              <div className="space-y-6 text-sm text-white/70 leading-relaxed font-sans">
                <section>
                  <h2 className="text-white font-bold mb-2">1. දත්ත ස්ථීරතාවය (Data Integrity)</h2>
                  <p>අපගේ පද්ධතිය මිලිටරි මට්ටමේ (AES-256) සංකේතනය භාවිතා කරන අතර, ඔබගේ සියලුම ගනුදෙනු විස්තර හැකර් ප්‍රහාරවලින් සම්පූර්ණයෙන්ම ආරක්ෂා කර ඇත.</p>
                </section>

                <section>
                  <h2 className="text-white font-bold mb-2">2. පරිශීලක වගකීම් (User Responsibility)</h2>
                  <p>පද්ධතියට ඇතුළුවන විට ඔබගේ මුරපදය රහසිගතව තැබීම ඔබගේ වගකීමකි. කිසිම අවස්ථාවක අපගේ නිලධාරීන් ඔබගේ මුරපදය විමසනු නොලැබේ.</p>
                </section>

                <section>
                  <h2 className="text-white font-bold mb-2">3. කුකීස් භාවිතය (Cookie Usage)</h2>
                  <p>ඔබගේ ලොගින් තොරතුරු සහ පද්ධති මනාපයන් මතක තබා ගැනීම සඳහා කුකීස් භාවිතා කරනු ලැබේ. මෙය ඔබගේ ආරක්ෂාව සලසා ගැනීමට උපකාරී වේ.</p>
                </section>

                <section className="bg-cyan/5 border border-cyan/20 p-4 rounded-xl">
                  <h2 className="text-cyan font-bold mb-2 uppercase tracking-widest text-xs">Hacker Protection Active</h2>
                  <p className="text-xs md:text-sm text-cyan/80">පද්ධතියට අනවසරයෙන් ඇතුළුවීමට උත්සාහ කරන අවස්ථා ස්වයංක්‍රීයව AI මගින් අවහිර කරනු ලබන අතර එම IP ලිපින කළු ලේඛනයට ඇතුළත් කරනු ලැබේ.</p>
                </section>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
