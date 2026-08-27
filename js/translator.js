/**
 * translator.js
 * Real-Time Multilingual Translation & Speech Synthesis Module
 * Supports Indian & International Languages using MyMemory Open Translation API
 * and Web Speech Synthesis (TTS).
 */

// Categorized Indian & International Languages Map
export const INDIAN_LANGUAGES = {
  'hi': { name: 'Hindi (हिन्दी)', bcp47: 'hi-IN', pair: 'hi' },
  'pa': { name: 'Punjabi (ਪੰਜਾਬੀ)', bcp47: 'pa-IN', pair: 'pa' },
  'bn': { name: 'Bengali (বাংলা)', bcp47: 'bn-IN', pair: 'bn' },
  'mr': { name: 'Marathi (मराठी)', bcp47: 'mr-IN', pair: 'mr' },
  'gu': { name: 'Gujarati (ગુજરાતી)', bcp47: 'gu-IN', pair: 'gu' },
  'ta': { name: 'Tamil (தமிழ்)', bcp47: 'ta-IN', pair: 'ta' },
  'te': { name: 'Telugu (తెలుగు)', bcp47: 'te-IN', pair: 'te' },
  'kn': { name: 'Kannada (ಕನ್ನಡ)', bcp47: 'kn-IN', pair: 'kn' },
  'ml': { name: 'Malayalam (മലയാളം)', bcp47: 'ml-IN', pair: 'ml' },
  'or': { name: 'Odia (ଓଡ଼ିଆ)', bcp47: 'or-IN', pair: 'or' },
  'ur': { name: 'Urdu (اردو)', bcp47: 'ur-PK', pair: 'ur' },
  'ne': { name: 'Nepali (नेपाली)', bcp47: 'ne-NP', pair: 'ne' },
  'as': { name: 'Assamese (অসমীয়া)', bcp47: 'as-IN', pair: 'as' }
};

export const INTERNATIONAL_LANGUAGES = {
  'en': { name: 'English (US)', bcp47: 'en-US', pair: 'en' },
  'es': { name: 'Spanish (Español)', bcp47: 'es-ES', pair: 'es' },
  'fr': { name: 'French (Français)', bcp47: 'fr-FR', pair: 'fr' },
  'de': { name: 'German (Deutsch)', bcp47: 'de-DE', pair: 'de' },
  'ja': { name: 'Japanese (日本語)', bcp47: 'ja-JP', pair: 'ja' },
  'ko': { name: 'Korean (한국어)', bcp47: 'ko-KR', pair: 'ko' },
  'zh': { name: 'Chinese (中文)', bcp47: 'zh-CN', pair: 'zh' },
  'pt': { name: 'Portuguese (Português)', bcp47: 'pt-PT', pair: 'pt' },
  'it': { name: 'Italian (Italiano)', bcp47: 'it-IT', pair: 'it' },
  'nl': { name: 'Dutch (Nederlands)', bcp47: 'nl-NL', pair: 'nl' },
  'ru': { name: 'Russian (Русский)', bcp47: 'ru-RU', pair: 'ru' },
  'ar': { name: 'Arabic (العربية)', bcp47: 'ar-SA', pair: 'ar' },
  'tr': { name: 'Turkish (Türkçe)', bcp47: 'tr-TR', pair: 'tr' },
  'vi': { name: 'Vietnamese (Tiếng Việt)', bcp47: 'vi-VN', pair: 'vi' },
  'id': { name: 'Indonesian (Bahasa Indonesia)', bcp47: 'id-ID', pair: 'id' },
  'pl': { name: 'Polish (Polski)', bcp47: 'pl-PL', pair: 'pl' },
  'sv': { name: 'Swedish (Svenska)', bcp47: 'sv-SE', pair: 'sv' },
  'uk': { name: 'Ukrainian (Українська)', bcp47: 'uk-UA', pair: 'uk' },
  'el': { name: 'Greek (Ελληνικά)', bcp47: 'el-GR', pair: 'el' }
};

export const ALL_TRANSLATION_LANGUAGES = {
  ...INDIAN_LANGUAGES,
  ...INTERNATIONAL_LANGUAGES
};

/**
 * Translates text from source language to target language using MyMemory Open API
 * @param {string} text 
 * @param {string} sourceLang 
 * @param {string} targetLang 
 * @returns {Promise<string>}
 */
export async function translateText(text, sourceLang = 'hi', targetLang = 'en') {
  if (!text || !text.trim()) return "";
  
  if (sourceLang === targetLang) {
    return text.trim();
  }

  const srcInfo = ALL_TRANSLATION_LANGUAGES[sourceLang] || { pair: sourceLang };
  const tgtInfo = ALL_TRANSLATION_LANGUAGES[targetLang] || { pair: targetLang };

  const src = srcInfo.pair;
  const tgt = tgtInfo.pair;

  const endpoint = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.trim())}&langpair=${src}|${tgt}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: Translation service returned an error.`);
    }

    const data = await res.json();
    if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
      const tempEl = document.createElement('div');
      tempEl.innerHTML = data.responseData.translatedText;
      return tempEl.textContent || tempEl.innerText || data.responseData.translatedText;
    } else if (data.responseStatus === 403 || data.responseStatus === 429) {
      throw new Error("Translation rate limit reached. Please wait a moment.");
    } else {
      throw new Error(data.responseDetails || "Unable to translate snippet at this time.");
    }
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error("Translation request timed out.");
    }
    console.error("Translation API error:", err);
    throw new Error(err.message || 'Translation service unavailable.');
  }
}

/**
 * Native Text-to-Speech (TTS) using Web Speech Synthesis API
 * @param {string} text 
 * @param {string} langCode 
 */
export function speakText(text, langCode = 'en') {
  if (!window.speechSynthesis) {
    alert("Text-to-Speech is not supported in this browser.");
    return;
  }

  // Cancel any previous speech to prevent overlapping audio
  window.speechSynthesis.cancel();

  if (!text || !text.trim()) return;

  const utterance = new SpeechSynthesisUtterance(text.trim());
  const langInfo = ALL_TRANSLATION_LANGUAGES[langCode];
  const bcp47 = langInfo ? langInfo.bcp47 : (langCode.includes('-') ? langCode : `${langCode}-${langCode.toUpperCase()}`);
  
  utterance.lang = bcp47;
  utterance.rate = 0.95;

  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(v => v.lang === bcp47 || v.lang.startsWith(langCode));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  window.speechSynthesis.speak(utterance);
}
