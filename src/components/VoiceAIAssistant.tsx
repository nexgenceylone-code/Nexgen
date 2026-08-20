import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Mic, MicOff, Volume2, VolumeX, X, Play, RefreshCw, 
  Check, ShieldAlert, Navigation, Layers, HelpCircle, Sparkles, AlertTriangle
} from 'lucide-react';
import { speechService, SpeechLanguage } from '../lib/SpeechService';
import { textToSpeechService } from '../lib/TextToSpeechService';
import { useAuth } from '../contexts/AuthContext';

export const VoiceAIAssistant: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isExpanded, setIsExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState<SpeechLanguage>('en-US');
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Transactional safety states
  const [pendingAction, setPendingAction] = useState<{ intent: string; entities: any; rawTranscript: string } | null>(null);
  const [confirmationRequired, setConfirmationRequired] = useState(false);

  const silenceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Sync muted status
    setIsMuted(textToSpeechService.getMutedStatus());
    
    return () => {
      speechService.stopListening();
      textToSpeechService.stop();
    };
  }, []);

  if (!user) return null;

  const toggleMute = () => {
    const muted = textToSpeechService.toggleMute();
    setIsMuted(muted);
  };

  const handleLanguageChange = (lang: SpeechLanguage) => {
    setLanguage(lang);
    speechService.setLanguage(lang);
  };

  const triggerListening = () => {
    // Unlock TextToSpeechService first on user interaction to fix mobile autoplay issues
    textToSpeechService.unlock();

    if (isListening) {
      speechService.stopListening();
      setIsListening(false);
      return;
    }

    setError(null);
    setTranscript('');
    setAiResponse('');
    setIsListening(true);
    
    speechService.startListening(
      (result) => {
        setTranscript(result.transcript);
        
        // Auto detect language
        const detectedLang = speechService.detectLanguageFromText(result.transcript);
        if (detectedLang !== language) {
          setLanguage(detectedLang);
          speechService.setLanguage(detectedLang);
        }

        // Debounce silence to trigger backend action automatically
        if (silenceTimer.current) clearTimeout(silenceTimer.current);
        silenceTimer.current = setTimeout(() => {
          speechService.stopListening();
        }, 1500);
      },
      (err) => {
        setIsListening(false);
        setError(`Speech error: ${err}`);
        textToSpeechService.speakError("Speech recognition failed. Please try again.");
      },
      () => {
        setIsListening(false);
        // Process collected transcript if any
        if (transcript.trim()) {
          sendToVoiceBackend(transcript);
        }
      }
    );
  };

  const sendToVoiceBackend = async (rawText: string, forceConfirm = false) => {
    setLoading(true);
    setError(null);
    try {
      const payload: any = {
        transcript: rawText,
        user: {
          uid: user.uid,
          email: user.email,
          role: user.role || 'business_user',
          companyName: user.companyName || 'Ceylon Trade Enterprise',
          country: user.country || 'Sri Lanka'
        },
        currentLanguage: language
      };

      // If user is confirming a pending action
      if (forceConfirm && pendingAction) {
        payload.transcript = `confirm ${pendingAction.rawTranscript}`;
      }

      const res = await fetch('/api/voice/process-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Voice pipeline communication error.");
      const data = await res.json();

      if (data.actionStatus === "CONFIRMATION_REQUIRED") {
        setPendingAction({
          intent: data.intent,
          entities: data.entities || {},
          rawTranscript: rawText
        });
        setConfirmationRequired(true);
        setAiResponse(data.message);
        await textToSpeechService.speakActionRequired(data.intent);
      } else {
        setAiResponse(data.message);
        setConfirmationRequired(false);
        setPendingAction(null);

        // Vocalize response using Synthesis
        if (data.message && data.message.trim() !== '') {
          console.log("[VoiceAIAssistant] AI response received:", data.message);
          console.log("[VoiceAIAssistant] TTS started.");
          try {
            await textToSpeechService.speak(data.message, language);
            console.log("[VoiceAIAssistant] TTS completed.");
          } catch (ttsErr) {
            console.error("[VoiceAIAssistant] TTS error:", ttsErr);
          }
        } else {
          console.log("[VoiceAIAssistant] AI response was empty, skipping TTS.");
        }

        // Handle client-side dynamic page redirect!
        if (data.navigationTarget) {
          setTimeout(() => {
            if (data.navigationTarget === 'wallet') navigate('/wallet');
            else if (data.navigationTarget === 'rfqs') navigate('/workspace');
            else if (data.navigationTarget === 'deals') navigate('/workspace');
            else if (data.navigationTarget === 'revenue-dashboard') navigate('/admin');
            else if (data.navigationTarget === 'suppliers') navigate('/trade-platform');
            else navigate('/dashboard');
          }, 1500);
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to process voice intent.");
      textToSpeechService.speakError("Failed to reach voice services.");
    } finally {
      setLoading(false);
    }
  };

  const executePendingConfirmed = () => {
    if (pendingAction) {
      sendToVoiceBackend(pendingAction.rawTranscript + " forced-confirmation-override", true);
    }
  };

  const cancelPending = () => {
    setPendingAction(null);
    setConfirmationRequired(false);
    setAiResponse("Action cancelled successfully.");
    textToSpeechService.speak("Action cancelled.");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {!isExpanded ? (
          // Minimized Floating Bubble
          <motion.button
            layoutId="voice-assistant-panel"
            onClick={() => setIsExpanded(true)}
            className="w-14 h-14 bg-violet-600 hover:bg-violet-500 rounded-full flex items-center justify-center shadow-[0_4px_24px_rgba(124,58,237,0.4)] cursor-pointer text-white border border-violet-400/20 active:scale-95 transition-all outline-none"
            whileHover={{ scale: 1.05 }}
          >
            <Mic className="w-6 h-6 animate-pulse" />
          </motion.button>
        ) : (
          // Expanded Interactive Interface
          <motion.div
            layoutId="voice-assistant-panel"
            className="w-80 bg-black/95 border border-white/10 rounded-2xl p-4 shadow-[0_12px_40px_rgba(0,0,0,0.8)] text-white flex flex-col gap-3"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-400" />
                <span className="text-[11px] font-black uppercase tracking-wider text-white/90">Trade Voice AI</span>
              </div>
              <div className="flex items-center gap-1.5">
                {/* Direct TTS Test Button */}
                <button
                  onClick={() => {
                    textToSpeechService.unlock();
                    textToSpeechService.speak("Hello NEXGEN Voice Test", language);
                  }}
                  className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30 hover:bg-violet-500/30 transition-all flex items-center gap-1"
                  title="Test TTS Audio Output"
                >
                  <Play className="w-2.5 h-2.5" /> Test TTS
                </button>
                {/* Language Selectors */}
                <button
                  onClick={() => handleLanguageChange('en-US')}
                  className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold border transition-all ${
                    language === 'en-US' 
                      ? 'bg-violet-500/10 border-violet-500/30 text-violet-300' 
                      : 'border-white/5 text-white/40 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => handleLanguageChange('si-LK')}
                  className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold border transition-all ${
                    language === 'si-LK' 
                      ? 'bg-violet-500/10 border-violet-500/30 text-violet-300' 
                      : 'border-white/5 text-white/40 hover:text-white'
                  }`}
                >
                  සිංහල
                </button>
                <span className="text-white/10">|</span>
                <button 
                  onClick={toggleMute}
                  className="p-1 text-white/50 hover:text-white"
                  title={isMuted ? "Unmute synthesis" : "Mute synthesis"}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button 
                  onClick={() => setIsExpanded(false)}
                  className="p-1 text-white/50 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Display status or prompt */}
            <div className="min-h-16 flex flex-col justify-center bg-white/3 border border-white/5 rounded-xl p-3 text-xs leading-relaxed">
              {loading ? (
                <div className="flex items-center gap-2 text-white/40 font-mono text-[10px]">
                  <RefreshCw className="w-3 h-3 animate-spin text-violet-400" />
                  <span>NEXGEN Multi-Model routing...</span>
                </div>
              ) : error ? (
                <div className="text-rose-400 flex items-start gap-1.5 text-[10px] font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : confirmationRequired ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1 text-amber-400 font-mono text-[9px] font-black uppercase tracking-wider">
                    <ShieldAlert className="w-3 h-3" /> Transaction Security Gate
                  </div>
                  <p className="text-[11px] font-semibold text-white/90">{aiResponse}</p>
                </div>
              ) : aiResponse ? (
                <p className="text-[11px] text-[#a0a7b1]">{aiResponse}</p>
              ) : transcript ? (
                <p className="text-[11px] text-white/90 italic">"{transcript}"</p>
              ) : (
                <span className="text-white/30 text-[10px] text-center uppercase font-mono tracking-wider">
                  {language === 'si-LK' 
                    ? '"මගේ ගනුදෙනු පෙන්වන්න" හෝ "සැපයුම්කරුවන් සොයන්න" පවසන්න' 
                    : 'Say "Show active deals" or "Create cinnamon RFQ draft"'}
                </span>
              )}
            </div>

            {/* Live speech level / visual indicator */}
            {isListening && (
              <div className="flex justify-center items-center gap-1.5 py-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <motion.span
                    key={i}
                    animate={{ height: [4, 16, 4] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.1 }}
                    className="w-1 bg-violet-400 rounded-full"
                  />
                ))}
              </div>
            )}

            {/* Control buttons */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              {confirmationRequired ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={executePendingConfirmed}
                    className="py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold font-mono text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 text-black"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" /> Approve
                  </button>
                  <button
                    onClick={cancelPending}
                    className="py-2 bg-rose-600/30 hover:bg-rose-600/50 rounded-xl font-bold font-mono text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 text-rose-300"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={triggerListening}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border cursor-pointer transition-all ${
                    isListening 
                      ? 'bg-rose-600 border-rose-500 text-white animate-pulse' 
                      : 'bg-violet-600 hover:bg-violet-500 border-violet-500/20 text-white shadow-[0_2px_10px_rgba(124,58,237,0.2)]'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" /> Stop Listening
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" /> {language === 'si-LK' ? 'කතා කරන්න' : 'Activate Voice'}
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Hint guidelines */}
            <div className="text-[9px] font-mono text-[#a0a7b1]/30 text-center uppercase tracking-widest pt-1 border-t border-white/5 flex items-center justify-center gap-1">
              <Layers className="w-3 h-3 text-cyan/40 animate-pulse" /> 
              <span>Secure Dual-Engine (English / Sinhala)</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
