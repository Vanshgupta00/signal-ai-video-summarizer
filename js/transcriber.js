/**
 * transcriber.js
 * Automatic Speech Recognition (ASR) & Live Microphone STT Module
 * Supports in-browser Whisper-tiny neural model and Web Speech API.
 */

export const WHISPER_LANG_MAP = {
  'en-US': 'english',
  'en-GB': 'english',
  'hi-IN': 'hindi',
  'bn-IN': 'bengali',
  'es-ES': 'spanish',
  'fr-FR': 'french',
  'de-DE': 'german',
  'ja-JP': 'japanese',
  'pa-IN': 'punjabi',
  'mr-IN': 'marathi',
  'gu-IN': 'gujarati',
  'ta-IN': 'tamil',
  'te-IN': 'telugu',
  'kn-IN': 'kannada',
  'ml-IN': 'malayalam',
  'ur-PK': 'urdu'
};

let asrPipelinePromise = null;

/**
 * Lazy loads and caches the Transformers.js Whisper-tiny speech recognition pipeline
 * @param {Function} [onProgress] 
 * @returns {Promise<Function>}
 */
export async function getAsrPipeline(onProgress = () => {}) {
  if (asrPipelinePromise) return asrPipelinePromise;

  asrPipelinePromise = (async () => {
    const { pipeline } = await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
    return pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', {
      quantized: true,
      progress_callback: onProgress
    });
  })();

  return asrPipelinePromise;
}

/**
 * Transcribes a 16kHz mono Float32Array PCM audio buffer using in-browser Whisper
 * 
 * @param {Float32Array} audioData 
 * @param {string} [langCode='en-US'] 
 * @param {Function} [onProgress] 
 * @returns {Promise<string>}
 */
export async function transcribeAudioPcm(audioData, langCode = 'en-US', onProgress = () => {}) {
  const transcriber = await getAsrPipeline(onProgress);
  const whisperLang = WHISPER_LANG_MAP[langCode] || 'english';

  const output = await transcriber(audioData, {
    chunk_length_s: 30,
    stride_length_s: 5,
    language: whisperLang,
    task: 'transcribe'
  });

  return (output?.text || "").trim();
}

/**
 * Live Speech-to-Text Transcriber using browser Web Speech API & Web Audio Analyser
 */
export class LiveMicTranscriber {
  constructor(options = {}) {
    this.SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = null;
    this.audioCtx = null;
    this.analyser = null;
    this.micStream = null;
    this.isListening = false;
    this.currentLang = 'hi-IN';

    this.onInterim = options.onInterim || (() => {});
    this.onFinal = options.onFinal || (() => {});
    this.onError = options.onError || (() => {});
    this.onStatus = options.onStatus || (() => {});
  }

  isSupported() {
    return !!this.SpeechRecognitionAPI;
  }

  async start(lang = 'hi-IN') {
    if (!this.isSupported()) {
      throw new Error("Web Speech API is not supported in this browser. Please use Google Chrome, Edge, or Brave.");
    }

    // Clean up previous instance if already running
    if (this.isListening) {
      this.stop();
    }

    this.currentLang = lang;

    // 1. Request microphone stream with voice clarity audio constraints
    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
    } catch (err) {
      throw new Error("Microphone access denied or unavailable. Please grant browser microphone permissions.");
    }

    // 2. Setup Web Audio Analyser for live frequency visualizer
    try {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      const source = this.audioCtx.createMediaStreamSource(this.micStream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      source.connect(this.analyser);
    } catch (audioErr) {
      console.warn("Visualizer audio context initialization notice:", audioErr);
    }

    // 3. Instantiate and configure SpeechRecognition instance
    this.recognition = new this.SpeechRecognitionAPI();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = this.currentLang;

    this.recognition.onresult = (event) => {
      let finalBatch = "";
      let interimBatch = "";

      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalBatch += res[0].transcript + " ";
        } else {
          interimBatch += res[0].transcript;
        }
      }

      if (finalBatch.trim()) {
        this.onFinal(finalBatch.trim());
      }
      this.onInterim(interimBatch);
    };

    this.recognition.onerror = (event) => {
      if (event.error === 'no-speech') return; // Ignore silent gaps
      this.onError(event.error || "Speech recognition error");
    };

    this.recognition.onend = () => {
      // Auto-restart while active
      if (this.isListening && this.recognition) {
        try {
          this.recognition.start();
        } catch (e) {}
      }
    };

    this.recognition.start();
    this.isListening = true;
    this.onStatus("LISTENING");
  }

  async changeLanguage(newLang) {
    this.currentLang = newLang;
    if (this.isListening) {
      this.stop();
      await this.start(newLang);
    }
  }

  stop() {
    this.isListening = false;

    if (this.recognition) {
      this.recognition.onend = null;
      this.recognition.onerror = null;
      this.recognition.onresult = null;
      try { this.recognition.stop(); } catch (e) {}
      this.recognition = null;
    }

    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }

    if (this.audioCtx) {
      try { this.audioCtx.close(); } catch (e) {}
      this.audioCtx = null;
      this.analyser = null;
    }

    this.onStatus("MIC OFF");
    this.onInterim("");
  }

  getFrequencyData() {
    if (!this.analyser) return null;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }
}
