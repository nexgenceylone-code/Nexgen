import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Shield, 
  Award, 
  Compass, 
  Anchor, 
  Settings, 
  Check, 
  Sparkles, 
  LogOut, 
  Globe, 
  Briefcase,
  Layers,
  ChevronDown
} from 'lucide-react';

// 6 Premium Presets
export const AVATAR_PRESETS = [
  { id: 'gold_crest', label: 'Chairman & CEO', color: 'from-amber-400 to-yellow-600', text: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: Award },
  { id: 'cyan_nav', label: 'Global Logistics Director', color: 'from-cyan-400 to-blue-600', text: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', icon: Anchor },
  { id: 'emerald_scale', label: 'Compliance & Export Officer', color: 'from-emerald-400 to-teal-600', text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: Shield },
  { id: 'ruby_broker', label: 'Strategic Trade Broker', color: 'from-rose-400 to-red-600', text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: Sparkles },
  { id: 'amethyst_marketing', label: 'Matchmaking Advisor', color: 'from-purple-400 to-indigo-600', text: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', icon: Globe },
  { id: 'blue_operator', label: 'Trade Core Systems Operator', color: 'from-sky-400 to-blue-700', text: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/30', icon: Layers },
];

export default function ProfileDropdown() {
  const { user, logout, updateUserFields } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState('gold_crest');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  const isAdmin = !!user?.isAdmin;

  useEffect(() => {
    if (!user) return;

    // Load custom profile details with local backup fallback
    const loadProfile = async () => {
      // 1. Try to load from localStorage first for instant speed and robustness
      const localKey = `nexgen_profile_${user.uid}`;
      try {
        const stored = localStorage.getItem(localKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          setDisplayName(parsed.displayName || (isAdmin ? 'Chief Admin Officer' : user.displayName || user.email?.split('@')[0] || 'User'));
          setCustomTitle(parsed.customTitle || (isAdmin ? 'Level-5 Operations Director' : 'Ceylon Export Executive'));
          setSelectedAvatarId(parsed.avatarId || (isAdmin ? 'gold_crest' : 'cyan_nav'));
        } else {
          setDisplayName(isAdmin ? 'Chief Admin Officer' : user.displayName || user.email?.split('@')[0] || 'User');
          setCustomTitle(isAdmin ? 'Level-5 Operations Director' : 'Ceylon Export Executive');
          setSelectedAvatarId(isAdmin ? 'gold_crest' : 'cyan_nav');
        }
      } catch (err) {
        console.warn("localStorage load warn", err);
      }

      // 2. Query Firestore and update state / local cache if successful
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          const dName = data.displayName || (isAdmin ? 'Chief Admin Officer' : user.displayName || user.email?.split('@')[0] || 'User');
          const cTitle = data.customTitle || (isAdmin ? 'Level-5 Operations Director' : 'Ceylon Export Executive');
          const aId = data.photoURL || data.avatarId || (isAdmin ? 'gold_crest' : 'cyan_nav');
          
          setDisplayName(dName);
          setCustomTitle(cTitle);
          setSelectedAvatarId(aId);

          // Update local cache
          localStorage.setItem(localKey, JSON.stringify({ displayName: dName, customTitle: cTitle, avatarId: aId }));
        }
      } catch (err) {
        console.warn("Firestore profile load failed (Likely Quota), using robust local profile cache.", err);
      }
    };

    loadProfile();
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setMessage('');

    const localKey = `nexgen_profile_${user.uid}`;
    const profilePayload = {
      displayName,
      customTitle,
      avatarId: selectedAvatarId,
      photoURL: selectedAvatarId,
      updatedAt: new Date().toISOString()
    };

    // 1. Save to local storage immediately
    try {
      localStorage.setItem(localKey, JSON.stringify(profilePayload));
    } catch (err) {
      console.warn("localStorage save failed", err);
    }

    // 2. Try Firestore save
    try {
      await setDoc(doc(db, 'users', user.uid), {
        displayName,
        customTitle,
        photoURL: selectedAvatarId,
        avatarId: selectedAvatarId
      }, { merge: true });

      updateUserFields({
        displayName,
        photoURL: selectedAvatarId
      });

      setMessage('පැතිකඩ යාවත්කාලීන කිරීම සාර්ථකයි! (Profile updated successfully!)');
      setTimeout(() => {
        setMessage('');
        setIsOpen(false);
      }, 2000);

      // Save a system audit log
      const logRef = doc(db, 'system_logs', `profile_${user.uid}_${Date.now()}`);
      await setDoc(logRef, {
        type: 'PROFILE_UPDATE',
        message: `පරිශීලක පැතිකඩ යාවත්කාලීන කරන ලදී - ${displayName} | ${customTitle}`,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.warn("Firestore profile save failed (Likely Quota), profile is safely cached locally.", err);
      setMessage('පැතිකඩ සුරැකුණි (දේශීයව සුරක්ෂිත කර ඇත - පද්ධති සීමාවන් හේතුවෙන්)!');
      setTimeout(() => {
        setMessage('');
        setIsOpen(false);
      }, 2500);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  if (!user) return null;

  // Resolve current active avatar details
  const activeAvatar = AVATAR_PRESETS.find(a => a.id === selectedAvatarId) || AVATAR_PRESETS[0];
  const IconComponent = activeAvatar.icon;

  return (
    <div className="relative z-50">
      {/* Header Button Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 md:pl-2 md:pr-3.5 bg-white/2 hover:bg-white/5 rounded-full border border-white/5 hover:border-white/10 transition-all cursor-pointer group"
      >
        <div className={`relative w-8 h-8 rounded-full bg-gradient-to-br ${activeAvatar.color} p-[1.5px] shadow-[0_0_10px_rgba(34,211,238,0.15)] shrink-0`}>
          <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
            <IconComponent className={`w-4 h-4 ${activeAvatar.text}`} />
          </div>
          {/* Green Online status dot */}
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-black" />
        </div>
        
        <div className="hidden md:flex flex-col text-left font-sans max-w-[120px]">
          <span className="text-[10px] font-black text-white leading-tight truncate uppercase tracking-widest">{displayName}</span>
          <span className="text-[8px] font-bold text-white/40 leading-none truncate mt-0.5">{customTitle}</span>
        </div>
        <ChevronDown className="w-4 h-4 text-white/30 group-hover:text-cyan transition-colors" />
      </button>

      {/* Dropdown Card */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay to close */}
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-0 mt-3 w-80 bg-[#0c0c0f] border border-white/10 rounded-2xl shadow-2xl p-5 z-50 overflow-hidden font-sans"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan/5 rounded-full blur-[40px] pointer-events-none" />
              
              {/* Profile Card Header */}
              <div className="flex items-center gap-3.5 border-b border-white/5 pb-4.5 mb-4.5">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${activeAvatar.color} p-[2px] shadow-[0_0_15px_rgba(34,211,238,0.2)] shrink-0`}>
                  <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                    <IconComponent className={`w-5 h-5 ${activeAvatar.text}`} />
                  </div>
                </div>
                <div className="text-left overflow-hidden">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`text-[8px] px-1 rounded font-extrabold uppercase ${
                      isAdmin ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    }`}>
                      {isAdmin ? 'SYSTEM ADM' : 'B2B CLIENT'}
                    </span>
                    <span className="text-[8px] text-white/30 font-mono tracking-widest uppercase">Verified Grid</span>
                  </div>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider truncate">{displayName}</h4>
                  <p className="text-[10px] text-cyan font-bold tracking-wide truncate">{customTitle}</p>
                  <p className="text-[9px] text-white/30 font-mono mt-0.5 max-w-[190px] truncate">{user.email}</p>
                </div>
              </div>

              {/* Form to update Profile */}
              <form onSubmit={handleSaveProfile} className="space-y-4">
                {/* Admin Quick Action */}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                        window.location.href = '/admin';
                        setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 bg-cyan/10 border border-cyan/20 rounded-xl text-cyan hover:bg-cyan hover:text-black transition-all mb-4 group/admin"
                  >
                    <Shield className="w-4 h-4 group-hover/admin:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">පරිපාලන පුවරුව (Admin Console)</span>
                  </button>
                )}

                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase font-black tracking-widest text-white/40 block">
                    {isAdmin ? "ADMINISTRATIVE CALL SIGN (උත්තරීතර පරිපාලක නාමය)" : "පරිශීලක නාමය (User Name)"}
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={isAdmin ? "Enter Executive Call Sign..." : "Enter representative name..."}
                    className="w-full bg-white/3 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan/50"
                    maxLength={24}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[8.5px] uppercase font-black tracking-widest text-white/40 block">
                    {isAdmin ? "OPERATIONS TITLE & CONSOLE STATE" : "පද්ධති තනතුර (Designation / Title)"}
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder={isAdmin ? "e.g. Server Node Controller" : "e.g. Ceylon Tea Broker"}
                    className="w-full bg-white/3 border border-white/10 rounded-lg px-3 py-2 text-xs text-cyan focus:outline-none focus:border-cyan/50"
                    maxLength={32}
                    required
                  />
                </div>

                {/* Avatar Presets Grid */}
                <div className="space-y-1.5">
                  <label className="text-[8.5px] uppercase font-black tracking-widest text-white/40 block">Corporate Insignia (ලෝගෝව තෝරන්න)</label>
                  <div className="grid grid-cols-6 gap-2">
                    {AVATAR_PRESETS.map((preset) => {
                      const PresetIcon = preset.icon;
                      const isSelected = selectedAvatarId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setSelectedAvatarId(preset.id)}
                          className={`w-9 h-9 rounded-lg bg-gradient-to-br ${preset.color} p-[1.5px] transition-all hover:scale-105 active:scale-95 flex items-center justify-center relative ${
                            isSelected ? 'ring-2 ring-cyan shadow-lg' : 'opacity-60 hover:opacity-100'
                          }`}
                          title={preset.label}
                        >
                          <div className="w-full h-full rounded-lg bg-[#0e0e11] flex items-center justify-center">
                            <PresetIcon className={`w-4 h-4 ${preset.text}`} />
                          </div>
                          {isSelected && (
                            <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-cyan rounded-full flex items-center justify-center border border-black">
                              <Check className="w-2.5 h-2.5 text-black stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[8px] text-white/30 block text-right">අභිමත වෙළඳ ලාංඡනයක් තෝරා තහවුරු කරන්න</span>
                </div>

                {message && (
                  <div className="text-[9px] text-[#00f0ff] bg-cyan/5 border border-cyan/10 rounded px-2 py-1.5 leading-snug">
                    {message}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2 border-t border-white/5">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black text-[10px] font-black uppercase tracking-widest py-2.5 rounded-lg transition-all"
                  >
                    {isSaving ? 'SAVE...' : 'යාවත්කාලීන කරන්න (Save Profile)'}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 border border-white/10 hover:bg-white/5 text-white/30 hover:text-red-400 rounded-lg transition-colors"
                    title="පද්ධතියෙන් ඉවත් වන්න (Log Out)"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
