# SIGNAL — Video to Text, AI Summarization & Live Translation Web Application
**Academic Level:** BCA 2nd-Year Project  
**Architecture:** 100% Client-Side In-Browser AI, Open Translation Pipeline & Web Audio API

---

## 📌 Project Overview
**SIGNAL** is an academic software project that converts media and live speech into actionable knowledge. It eliminates the time burden of rewatching hours of recordings by transcribing spoken dialogue and generating structured AI summaries, study notes, and real-time multilingual translations.

The system processes video and audio files **locally in the browser** without transmitting media files to external cloud servers, guaranteeing **complete user privacy, zero operational hosting costs, and offline resilience**.

---

## 🚀 Key Modules & Capabilities

### 1. Multi-View Academic Interface
* **Dashboard:** High-level metrics, system preview equalizer, and quick-action launch pads.
* **Video Transcriber:** End-to-end media workflow (Upload $\rightarrow$ Playback $\rightarrow$ In-Browser Whisper ASR $\rightarrow$ Sentence-Synced Transcript $\rightarrow$ Dual Summarization $\rightarrow$ Study Notes $\rightarrow$ PDF Report).
* **URL Transcriber:** Embeds public YouTube videos side-by-side with subtitles and transcripts for instant AI summarization (with transparent technical separation).
* **Live AI Translator:** Continuous live microphone speech recognition with real-time multi-target translation (Hindi $\rightarrow$ English & Japanese) and authentic browser Text-to-Speech (TTS) vocalization.
* **Transcripts & History:** Persistent local history store in `localStorage` to save, reload, search, export, and delete past sessions.
* **Settings & Viva Notes:** Dynamic Dark/Light Theme toggle, in-browser neural model cache inspector, and examination viva defense notes.

### 2. In-Browser Automatic Speech Recognition (ASR)
* Uses the **Web Audio API** (`OfflineAudioContext`) to extract audio from video (`.mp4`, `.webm`, `.mov`, `.mkv`) and audio (`.mp3`, `.wav`, `.m4a`, `.aac`, `.ogg`) files, resampling to 16,000 Hz single-channel PCM `Float32Array`.
* Executes OpenAI Whisper-tiny via `@xenova/transformers` ONNX WebAssembly directly on the client machine.

### 3. Dual-Engine Summarization & Academic Study Notes
* **Quick Summary (Extractive Statistical NLP):** Unicode-aware sentence scoring algorithm calculating Term-Frequency (TF) weights across non-stopword tokens (natively supports English and Hindi हिन्दी).
* **AI Summary (Abstractive Neural T5):** In-browser sequence-to-sequence neural model (`Xenova/t5-small`) that writes high-level executive syntheses and structured bullet points.
* **Academic Study Notes:** Automatically groups and structures **Topic Overview**, **Core Concepts & Definitions**, **Key Findings & Points**, and **Viva / Exam Takeaways**.

### 4. Live Multi-Target Translation & Speech Synthesis
* Captures voice via the Web Speech API in the selected source language.
* Performs real-time translation using the open MyMemory REST endpoint (free academic tier, no API keys exposed in client code).
* Provides multi-target output (e.g. Hindi spoken $\rightarrow$ simultaneous English & Japanese translations) with one-click **Text-to-Speech (TTS)** playback.

### 5. Professional Unwatermarked PDF Reports
* Generates styled, printable PDF reports containing Document Header, Metadata, Executive AI Summary, Study Notes, and Full Timestamped Transcript with zero watermarks or third-party branding.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | HTML5 Semantic, CSS3 Custom Properties (Tokens) | Multi-view responsive layout, Dark/Light themes |
| **Scripting** | Modern ES6+ JavaScript Modules | Clean separation of concerns |
| **Audio Processing** | Web Audio API (`AudioContext`, `OfflineAudioContext`, `AnalyserNode`) | Decoding audio streams, 16kHz resampling, FFT visualizer |
| **Speech-to-Text (ASR)** | `@xenova/transformers` (`whisper-tiny` ONNX Wasm) | Client-side neural speech recognition without cloud servers |
| **Live Mic STT** | Web Speech API (`SpeechRecognition`) | Real-time continuous voice recognition |
| **Abstractive AI** | `@xenova/transformers` (`t5-small` ONNX Wasm) | In-browser sequence-to-sequence neural summarizer |
| **Extractive NLP** | Statistical TF-IDF & Unicode Word Tokenizer | Instant offline frequency-based summarization |
| **Live Translation** | MyMemory Open Translation API | Genuine real-time multi-target translation |
| **Speech Synthesis (TTS)**| Web Speech Synthesis (`SpeechSynthesisUtterance`) | Native target language vocalization |
| **Session Persistence**| HTML5 Web Storage (`localStorage`) | Local history store for session records |

---

## 📂 Project Directory Structure

```
video-summarizer-bca/
├── index.html              # Main multi-view application interface
├── standalone.html         # Self-contained portable edition
├── README.md               # Complete academic documentation & viva notes
├── css/
│   └── style.css           # Responsive design tokens, themes, cards, modals & toasts
└── js/
    ├── app.js              # Central coordinator, view router, and UI state
    ├── audioProcessor.js   # Web Audio API audio decoding & 16kHz resampling
    ├── captionParser.js    # SRT/VTT parser & sentence-timestamp synchronization
    ├── summarizer.js       # Extractive NLP, T5 Abstractive AI, and Study Notes generator
    ├── transcriber.js      # Whisper-tiny ASR & Web Speech API microphone streaming
    ├── translator.js       # Live multi-target translation engine & Text-to-Speech
    ├── history.js          # Persistent local history manager using localStorage
    └── pdfExporter.js      # Clean, unwatermarked Academic PDF Report generator
```

---

## 💻 How to Run the Project

1. **Using a Local Web Server (Recommended):**
   ```bash
   cd C:\Users\divya\.gemini\antigravity\scratch\video-summarizer-bca
   python -m http.server 8000
   ```
   Open `http://localhost:8000/index.html` in Google Chrome, Microsoft Edge, or Brave.

2. **Direct Browser Double-Click:**
   Double-click `standalone.html` or `index.html` to open directly in any browser.

---

## 🎓 BCA Viva Questions & Answers

### Q1: What is the core concept of this project?
**Answer:** The project is a client-side web application for video-to-text transcription, AI-powered summarization, study notes generation, and live multilingual translation. It converts spoken audio into structured text without requiring backend servers.

### Q2: Why is client-side WebAssembly execution better than a Python backend for this project?
**Answer:**
1. **Zero Server Operating Costs:** Eliminates expensive cloud GPU servers or third-party API subscription costs.
2. **Absolute Privacy:** User videos and audio streams never leave the user's computer.
3. **Offline Reliability:** Once ONNX model weights are downloaded from the CDN, they are cached in IndexedDB for offline operation.

### Q3: What is the difference between Extractive and Abstractive Summarization?
**Answer:**
* **Extractive Summarization:** Uses statistical term frequency (TF-IDF) scoring to select and rank existing sentences based on information density.
* **Abstractive Summarization:** Uses a neural sequence-to-sequence model (T5 Transformer) to understand the context and generate new sentences.

### Q4: How does the Live Translator operate?
**Answer:** Spoken dialogue is captured via the browser's Web Speech API, sent to an open translation REST endpoint to obtain genuine multilingual text (e.g. Hindi $\rightarrow$ English and Japanese), and vocalized via the browser's native `window.speechSynthesis` Text-to-Speech engine.
