/**
 * Text-to-Speech Layer for NEXGEN Voice AI Trade Assistant
 * Handles vocalization of response logs, transactional safety prompts, and system guidance.
 */

export class TextToSpeechService {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isMuted: boolean = false;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      // Retrieve voices that are immediately available
      this.voices = this.synth.getVoices();
      
      // Update voices dynamically when browser finishes loading them asynchronously
      this.synth.onvoiceschanged = () => {
        if (this.synth) {
          this.voices = this.synth.getVoices();
          console.log(`[TextToSpeechService] SpeechSynthesis voices loaded asynchronously. Count: ${this.voices.length}`);
        }
      };
    } else {
      console.warn("[TextToSpeechService] Text-to-Speech is not supported in this browser environment.");
    }
  }

  /**
   * Unlocks SpeechSynthesis on mobile browsers.
   * This MUST be called inside a synchronous user gesture/click handler.
   */
  public unlock(): void {
    if (!this.synth) return;
    try {
      console.log("[TextToSpeechService] Attempting to unlock SpeechSynthesis via user gesture...");
      const utterance = new SpeechSynthesisUtterance("");
      utterance.volume = 0; // Silenced utterance to unlock audio context without noise
      this.synth.speak(utterance);
    } catch (e) {
      console.error("[TextToSpeechService] SpeechSynthesis unlock failed:", e);
    }
  }

  /**
   * Speak a given message, automatically choosing the correct voice and rate based on language.
   */
  public speak(text: string, language: 'en-US' | 'si-LK' = 'en-US'): Promise<void> {
    return new Promise((resolve) => {
      console.log("[TextToSpeechService] speak() invoked with text:", text, "language:", language);

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        console.warn("[TextToSpeechService] Speak skipped: window or speechSynthesis is not available.");
        resolve();
        return;
      }

      if (!this.synth) {
        this.synth = window.speechSynthesis;
      }

      if (!this.synth) {
        console.warn("[TextToSpeechService] Speak skipped: SpeechSynthesis not supported at runtime.");
        resolve();
        return;
      }

      console.log(`[TextToSpeechService] Runtime check: synth exists = true, speaking = ${this.synth.speaking}, pending = ${this.synth.pending}, paused = ${this.synth.paused}`);
      
      const availableVoices = this.synth.getVoices() || this.voices;
      console.log(`[TextToSpeechService] Available voices count at runtime: ${availableVoices.length}`);

      if (this.isMuted) {
        console.log("[TextToSpeechService] Speak skipped: Audio is muted.");
        resolve();
        return;
      }

      // Handle empty or blank text responses
      if (!text || !text.trim()) {
        console.warn("[TextToSpeechService] Speak skipped: Received empty or blank text response.");
        resolve();
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        this.currentUtterance = utterance;
        console.log("[TextToSpeechService] Utterance created successfully:", utterance);

        // Force resume in case the synthesis engine was frozen or paused on mobile/desktop
        if (this.synth.paused) {
          console.log("[TextToSpeechService] SpeechSynthesis is currently paused. Resuming engine...");
          this.synth.resume();
        }

        // Configure speech attributes
        utterance.rate = language === 'si-LK' ? 0.95 : 1.0; // Slightly slower rate for Sinhala to sound more natural
        utterance.pitch = 1.05;
        utterance.volume = 1.0;

        let selectedVoice = null;

        if (language === 'si-LK') {
          selectedVoice = availableVoices.find(v => v.lang.toLowerCase() === 'si-lk' || v.lang.toLowerCase().startsWith('si'));
          if (selectedVoice) {
            utterance.lang = 'si-LK';
            console.log(`[TextToSpeechService] Selected Sinhala voice: ${selectedVoice.name} (${selectedVoice.lang})`);
          } else {
            console.warn("[TextToSpeechService] Sinhala (si-LK) voice is not available in this browser. Falling back to English (en-US).");
            selectedVoice = availableVoices.find(v => v.lang.toLowerCase().startsWith('en-us') || v.lang.toLowerCase().startsWith('en') || v.lang.includes('Google US English'));
            utterance.lang = 'en-US';
            utterance.rate = 1.0;
          }
        } else {
          selectedVoice = availableVoices.find(v => v.lang.toLowerCase().startsWith('en-us') || v.lang.toLowerCase().startsWith('en') || v.lang.includes('Google US English'));
          utterance.lang = 'en-US';
          utterance.rate = 1.0;
        }

        if (!selectedVoice) {
          selectedVoice = availableVoices.find(v => v.lang.toLowerCase().startsWith('en')) || availableVoices[0];
        }

        if (selectedVoice) {
          utterance.voice = selectedVoice;
          console.log(`[TextToSpeechService] Final selected voice: ${selectedVoice.name} (${selectedVoice.lang})`);
        } else {
          console.warn("[TextToSpeechService] No matching voice found, using browser default.");
        }

        utterance.onstart = () => {
          console.log(`[TextToSpeechService] Playback started. synth.speaking = ${this.synth?.speaking}, synth.pending = ${this.synth?.pending}`);
        };

        utterance.onend = () => {
          console.log("[TextToSpeechService] Playback completed successfully.");
          this.currentUtterance = null;
          resolve();
        };

        utterance.onerror = (e) => {
          console.error("[TextToSpeechService] Synthesis execution error event:", e.error || e);
          this.currentUtterance = null;
          resolve();
        };

        console.log("[TextToSpeechService] Calling synth.speak(utterance)...");
        this.synth.speak(utterance);
        console.log(`[TextToSpeechService] After speak(): synth.speaking = ${this.synth.speaking}, synth.pending = ${this.synth.pending}`);
      } catch (e) {
        console.error("[TextToSpeechService] Critical error during speak initiation:", e);
        resolve();
      }
    });
  }

  /**
   * Stop active speech playback.
   */
  public stop(): void {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (e) {
        console.error("[TextToSpeechService] Cancel synthesis failed:", e);
      }
    }
    this.currentUtterance = null;
  }

  /**
   * Toggle mute state.
   */
  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stop();
    }
    console.log(`[TextToSpeechService] Audio playback ${this.isMuted ? 'MUTED' : 'UNMUTED'}`);
    return this.isMuted;
  }

  public getMutedStatus(): boolean {
    return this.isMuted;
  }

  /**
   * Speak a secure confirmation warning before vital actions.
   */
  public async speakActionRequired(actionName: string): Promise<void> {
    const text = `Attention required. Please confirm before we execute ${actionName}.`;
    await this.speak(text, 'en-US');
  }

  /**
   * Speak error messages safely.
   */
  public async speakError(errorMsg: string): Promise<void> {
    const text = `Command failed. ${errorMsg}`;
    await this.speak(text, 'en-US');
  }
}

export const textToSpeechService = new TextToSpeechService();
