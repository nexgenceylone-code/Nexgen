/**
 * Speech Processing Layer for NEXGEN Voice AI Trade Assistant
 * Supports client-side voice capture, language detection, and audio stream routing.
 */

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export type SpeechLanguage = 'en-US' | 'si-LK';

export class SpeechService {
  private recognition: any = null;
  private isListening: boolean = false;
  private currentLanguage: SpeechLanguage = 'en-US';

  constructor() {
    this.initializeRecognition();
  }

  private initializeRecognition() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("[SpeechService] Web Speech API is not supported in this browser environment.");
      return;
    }

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;
      this.recognition.lang = this.currentLanguage;
    } catch (e) {
      console.error("[SpeechService] Failed to initialize SpeechRecognition:", e);
    }
  }

  /**
   * Set speech recognition language.
   * Supports 'en-US' (English) and 'si-LK' (Sinhala).
   */
  public setLanguage(lang: SpeechLanguage) {
    this.currentLanguage = lang;
    if (this.recognition) {
      this.recognition.lang = lang;
    }
    console.log(`[SpeechService] Language configured to: ${lang}`);
  }

  public getLanguage(): SpeechLanguage {
    return this.currentLanguage;
  }

  /**
   * Check if microphone permission has been granted
   */
  public async checkMicrophonePermission(): Promise<boolean> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasMic = devices.some(device => device.kind === 'audioinput');
      if (!hasMic) return false;

      const permissionStatus = await navigator.permissions.query({ name: 'microphone' as any });
      return permissionStatus.state === 'granted';
    } catch (e) {
      console.warn("[SpeechService] Unable to verify permission programmatically:", e);
      // Fallback: try capturing short stream to trigger prompt
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
        return true;
      } catch {
        return false;
      }
    }
  }

  /**
   * Detects the language based on a list of common Sinhala words.
   * Sinhala and English dual-path routing.
   */
  public detectLanguageFromText(text: string): SpeechLanguage {
    const sinhalaKeywords = [
      'ගන්න', 'දෙන්න', 'කීයද', 'මිල', 'සිනමන්', 'කුරුඳු', 'ගනුදෙනු', 
      'වේගවත්', 'ක්‍රියාකාරී', 'සිංහල', 'මගේ', 'කවුද', 'විස්තර', 'අලුත්'
    ];
    
    const lowercaseText = text.toLowerCase();
    const matchesSinhala = sinhalaKeywords.some(keyword => lowercaseText.includes(keyword)) || 
      /[\u0D80-\u0DFF]/.test(text); // Check Unicode range for Sinhala characters

    return matchesSinhala ? 'si-LK' : 'en-US';
  }

  /**
   * Start listening for speech input
   */
  public startListening(
    onResult: (result: SpeechRecognitionResult) => void,
    onError: (error: string) => void,
    onEnd: () => void
  ): void {
    if (this.isListening) {
      console.warn("[SpeechService] Already listening.");
      return;
    }

    if (!this.recognition) {
      this.initializeRecognition();
      if (!this.recognition) {
        onError("SPEECH_API_UNSUPPORTED: Your browser does not support local speech recognition.");
        return;
      }
    }

    this.recognition.onstart = () => {
      this.isListening = true;
      console.log("[SpeechService] Microphone active, listening...");
    };

    this.recognition.onresult = (event: any) => {
      const result = event.results[0][0];
      const transcript = result.transcript;
      const confidence = result.confidence;
      
      console.log(`[SpeechService] Result received: "${transcript}" (Confidence: ${confidence})`);
      onResult({
        transcript,
        confidence,
        isFinal: event.results[0].isFinal
      });
    };

    this.recognition.onerror = (event: any) => {
      console.error("[SpeechService] Error during speech recognition:", event.error);
      this.isListening = false;
      onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log("[SpeechService] Recognition ended.");
      onEnd();
    };

    try {
      this.recognition.start();
    } catch (e: any) {
      console.error("[SpeechService] Failed to start recognition:", e);
      onError(e.message || "Failed to start microphone.");
    }
  }

  /**
   * Stop active listening
   */
  public stopListening(): void {
    if (!this.isListening || !this.recognition) return;
    try {
      this.recognition.stop();
      this.isListening = false;
    } catch (e) {
      console.error("[SpeechService] Error stopping recognition:", e);
    }
  }
}

export const speechService = new SpeechService();
