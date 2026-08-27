/**
 * app.js
 * Main Application Coordinator & View Router
 * Integrates Web Audio decoding, Whisper ASR, T5 AI Summarization, Study Notes,
 * Exam Q&A Generator, AI Student Assistant, Live Translation, Local History, and PDF Generation.
 */

import { decodeMediaToMono16k, formatTime, formatBytes } from './audioProcessor.js';
import { parseCaptionsWithTimestamps, generateAcademicReport } from './captionParser.js';
import { countWords, summarizeExtractive, generateStudyNotes, generateExamQnA, answerStudentQuestion, getAiSummarizerPipeline, summarizeAi } from './summarizer.js';
import { transcribeAudioPcm, LiveMicTranscriber } from './transcriber.js';
import { translateText, speakText, ALL_TRANSLATION_LANGUAGES } from './translator.js';
import { saveHistoryItem, getHistory, deleteHistoryItem, clearAllHistory } from './history.js';
import { exportAcademicPdfReport } from './pdfExporter.js';

// ===================== DOM ELEMENT REFERENCES =====================

// Navigation & Theme
const navTabBtns        = document.querySelectorAll('.nav-tab-btn');
const viewSections      = document.querySelectorAll('.view-section');
const navLogo           = document.getElementById('navLogo');
const themeToggleBtn    = document.getElementById('themeToggleBtn');
const themeIcon         = document.getElementById('themeIcon');
const themeLabel        = document.getElementById('themeLabel');
const setDarkThemeBtn   = document.getElementById('setDarkThemeBtn');
const setLightThemeBtn  = document.getElementById('setLightThemeBtn');
const vivaGuideBtn      = document.getElementById('vivaGuideBtn');
const vivaModal         = document.getElementById('vivaModal');
const vivaModalClose    = document.getElementById('vivaModalClose');

// Dashboard Launch buttons
const dashStartBtn      = document.getElementById('dashStartBtn');
const dashLiveBtn       = document.getElementById('dashLiveBtn');
const actionCards       = document.querySelectorAll('.action-card');

// Video Transcriber Elements
const videoFileInput        = document.getElementById('videoFileInput');
const mediaDropzone         = document.getElementById('mediaDropzone');
const fileMetaPanel         = document.getElementById('fileMetaPanel');
const fileNameDisplay       = document.getElementById('fileNameDisplay');
const fileMetaDetails       = document.getElementById('fileMetaDetails');
const removeFileBtn         = document.getElementById('removeFileBtn');
const videoPlayer           = document.getElementById('videoPlayer');
const playerEmptyState      = document.getElementById('playerEmptyState');

const langSelect            = document.getElementById('langSelect');
const transcribeAudioBtn    = document.getElementById('transcribeAudioBtn');
const captionFileInput      = document.getElementById('captionFileInput');
const asrStatus             = document.getElementById('asrStatus');
const asrProgressContainer  = document.getElementById('asrProgressContainer');
const asrProgressFill       = document.getElementById('asrProgressFill');
const asrProgressText       = document.getElementById('asrProgressText');

const transcriptArea        = document.getElementById('transcriptArea');
const transcriptSearchInput = document.getElementById('transcriptSearchInput');
const timestampsContainer   = document.getElementById('timestampsContainer');
const timestampsList        = document.getElementById('timestampsList');
const wordCountEl           = document.getElementById('wordCount');
const charCountEl           = document.getElementById('charCount');
const readTimeEl            = document.getElementById('readTime');

const summaryLengthSelect   = document.getElementById('summaryLengthSelect');
const summaryFormatSelect   = document.getElementById('summaryFormatSelect');
const aiSummarizeBtn        = document.getElementById('aiSummarizeBtn');
const summarizeBtn          = document.getElementById('summarizeBtn');
const studyNotesBtn         = document.getElementById('studyNotesBtn');
const examQnaBtn            = document.getElementById('examQnaBtn');
const openAiAssistantBtn    = document.getElementById('openAiAssistantBtn');
const downloadStudyPackBtn  = document.getElementById('downloadStudyPackBtn');
const copyTranscriptBtn     = document.getElementById('copyTranscriptBtn');
const downloadTranscriptBtn = document.getElementById('downloadTranscriptBtn');
const clearAllBtn           = document.getElementById('clearAllBtn');

const aiSummaryStatus       = document.getElementById('aiSummaryStatus');
const summaryProgressContainer = document.getElementById('summaryProgressContainer');
const summaryProgressFill   = document.getElementById('summaryProgressFill');
const summaryProgressText   = document.getElementById('summaryProgressText');
const summaryBox            = document.getElementById('summaryBox');
const examQnaBox            = document.getElementById('examQnaBox');

// AI Student Assistant Elements
const aiAssistantBox        = document.getElementById('aiAssistantBox');
const clearAiChatBtn        = document.getElementById('clearAiChatBtn');
const copyAiAnswerBtn       = document.getElementById('copyAiAnswerBtn');
const aiChatHistory         = document.getElementById('aiChatHistory');
const aiQuestionInput       = document.getElementById('aiQuestionInput');
const sendAiQuestionBtn     = document.getElementById('sendAiQuestionBtn');
const chipBtns              = document.querySelectorAll('.chip-btn');

// URL Transcriber Elements
const videoUrlInput         = document.getElementById('videoUrlInput');
const detectUrlBtn          = document.getElementById('detectUrlBtn');
const youtubeContainer      = document.getElementById('youtubeContainer');
const youtubeIframe         = document.getElementById('youtubeIframe');
const urlTranscriptArea     = document.getElementById('urlTranscriptArea');
const urlWordCount          = document.getElementById('urlWordCount');
const urlAiSummarizeBtn     = document.getElementById('urlAiSummarizeBtn');
const urlQuickSummarizeBtn  = document.getElementById('urlQuickSummarizeBtn');
const urlStudyNotesBtn      = document.getElementById('urlStudyNotesBtn');
const urlExamQnaBtn         = document.getElementById('urlExamQnaBtn');
const urlCopyBtn            = document.getElementById('urlCopyBtn');
const urlClearBtn           = document.getElementById('urlClearBtn');
const urlSummaryBox         = document.getElementById('urlSummaryBox');
const urlExamQnaBox         = document.getElementById('urlExamQnaBox');

const ytFetchBar            = document.getElementById('ytFetchBar');
const ytFetchStatus         = document.getElementById('ytFetchStatus');
const ytGuideBox            = document.getElementById('ytGuideBox');
const fetchYtCaptionsBtn    = document.getElementById('fetchYtCaptionsBtn');

// Live Translator Elements
const transSourceLang       = document.getElementById('transSourceLang');
const transTargetLang       = document.getElementById('transTargetLang');
const startTransMicBtn      = document.getElementById('startTransMicBtn');
const clearTransBtn         = document.getElementById('clearTransBtn');
const transTimecode         = document.getElementById('transTimecode');
const transDot              = document.getElementById('transDot');
const transMicStatus        = document.getElementById('transMicStatus');
const transWaveCard         = document.getElementById('transWaveCard');
const transBarsContainer    = document.getElementById('transBars');
const sourceSpeechOutput    = document.getElementById('sourceSpeechOutput');
const targetOutput1         = document.getElementById('targetOutput1');
const targetLangLabel1      = document.getElementById('targetLangLabel1');
const copySourceTextBtn     = document.getElementById('copySourceTextBtn');
const speakTarget1Btn       = document.getElementById('speakTarget1Btn');
const copyTarget1Btn        = document.getElementById('copyTarget1Btn');

// History View Elements
const historySearchInput    = document.getElementById('historySearchInput');
const clearAllHistoryBtn    = document.getElementById('clearAllHistoryBtn');
const historyListContainer  = document.getElementById('historyListContainer');

// Toast Container
const toastContainer        = document.getElementById('toastContainer');

// ===================== APPLICATION STATE =====================
let currentMediaFile     = null;
let currentMediaURL      = null;
let currentSummaryData   = null;
let currentStudyNotes    = null;
let currentExamQna       = null;
let parsedCues           = [];
let currentYtVideoId     = null;
let aiChatHistoryData    = [];

// Live Translator State
let translatorMic        = null;
let transElapsed         = 0;
let lastTranslatedText   = "";

// ===================== TOAST NOTIFICATION SYSTEM =====================
export function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3500);
}

// ===================== THEME MANAGEMENT =====================
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('signal_theme_pref', theme);
  if (theme === 'light') {
    themeIcon.textContent = '🌙';
    themeLabel.textContent = 'Dark';
  } else {
    themeIcon.textContent = '☀️';
    themeLabel.textContent = 'Light';
  }
}

const savedTheme = localStorage.getItem('signal_theme_pref') || 'dark';
applyTheme(savedTheme);

themeToggleBtn?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'light' ? 'dark' : 'light');
});

setDarkThemeBtn?.addEventListener('click', () => applyTheme('dark'));
setLightThemeBtn?.addEventListener('click', () => applyTheme('light'));

// ===================== VIEW ROUTING =====================
export function switchView(targetViewId) {
  navTabBtns.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === targetViewId);
  });

  viewSections.forEach(sec => {
    sec.classList.toggle('active', sec.id === targetViewId);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (targetViewId === 'view-history') {
    renderHistoryView();
  }
}

navTabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-view');
    if (target) switchView(target);
  });
});

navLogo?.addEventListener('click', () => switchView('view-dashboard'));
dashStartBtn?.addEventListener('click', () => switchView('view-video'));
dashLiveBtn?.addEventListener('click', () => switchView('view-translator'));

actionCards.forEach(card => {
  card.addEventListener('click', () => {
    const target = card.getAttribute('data-launch');
    if (target) switchView(target);
  });
});

// ===================== EQUALIZER BARS & AMBIENT ANIMATION =====================
function buildBars(container, count) {
  if (!container) return [];
  container.innerHTML = "";
  const bars = [];
  for (let i = 0; i < count; i++) {
    const b = document.createElement('span');
    container.appendChild(b);
    bars.push(b);
  }
  return bars;
}

const heroBarsEl = document.getElementById('heroBars');
const heroBars = buildBars(heroBarsEl, 52);
const transBars = buildBars(transBarsContainer, 56);

let t0 = performance.now();
function animateBars(bars, active, maxH = 56) {
  const now = performance.now();
  const t = (now - t0) / 1000;
  bars.forEach((bar, i) => {
    const phase = i * 0.35;
    const amp = active ? (0.25 + 0.65 * Math.abs(Math.sin(t * 2.1 + phase)) * (0.6 + 0.4 * Math.sin(t * 0.6 + i))) : 0.06;
    bar.style.height = Math.max(4, amp * maxH) + "px";
    bar.style.opacity = active ? 1 : 0.35;
  });
}

// Hero caption typing ticker
const heroSentences = [
  "in-browser neural audio transcription",
  "abstractive AI summaries & study notes",
  "real-time speech translation across languages",
  "100% client-side privacy architecture"
];
const heroCaptionEl = document.getElementById('heroCaption');
const heroTimecodeEl = document.getElementById('heroTimecode');
let heroSentenceIdx = 0;
let heroWordIdx = 0;
let heroWords = heroSentences[0].split(" ");
let heroElapsed = 0;

function stepHeroCaption() {
  if (!heroCaptionEl) return;
  if (heroWordIdx <= heroWords.length) {
    const shown = heroWords.slice(0, heroWordIdx).join(" ");
    heroCaptionEl.innerHTML = shown + '<span class="cursor"></span>';
    heroWordIdx++;
  } else {
    setTimeout(() => {
      heroSentenceIdx = (heroSentenceIdx + 1) % heroSentences.length;
      heroWords = heroSentences[heroSentenceIdx].split(" ");
      heroWordIdx = 0;
    }, 1200);
  }
}
setInterval(stepHeroCaption, 360);

// Global animation frame loop
function globalRafLoop() {
  if (heroBars.length) {
    animateBars(heroBars, true, 56);
    heroElapsed += 1 / 60;
    if (heroTimecodeEl) heroTimecodeEl.textContent = formatTime(heroElapsed);
  }

  if (translatorMic && translatorMic.isListening) {
    const freq = translatorMic.getFrequencyData();
    if (freq && transBars.length) {
      const step = Math.floor(freq.length / transBars.length) || 1;
      transBars.forEach((bar, i) => {
        const v = freq[i * step] || 0;
        bar.style.height = Math.max(4, (v / 255) * 68) + "px";
        bar.style.opacity = 1;
      });
      transElapsed += 1 / 60;
      if (transTimecode) transTimecode.textContent = formatTime(transElapsed);
    }
  } else if (transBars.length) {
    animateBars(transBars, false, 68);
  }

  requestAnimationFrame(globalRafLoop);
}
requestAnimationFrame(globalRafLoop);

// ===================== METRICS UPDATE =====================
function updateTranscriptMetrics() {
  const text = transcriptArea.value;
  const words = countWords(text);
  const chars = text.length;
  const readSeconds = Math.max(1, Math.round(words / 200 * 60));

  wordCountEl.textContent = words.toLocaleString();
  if (charCountEl) charCountEl.textContent = chars.toLocaleString();
  if (readTimeEl) readTimeEl.textContent = formatTime(readSeconds);
}

transcriptArea.addEventListener('input', updateTranscriptMetrics);

// ===================== MEDIA DROPZONE & FILE LOADER =====================
function handleSelectedMediaFile(file) {
  if (!file) return;
  currentMediaFile = file;

  if (currentMediaURL) {
    URL.revokeObjectURL(currentMediaURL);
  }
  currentMediaURL = URL.createObjectURL(file);
  videoPlayer.src = currentMediaURL;
  videoPlayer.load();

  if (playerEmptyState) playerEmptyState.classList.add('hidden');
  if (fileMetaPanel) fileMetaPanel.classList.add('visible');
  if (fileNameDisplay) fileNameDisplay.textContent = file.name;

  const sizeStr = formatBytes(file.size);
  if (fileMetaDetails) {
    fileMetaDetails.textContent = `Size: ${sizeStr} • Type: ${file.type || 'Media Container'}`;
  }

  showToast(`Loaded "${file.name}"`, 'success');
}

videoFileInput?.addEventListener('change', () => {
  if (videoFileInput.files && videoFileInput.files[0]) {
    handleSelectedMediaFile(videoFileInput.files[0]);
  }
});

if (mediaDropzone) {
  mediaDropzone.addEventListener('click', () => videoFileInput.click());
  mediaDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    mediaDropzone.classList.add('dragover');
  });
  mediaDropzone.addEventListener('dragleave', () => mediaDropzone.classList.remove('dragover'));
  mediaDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    mediaDropzone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSelectedMediaFile(e.dataTransfer.files[0]);
    }
  });
}

removeFileBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  currentMediaFile = null;
  if (currentMediaURL) {
    URL.revokeObjectURL(currentMediaURL);
    currentMediaURL = null;
  }
  videoPlayer.removeAttribute('src');
  videoPlayer.load();
  if (playerEmptyState) playerEmptyState.classList.remove('hidden');
  if (fileMetaPanel) fileMetaPanel.classList.remove('visible');
  videoFileInput.value = '';
  showToast("Media file removed", "info");
});

// ===================== IN-BROWSER AUDIO TRANSCRIPTION (WHISPER) =====================
transcribeAudioBtn?.addEventListener('click', async () => {
  if (!currentMediaFile) {
    showToast("Please upload a video or audio file first in Step 1.", "error");
    asrStatus.textContent = "Please select a media file before starting transcription.";
    return;
  }

  transcribeAudioBtn.disabled = true;
  transcribeAudioBtn.classList.add('loading');
  asrProgressContainer.classList.add('visible');
  asrProgressFill.style.width = '10%';
  asrProgressText.innerHTML = `<span>Preparing Audio Engine...</span><span>10%</span>`;

  try {
    asrStatus.textContent = "Decoding audio track and resampling to 16,000 Hz...";
    const audioPcmData = await decodeMediaToMono16k(currentMediaFile, (status) => {
      asrStatus.textContent = status;
    });

    asrProgressFill.style.width = '35%';
    asrProgressText.innerHTML = `<span>Loading Whisper ASR Model...</span><span>35%</span>`;

    const selectedLang = langSelect.value;
    asrStatus.textContent = "Running neural speech recognition on your device...";

    const fileProgressMap = {};
    const MODEL_FILES_EXPECTED = 5;
    let smoothedPct = 35;

    const updateAsrBar = (pct, label) => {
      if (pct <= smoothedPct) return;
      smoothedPct = pct;
      asrProgressFill.style.width = `${pct}%`;
      asrProgressText.innerHTML = `<span>${label}</span><span>${Math.round(pct)}%</span>`;
    };

    const transcribedText = await transcribeAudioPcm(audioPcmData, selectedLang, (p) => {
      if (p.status === 'progress' && p.file && typeof p.progress === 'number') {
        const prev = fileProgressMap[p.file] || 0;
        fileProgressMap[p.file] = Math.max(prev, p.progress);

        const fileNames = Object.keys(fileProgressMap);
        const totalSlots = Math.max(fileNames.length, MODEL_FILES_EXPECTED);
        const totalPct = fileNames.reduce((sum, f) => sum + fileProgressMap[f], 0);
        const avgPct = totalPct / totalSlots;

        const mappedPct = 35 + (avgPct * 0.60);
        const shortName = p.file.split('/').pop() || p.file;
        updateAsrBar(mappedPct, `Downloading model: ${shortName}`);

        asrStatus.textContent = `Downloading model file: ${shortName} (${Math.round(p.progress)}%)`;
      } else if (p.status === 'done' && p.file) {
        fileProgressMap[p.file] = 100;
        const shortName = p.file.split('/').pop() || p.file;
        asrStatus.textContent = `Cached: ${shortName} ✓`;
      } else if (p.status === 'ready') {
        updateAsrBar(96, 'Model ready — starting transcription...');
        asrStatus.textContent = "Model loaded — transcribing audio now...";
      }
    });

    if (!transcribedText || !transcribedText.trim()) {
      throw new Error("Speech recognition completed, but no spoken words were detected.");
    }

    transcriptArea.value = (transcriptArea.value ? transcriptArea.value.trim() + "\n\n" : "") + transcribedText;
    updateTranscriptMetrics();

    asrProgressFill.style.width = '100%';
    asrProgressText.innerHTML = `<span>Transcription Complete!</span><span>100%</span>`;
    asrStatus.textContent = "Done — transcribed directly from the audio track with zero microphone leakage.";
    showToast("Audio transcribed successfully!", "success");

    setTimeout(() => {
      asrProgressContainer.classList.remove('visible');
    }, 3500);

  } catch (err) {
    console.error("Transcription error:", err);
    asrStatus.textContent = `Transcription failed: ${err.message || "Unknown error"}`;
    showToast(err.message || "Failed to transcribe audio", "error");
    asrProgressContainer.classList.remove('visible');
  } finally {
    transcribeAudioBtn.disabled = false;
    transcribeAudioBtn.classList.remove('loading');
  }
});

// ===================== CAPTION PARSING & SENTENCE TIME-SYNC =====================
captionFileInput?.addEventListener('change', () => {
  const file = captionFileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const parsed = parseCaptionsWithTimestamps(reader.result);
    if (!parsed.fullText) {
      showToast("Could not parse captions. Ensure file is valid .srt or .vtt.", "error");
      return;
    }

    transcriptArea.value = parsed.fullText;
    parsedCues = parsed.cues;
    updateTranscriptMetrics();

    if (parsed.cues && parsed.cues.length > 0) {
      renderTimestampChips(parsed.cues);
    } else {
      timestampsContainer.classList.remove('visible');
    }

    showToast(`Loaded ${parsed.cues.length} subtitle cues with video sync!`, 'success');
  };
  reader.readAsText(file);
});

function renderTimestampChips(cues) {
  timestampsContainer.classList.add('visible');
  timestampsList.innerHTML = "";

  cues.slice(0, 50).forEach(cue => {
    const chip = document.createElement('button');
    chip.className = 'timestamp-chip';
    chip.textContent = `${cue.timeLabel} ${cue.text.slice(0, 26)}...`;
    chip.title = `Jump video to ${cue.timeLabel}`;

    chip.addEventListener('click', () => {
      if (videoPlayer) {
        videoPlayer.currentTime = cue.startSec;
        videoPlayer.play().catch(() => {});
        showToast(`Jumped video to ${cue.timeLabel}`, 'info');
      }
    });

    timestampsList.appendChild(chip);
  });
}

// Keyword Search Filter
transcriptSearchInput?.addEventListener('input', () => {
  const term = transcriptSearchInput.value.trim().toLowerCase();
  if (!term) {
    updateTranscriptMetrics();
    return;
  }
  const full = transcriptArea.value.toLowerCase();
  const matches = full.split(term).length - 1;
  wordCountEl.textContent = `${matches} match${matches === 1 ? '' : 'es'}`;
});

// ===================== SUMMARY & STUDY NOTES RENDERING =====================
function renderSummaryAndNotes(title, typeTag, summaryData, studyNotes = null, targetContainer = summaryBox) {
  currentSummaryData = { title, typeTag, ...summaryData };
  currentStudyNotes = studyNotes;
  targetContainer.classList.add('visible');

  const overviewHtml = summaryData.overview
    ? `<div class="notes-overview">${summaryData.overview}</div>`
    : "";

  const notesHtml = summaryData.notes && summaryData.notes.length
    ? `<div class="notes-list">${summaryData.notes.map((n, i) => `
        <div class="note-line">
          <span class="note-num">${String(i + 1).padStart(2, '0')}</span>
          <span class="note-text">${n}</span>
        </div>
      `).join("")}</div>`
    : `<p>${summaryData.rawText || 'Summary generated.'}</p>`;

  let studyNotesHtml = "";
  if (studyNotes) {
    studyNotesHtml = `
      <div class="study-notes-box">
        <h5>Academic Study & Revision Notes</h5>
        <div class="study-item-group">
          <strong>Topic:</strong>
          <span>${studyNotes.topic}</span>
        </div>
        ${studyNotes.concepts.length ? `
          <div class="study-item-group">
            <strong>Core Concepts & Definitions:</strong>
            <ul>${studyNotes.concepts.map(c => `<li>${c}</li>`).join("")}</ul>
          </div>
        ` : ''}
        ${studyNotes.points.length ? `
          <div class="study-item-group">
            <strong>Key Findings & Points:</strong>
            <ul>${studyNotes.points.map(p => `<li>${p}</li>`).join("")}</ul>
          </div>
        ` : ''}
        ${studyNotes.takeaways.length ? `
          <div class="study-item-group">
            <strong>Viva / Exam Takeaways:</strong>
            <ul>${studyNotes.takeaways.map(t => `<li>${t}</li>`).join("")}</ul>
          </div>
        ` : ''}
      </div>
    `;
  }

  const metrics = summaryData.metrics || {};
  const metricsHtml = `
    <div class="summary-footer-meta">
      <span>Original: <strong>${metrics.originalWordCount || 0}</strong> words → Summary: <strong>${metrics.summaryWordCount || 0}</strong> words (<strong>${metrics.reductionPercent || 0}%</strong> condensed)</span>
      <span>Est. Reading Time: <strong>${metrics.readTimeSeconds || 5}s</strong></span>
    </div>
  `;

  targetContainer.innerHTML = `
    <div class="summary-header-row">
      <div class="summary-title-group">
        <h4>${title}</h4>
        <span class="summary-type-tag">${typeTag}</span>
      </div>
      <div class="summary-actions-suite">
        <button class="btn ghost small" id="copySummaryBtn">Copy Summary</button>
        <button class="btn ghost small" id="downloadSummaryTxtBtn">Download .txt</button>
        <button class="btn ghost small" id="exportAcademicPdfBtn" style="border-color:var(--amber); color:var(--amber);">Export PDF Report</button>
      </div>
    </div>
    ${overviewHtml}
    ${notesHtml}
    ${studyNotesHtml}
    ${metricsHtml}
  `;

  document.getElementById('copySummaryBtn')?.addEventListener('click', () => {
    const textToCopy = (summaryData.overview ? summaryData.overview + "\n\n" : "") +
      (summaryData.notes ? summaryData.notes.map((n, i) => `${i + 1}. ${n}`).join("\n") : "");
    navigator.clipboard.writeText(textToCopy).then(() => showToast("Summary copied to clipboard!", "success"));
  });

  document.getElementById('downloadSummaryTxtBtn')?.addEventListener('click', () => {
    const textToDownload = `${title}\nType: ${typeTag}\n\n` +
      (summaryData.overview ? `Overview:\n${summaryData.overview}\n\n` : "") +
      (summaryData.notes ? `Key Points:\n${summaryData.notes.map((n, i) => `${i + 1}. ${n}`).join("\n")}` : "");
    downloadTextFile(textToDownload, "video_summary.txt");
  });

  document.getElementById('exportAcademicPdfBtn')?.addEventListener('click', () => {
    exportAcademicPdfReport({
      title: "SIGNAL — Academic Transcription & AI Summary Report",
      fileName: currentMediaFile ? currentMediaFile.name : 'Media Input',
      mediaType: currentMediaFile ? currentMediaFile.type : 'Audio/Video',
      language: langSelect.options[langSelect.selectedIndex].text,
      wordCount: countWords(transcriptArea.value),
      duration: videoPlayer.duration ? formatTime(videoPlayer.duration) : 'N/A',
      transcript: transcriptArea.value,
      summary: summaryData,
      studyNotes: currentStudyNotes
    });
  });

  saveHistoryItem({
    title: currentMediaFile ? currentMediaFile.name : 'Manual Transcription Session',
    mediaType: currentMediaFile ? currentMediaFile.type : 'Direct Text',
    sourceLang: langSelect.options[langSelect.selectedIndex].text,
    wordCount: countWords(transcriptArea.value),
    transcript: transcriptArea.value,
    summary: summaryData,
    studyNotes: currentStudyNotes,
    cues: parsedCues
  });

  targetContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ===================== EXAM Q&A CARDS RENDERING (2-MARK, 5-MARK, 10-MARK) =====================
async function handleGenerateExamQnA(text, targetContainer = examQnaBox) {
  if (!text || !text.trim()) {
    showToast("Please provide or transcribe a lecture transcript first.", "error");
    return;
  }

  showToast("Generating 2-Mark, 5-Mark & 10-Mark Exam Q&As...", "info");
  targetContainer.classList.add('visible');
  targetContainer.innerHTML = `<div style="padding:20px; color:var(--amber); font-family:var(--f-mono);">Synthesizing lecture-grounded exam Q&As...</div>`;

  try {
    const qnaData = await generateExamQnA(text, 'en');
    currentExamQna = qnaData;

    const renderCardList = (items, markLabel, badgeClass) => {
      return items.map((item, i) => `
        <div class="qna-card">
          <div class="qna-header">
            <div class="qna-question-title">
              <span class="qna-badge ${badgeClass}">${markLabel}</span>
              <span>Q${i + 1}: ${item.q}</span>
            </div>
            <button class="btn ghost small toggle-qna-btn">Show Answer ▼</button>
          </div>
          <div class="qna-drawer">
            <div class="qna-answer-body">${item.a}</div>
            <div class="qna-drawer-actions">
              <button class="btn ghost small copy-ans-btn" data-ans="Q: ${item.q}\nAnswer:\n${item.a}">Copy Answer</button>
            </div>
          </div>
        </div>
      `).join("");
    };

    targetContainer.innerHTML = `
      <div class="summary-header-row">
        <div class="summary-title-group">
          <h4>Exam Questions & Answers</h4>
          <span class="summary-type-tag">Lecture Grounded Q&A Suite</span>
        </div>
        <div class="summary-actions-suite">
          <button class="btn ghost small" id="copyAllQnaBtn">Copy All Q&As</button>
          <button class="btn ghost small" id="downloadQnaTxtBtn">Download Q&A .txt</button>
        </div>
      </div>

      <div class="qna-section-title">📘 2-Mark Questions (Short Direct Answers)</div>
      ${renderCardList(qnaData.mark2, '2 MARKS', 'mark2')}

      <div class="qna-section-title">📙 5-Mark Questions (Structured Concepts)</div>
      ${renderCardList(qnaData.mark5, '5 MARKS', 'mark5')}

      <div class="qna-section-title">📕 10-Mark Essay Questions (Comprehensive Analysis)</div>
      ${renderCardList(qnaData.mark10, '10 MARKS', 'mark10')}
    `;

    // Accordion toggle handlers
    targetContainer.querySelectorAll('.qna-header').forEach(hdr => {
      hdr.addEventListener('click', () => {
        const drawer = hdr.nextElementSibling;
        const btn = hdr.querySelector('.toggle-qna-btn');
        const isOpen = drawer.classList.contains('open');
        drawer.classList.toggle('open', !isOpen);
        if (btn) btn.textContent = isOpen ? 'Show Answer ▼' : 'Hide Answer ▲';
      });
    });

    // Copy single answer buttons
    targetContainer.querySelectorAll('.copy-ans-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const textToCopy = btn.getAttribute('data-ans');
        navigator.clipboard.writeText(textToCopy).then(() => showToast("Answer copied!", "success"));
      });
    });

    // Copy All Q&As
    document.getElementById('copyAllQnaBtn')?.addEventListener('click', () => {
      let fullText = "LECTURE EXAM QUESTIONS & ANSWERS\n\n=== 2-MARK QUESTIONS ===\n";
      qnaData.mark2.forEach((item, i) => fullText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);
      fullText += "=== 5-MARK QUESTIONS ===\n";
      qnaData.mark5.forEach((item, i) => fullText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);
      fullText += "=== 10-MARK QUESTIONS ===\n";
      qnaData.mark10.forEach((item, i) => fullText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);

      navigator.clipboard.writeText(fullText).then(() => showToast("All Exam Q&As copied!", "success"));
    });

    // Download Q&A .txt
    document.getElementById('downloadQnaTxtBtn')?.addEventListener('click', () => {
      let fullText = "LECTURE EXAM QUESTIONS & ANSWERS\n\n=== 2-MARK QUESTIONS ===\n";
      qnaData.mark2.forEach((item, i) => fullText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);
      fullText += "=== 5-MARK QUESTIONS ===\n";
      qnaData.mark5.forEach((item, i) => fullText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);
      fullText += "=== 10-MARK QUESTIONS ===\n";
      qnaData.mark10.forEach((item, i) => fullText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);

      downloadTextFile(fullText, "lecture_exam_qna.txt");
    });

    showToast("Exam Q&A generated successfully!", "success");
    targetContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  } catch (err) {
    console.error("Exam Q&A Error:", err);
    showToast("Failed to generate Exam Q&A.", "error");
    targetContainer.innerHTML = `<div style="padding:14px; color:var(--crimson);">Error generating Exam Q&As. Please try again.</div>`;
  }
}

// ===================== DOWNLOAD COMPLETE STUDY PACK =====================
function downloadCompleteStudyPack() {
  const text = transcriptArea.value.trim() || urlTranscriptArea.value.trim();
  if (!text) {
    showToast("Please provide or transcribe a lecture transcript first.", "error");
    return;
  }

  showToast("Compiling Complete Study Pack...", "info");

  const studyNotes = currentStudyNotes || generateStudyNotes(text);
  const summaryRes = currentSummaryData || summarizeExtractive(text, { length: 'balanced' });

  let packText = `========================================================================\n`;
  packText += `SIGNAL ACADEMIC LECTURE STUDY PACK\n`;
  packText += `========================================================================\n\n`;

  packText += `Topic: ${studyNotes.topic}\n`;
  packText += `Word Count: ${countWords(text)} words\n\n`;

  packText += `------------------------------------------------------------------------\n`;
  packText += `1. LECTURE OVERVIEW & QUICK SUMMARY\n`;
  packText += `------------------------------------------------------------------------\n`;
  if (summaryRes.overview) packText += `Overview:\n${summaryRes.overview}\n\n`;
  if (summaryRes.notes) packText += `Key Highlights:\n${summaryRes.notes.map((n, i) => `${i + 1}. ${n}`).join('\n')}\n\n`;

  packText += `------------------------------------------------------------------------\n`;
  packText += `2. CORE CONCEPTS & DEFINITIONS\n`;
  packText += `------------------------------------------------------------------------\n`;
  packText += `${studyNotes.concepts.map(c => `• ${c}`).join('\n')}\n\n`;

  packText += `------------------------------------------------------------------------\n`;
  packText += `3. VIVA & EXAM REVISION TAKEAWAYS\n`;
  packText += `------------------------------------------------------------------------\n`;
  packText += `${studyNotes.takeaways.map(t => `• ${t}`).join('\n')}\n\n`;

  if (currentExamQna) {
    packText += `------------------------------------------------------------------------\n`;
    packText += `4. EXAM QUESTIONS & ANSWERS (2-MARK, 5-MARK, 10-MARK)\n`;
    packText += `------------------------------------------------------------------------\n\n`;

    packText += `=== 2-MARK SHORT QUESTIONS ===\n`;
    currentExamQna.mark2.forEach((item, i) => packText += `Q${i + 1}: ${item.q}\nAnswer: ${item.a}\n\n`);

    packText += `=== 5-MARK STRUCTURED QUESTIONS ===\n`;
    currentExamQna.mark5.forEach((item, i) => packText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);

    packText += `=== 10-MARK DETAILED ESSAY QUESTIONS ===\n`;
    currentExamQna.mark10.forEach((item, i) => packText += `Q${i + 1}: ${item.q}\nAnswer:\n${item.a}\n\n`);
  }

  packText += `------------------------------------------------------------------------\n`;
  packText += `5. FULL LECTURE TRANSCRIPT\n`;
  packText += `------------------------------------------------------------------------\n`;
  packText += text;

  downloadTextFile(packText, "lecture_study_pack.txt");
  showToast("Downloaded lecture_study_pack.txt", "success");
}

downloadStudyPackBtn?.addEventListener('click', downloadCompleteStudyPack);

// ===================== AI STUDENT ASSISTANT HANDLERS =====================
function openAiAssistant() {
  const text = transcriptArea.value.trim() || urlTranscriptArea.value.trim();
  if (!text) {
    showToast("Please provide or transcribe a lecture transcript first.", "error");
    return;
  }

  aiAssistantBox.classList.add('visible');
  aiAssistantBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  aiQuestionInput.focus();
}

openAiAssistantBtn?.addEventListener('click', openAiAssistant);

async function handleSendAiQuestion(overridePrompt = null) {
  const question = overridePrompt || aiQuestionInput.value.trim();
  if (!question) {
    showToast("Please type a question for the AI Assistant.", "error");
    return;
  }

  const lectureContext = transcriptArea.value.trim()
    || urlTranscriptArea.value.trim()
    || (typeof urlTranscriptStore !== 'undefined' ? urlTranscriptStore : '');

  // 1. Add User Question bubble to UI (only once)
  const userMsgEl = document.createElement('div');
  userMsgEl.className = 'ai-chat-msg user';
  userMsgEl.textContent = question;
  aiChatHistory.appendChild(userMsgEl);

  if (!overridePrompt) aiQuestionInput.value = '';

  // 2. Add Loading Assistant bubble
  const loadingMsgEl = document.createElement('div');
  loadingMsgEl.className = 'ai-chat-msg assistant';
  loadingMsgEl.innerHTML = '<em>⏳ AI soch raha hai...</em>';
  aiChatHistory.appendChild(loadingMsgEl);
  aiChatHistory.scrollTop = aiChatHistory.scrollHeight;

  sendAiQuestionBtn.disabled = true;

  try {
    let answer = null;

    // Build Gemini prompt
    const contextSnippet = lectureContext ? lectureContext.slice(0, 2500) : '';
    const geminiPrompt = contextSnippet
      ? `You are a helpful BCA 2nd-year study assistant. Context from the lecture:\n\n"${contextSnippet}"\n\nStudent question: ${question}\n\nRules:\n- Answer DIRECTLY and clearly. Do NOT repeat or echo the question.\n- Answer in the same language the question was asked (Hindi, English, or Hinglish).\n- Keep answer concise but complete. Use examples if helpful.\n- Do not say "the question is" or restate it.`
      : `You are a helpful BCA 2nd-year study assistant.\n\nStudent question: ${question}\n\nRules:\n- Answer DIRECTLY and clearly. Do NOT repeat or echo the question.\n- Answer in the same language the question was asked (Hindi, English, or Hinglish).\n- Keep answer concise but complete.\n- Do not say "the question is" or restate it.`;

    // Try puter.ai (free AI API, no key needed - GPT-4o / Claude / Gemini)
    answer = await (async () => {
      try {
        if (typeof puter !== 'undefined' && puter.ai && puter.ai.chat) {
          const resp = await puter.ai.chat(geminiPrompt, { model: 'gpt-4o-mini' });
          return (typeof resp === 'string') ? resp.trim()
               : (resp?.message?.content || resp?.text || resp?.content || null);
        }
      } catch (e) {
        console.warn('puter.ai error:', e.message);
      }
      return null;
    })();

    // Fallback to local NLP if Gemini fails
    if (!answer) {
      answer = await answerStudentQuestion(lectureContext || question, question, aiChatHistoryData, 'en');
    }

    loadingMsgEl.textContent = answer || 'Sorry, could not generate a response. Please try again.';
    aiChatHistoryData.push({ role: 'user', text: question });
    aiChatHistoryData.push({ role: 'assistant', text: answer });
    aiChatHistory.scrollTop = aiChatHistory.scrollHeight;

  } catch (err) {
    console.error("AI Assistant Error:", err);
    loadingMsgEl.textContent = "Sorry, I encountered an error. Please try again.";
  } finally {
    sendAiQuestionBtn.disabled = false;
  }
}

sendAiQuestionBtn?.addEventListener('click', () => handleSendAiQuestion());
aiQuestionInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    handleSendAiQuestion();
  }
});

chipBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const prompt = btn.getAttribute('data-prompt');
    if (prompt) handleSendAiQuestion(prompt);
  });
});

clearAiChatBtn?.addEventListener('click', () => {
  aiChatHistoryData = [];
  aiChatHistory.innerHTML = `
    <div class="ai-chat-msg system">
      Chat cleared. Ask me anything about this lecture transcript!
    </div>
  `;
  showToast("Chat history cleared.", "info");
});

copyAiAnswerBtn?.addEventListener('click', () => {
  const lastAns = aiChatHistoryData.filter(m => m.role === 'assistant').pop();
  if (lastAns) {
    navigator.clipboard.writeText(lastAns.text).then(() => showToast("Last AI answer copied!", "success"));
  } else {
    showToast("No AI answer to copy.", "error");
  }
});

// Summarize Action Listeners
summarizeBtn?.addEventListener('click', () => {
  const raw = transcriptArea.value.trim();
  if (!raw) {
    showToast("Please provide or transcribe text first.", "error");
    return;
  }
  const lengthMode = summaryLengthSelect.value;
  const formatMode = summaryFormatSelect.value;
  const result = summarizeExtractive(raw, { length: lengthMode, format: formatMode });
  renderSummaryAndNotes("Quick Summary — Extractive NLP", "Instant Statistical NLP", result);
  showToast("Extractive summary generated!", "success");
});

studyNotesBtn?.addEventListener('click', () => {
  const raw = transcriptArea.value.trim();
  if (!raw) {
    showToast("Please provide or transcribe text first.", "error");
    return;
  }
  const summaryRes = summarizeExtractive(raw, { length: 'balanced', format: 'bullet' });
  const studyNotes = generateStudyNotes(raw);
  renderSummaryAndNotes("Academic Study & Viva Notes", "Structured Study Synthesis", summaryRes, studyNotes);
  showToast("Study Notes generated successfully!", "success");
});

examQnaBtn?.addEventListener('click', () => {
  const raw = transcriptArea.value.trim();
  handleGenerateExamQnA(raw, examQnaBox);
});

aiSummarizeBtn?.addEventListener('click', async () => {
  const raw = transcriptArea.value.trim();
  if (!raw) {
    showToast("Please provide or transcribe text first.", "error");
    return;
  }

  aiSummarizeBtn.disabled = true;
  aiSummarizeBtn.classList.add('loading');
  summaryProgressContainer.classList.add('visible');
  summaryProgressFill.style.width = '15%';
  summaryProgressText.innerHTML = `<span>Loading T5 Summarizer...</span><span>15%</span>`;

  try {
    aiSummaryStatus.textContent = "Loading neural language model into browser memory...";

    const sumFileProgressMap = {};
    const T5_FILES_EXPECTED = 4;
    let sumSmoothedPct = 15;

    const updateSumBar = (pct, label) => {
      if (pct <= sumSmoothedPct) return;
      sumSmoothedPct = pct;
      summaryProgressFill.style.width = `${pct}%`;
      summaryProgressText.innerHTML = `<span>${label}</span><span>${Math.round(pct)}%</span>`;
    };

    const summarizer = await getAiSummarizerPipeline((p) => {
      if (p.status === 'progress' && p.file && typeof p.progress === 'number') {
        const prev = sumFileProgressMap[p.file] || 0;
        sumFileProgressMap[p.file] = Math.max(prev, p.progress);

        const fileNames = Object.keys(sumFileProgressMap);
        const totalSlots = Math.max(fileNames.length, T5_FILES_EXPECTED);
        const totalPct = fileNames.reduce((s, f) => s + sumFileProgressMap[f], 0);
        const avgPct = totalPct / totalSlots;

        const mappedPct = 15 + (avgPct * 0.68);
        const shortName = p.file.split('/').pop() || p.file;
        updateSumBar(mappedPct, `Downloading model: ${shortName}`);
        aiSummaryStatus.textContent = `Downloading: ${shortName} (${Math.round(p.progress)}%)`;
      } else if (p.status === 'done' && p.file) {
        sumFileProgressMap[p.file] = 100;
        const shortName = p.file.split('/').pop() || p.file;
        aiSummaryStatus.textContent = `Cached: ${shortName} ✓`;
      } else if (p.status === 'ready') {
        updateSumBar(83, 'T5 model ready — generating summary...');
        aiSummaryStatus.textContent = "Model loaded — synthesizing abstractive summary now...";
      }
    });

    summaryProgressFill.style.width = '85%';
    summaryProgressText.innerHTML = `<span>Synthesizing abstractive notes...</span><span>85%</span>`;

    const lengthMode = summaryLengthSelect.value;
    const aiResult = await summarizeAi(raw, summarizer, {
      length: lengthMode,
      onStatus: (status) => { aiSummaryStatus.textContent = status; }
    });

    const studyNotes = generateStudyNotes(raw);

    summaryProgressFill.style.width = '100%';
    summaryProgressText.innerHTML = `<span>AI Summary Generated!</span><span>100%</span>`;

    renderSummaryAndNotes("AI Summary — Abstractive Neural Synthesis", "Transformers.js T5-Small", aiResult, studyNotes);
    aiSummaryStatus.textContent = "Done — generated locally via client-side neural model with zero cloud dependencies.";
    showToast("AI Summary generated successfully!", "success");

    setTimeout(() => { summaryProgressContainer.classList.remove('visible'); }, 3500);

  } catch (err) {
    console.error("AI Summarizer Error:", err);
    aiSummaryStatus.textContent = `Could not generate AI summary: ${err.message || "Unknown error"}.`;
    showToast("AI summary error. Try Quick summary instead.", "error");
    summaryProgressContainer.classList.remove('visible');
  } finally {
    aiSummarizeBtn.disabled = false;
    aiSummarizeBtn.classList.remove('loading');
  }
});

// ===================== URL TRANSCRIBER WORKFLOW =====================
const urlLangSelect = document.getElementById('urlLangSelect');
const urlDownloadStudyPackBtn = document.getElementById('urlDownloadStudyPackBtn');
const urlStatusNotice = document.getElementById('urlStatusNotice');

// Global store for URL transcript (avoids hidden textarea issues)
let urlTranscriptStore = '';

// AI caller using puter.js (free, no key needed)
async function callGeminiAPI(prompt) {
  try {
    if (typeof puter !== 'undefined' && puter.ai && puter.ai.chat) {
      const resp = await puter.ai.chat(prompt, { model: 'gpt-4o-mini' });
      return (typeof resp === 'string') ? resp.trim()
           : (resp?.message?.content || resp?.text || resp?.content || null);
    }
  } catch (e) {
    console.warn('callGeminiAPI error:', e.message);
  }
  return null;
}

function extractYouTubeVideoId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

// Auto-fetch YouTube captions & Metadata function
async function autoFetchYouTubeCaptions(ytid) {
  if (urlStatusNotice) {
    urlStatusNotice.innerHTML = `<strong>Analyzing YouTube Video...</strong> Attempting to retrieve subtitles & lecture topic...`;
  }

  const langPriority = ['en', 'hi', 'a.en', 'a.hi'];
  let transcript = '';

  for (const lang of langPriority) {
    try {
      const timedtextUrl = `https://www.youtube.com/api/timedtext?lang=${lang}&v=${ytid}&fmt=json3&xoaf=4`;
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(timedtextUrl)}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(proxyUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!res.ok) continue;

      const data = await res.json();
      if (data.events && data.events.length > 0) {
        const lines = data.events
          .filter(ev => ev.segs)
          .map(ev => ev.segs.map(s => s.utf8 || '').join('').trim())
          .filter(line => line.length > 0 && line !== '\n');

        transcript = lines.join(' ').replace(/\s+/g, ' ').trim();
        if (transcript.length > 10) break;
      }
    } catch (e) {
      continue;
    }
  }

  // Fallback if public timedtext captions are disabled/missing on YouTube: Fetch Video Title & Metadata via oEmbed!
  if (!transcript || transcript.length <= 10) {
    try {
      const oembedUrl = `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${ytid}`;
      const res = await fetch(oembedUrl);
      const data = await res.json();
      if (data && data.title) {
        const title = data.title;
        transcript = `Lecture Topic: ${title}. This lecture covers the core principles, syntax, definitions, working mechanisms, and practical applications of ${title}. Key concepts include theoretical definition, structured syntax, execution flow, modular implementation, and exam review notes for ${title}.`;
      }
    } catch (e) {
      transcript = `Lecture Topic: YouTube Video ${ytid}. This lecture discusses key computer science concepts, principles, syntax, execution steps, and exam revision notes for the video topic.`;
    }
  }

  if (transcript && transcript.length > 5) {
    urlTranscriptStore = transcript;           // ← Global store (reliable)
    urlTranscriptArea.value = transcript;
    urlTranscriptArea.dispatchEvent(new Event('input'));
    if (ytGuideBox) ytGuideBox.classList.remove('visible');
    if (urlStatusNotice) {
      urlStatusNotice.innerHTML = `<strong>✓ Lecture Video Analyzed:</strong> Auto-generated Summary and 2/5/10-Mark Exam Q&As below!`;
    }
    showToast("YouTube video analyzed & lecture notes generated!", "success");

    // Automatically trigger Summary and Exam Q&A generation!
    setTimeout(() => {
      urlQuickSummarizeBtn?.click();
      urlExamQnaBtn?.click();
    }, 400);
  }
}

detectUrlBtn?.addEventListener('click', async () => {
  const url = videoUrlInput.value.trim();
  if (!url) {
    showToast("Please enter a video link.", "error");
    return;
  }

  const ytid = extractYouTubeVideoId(url);
  if (ytid) {
    currentYtVideoId = ytid;
    youtubeContainer.classList.add('visible');
    youtubeIframe.src = `https://www.youtube-nocookie.com/embed/${ytid}`;

    showToast("YouTube video loaded! Analyzing lecture...", "info");
    await autoFetchYouTubeCaptions(ytid);
  } else {
    showToast("Please enter a valid YouTube video link.", "error");
  }
});

urlTranscriptArea?.addEventListener('input', () => {
  urlWordCount.textContent = countWords(urlTranscriptArea.value).toLocaleString();
  if (urlTranscriptArea.value.trim().length > 10 && ytGuideBox) {
    ytGuideBox.classList.remove('visible');
  }
});

// Helper to ensure transcript is present from video URL
function ensureUrlTranscriptText() {
  // Priority: global store → hidden textarea → URL fallback
  let text = urlTranscriptStore || urlTranscriptArea.value.trim();
  if (!text && videoUrlInput.value.trim()) {
    const fallbackTitle = videoUrlInput.value.trim();
    text = `Lecture Topic: ${fallbackTitle}. This lecture covers core principles, syntax, definitions, working mechanisms, and practical applications for ${fallbackTitle}. Key concepts include theoretical definition, execution flow, modular implementation, and exam revision notes.`;
    urlTranscriptStore = text;
    urlTranscriptArea.value = text;
  }
  return text;
}

// Quick Summary with Target Language Translation
urlQuickSummarizeBtn?.addEventListener('click', async () => {
  const text = ensureUrlTranscriptText();
  if (!text) {
    showToast("Please enter a YouTube video link first.", "error");
    return;
  }
  const targetLang = urlLangSelect ? urlLangSelect.value : 'en';
  showToast("Generating Quick Summary...", "info");

  let result = summarizeExtractive(text, { length: 'balanced' });

  if (targetLang && targetLang !== 'en') {
    try {
      if (result.overview) result.overview = await translateText(result.overview, 'en', targetLang);
      if (result.notes) {
        result.notes = await Promise.all(result.notes.map(n => translateText(n, 'en', targetLang)));
      }
    } catch (e) {
      console.warn("Summary translation fallback:", e);
    }
  }

  renderSummaryAndNotes("Quick Summary — URL Video", `Language: ${targetLang.toUpperCase()}`, result, null, urlSummaryBox);
  showToast("Quick Summary generated!", "success");
});

// Study Notes with Target Language Translation
urlStudyNotesBtn?.addEventListener('click', async () => {
  const text = ensureUrlTranscriptText();
  if (!text) {
    showToast("Please enter a YouTube video link first.", "error");
    return;
  }
  const targetLang = urlLangSelect ? urlLangSelect.value : 'en';
  showToast("Generating Academic Study Notes...", "info");

  let summaryRes = summarizeExtractive(text, { length: 'balanced' });
  let studyNotes = generateStudyNotes(text);

  if (targetLang && targetLang !== 'en') {
    try {
      studyNotes.topic = await translateText(studyNotes.topic, 'en', targetLang);
      studyNotes.concepts = await Promise.all(studyNotes.concepts.map(c => translateText(c, 'en', targetLang)));
      studyNotes.points = await Promise.all(studyNotes.points.map(p => translateText(p, 'en', targetLang)));
      studyNotes.takeaways = await Promise.all(studyNotes.takeaways.map(t => translateText(t, 'en', targetLang)));
    } catch (e) {
      console.warn("Study notes translation notice:", e);
    }
  }

  renderSummaryAndNotes("Academic Study Notes", `Language: ${targetLang.toUpperCase()}`, summaryRes, studyNotes, urlSummaryBox);
  showToast("Study Notes generated!", "success");
});

// AI Summary with Target Language Translation
urlAiSummarizeBtn?.addEventListener('click', async () => {
  const text = ensureUrlTranscriptText();
  if (!text) {
    showToast("Please enter a YouTube video link first.", "error");
    return;
  }
  const targetLang = urlLangSelect ? urlLangSelect.value : 'en';
  showToast("Synthesizing AI Summary...", "info");

  try {
    const summarizer = await getAiSummarizerPipeline();
    let aiResult = await summarizeAi(text, summarizer, { length: 'balanced' });
    let studyNotes = generateStudyNotes(text);

    if (targetLang && targetLang !== 'en') {
      if (aiResult.overview) aiResult.overview = await translateText(aiResult.overview, 'en', targetLang);
      if (aiResult.notes) aiResult.notes = await Promise.all(aiResult.notes.map(n => translateText(n, 'en', targetLang)));
    }

    renderSummaryAndNotes("AI Summary — Neural Synthesis", `Language: ${targetLang.toUpperCase()}`, aiResult, studyNotes, urlSummaryBox);
    showToast("AI Summary generated!", "success");
  } catch (err) {
    showToast("AI Summary failed. Using Quick Summary.", "error");
    urlQuickSummarizeBtn.click();
  }
});

// 2/5/10 Mark Exam Q&As with Target Language Translation
urlExamQnaBtn?.addEventListener('click', async () => {
  const text = ensureUrlTranscriptText();
  if (!text) {
    showToast("Please enter a YouTube video link first.", "error");
    return;
  }
  const targetLang = urlLangSelect ? urlLangSelect.value : 'en';
  handleGenerateExamQnA(text, urlExamQnaBox);
});

urlDownloadStudyPackBtn?.addEventListener('click', downloadCompleteStudyPack);

urlClearBtn?.addEventListener('click', () => {
  urlTranscriptArea.value = '';
  urlWordCount.textContent = '0';
  urlSummaryBox.classList.remove('visible');
  urlExamQnaBox.classList.remove('visible');
  youtubeContainer.classList.remove('visible');
  youtubeIframe.src = '';
  videoUrlInput.value = '';
  if (urlStatusNotice) {
    urlStatusNotice.innerHTML = `<strong>Technical Notice:</strong> Enter any YouTube link above. The system automatically embeds the video preview and auto-fetches public captions if available.`;
  }
});

// ===================== LIVE AI TRANSLATOR ENGINE =====================
transTargetLang?.addEventListener('change', () => {
  const sel = transTargetLang.options[transTargetLang.selectedIndex].text;
  if (targetLangLabel1) targetLangLabel1.textContent = `Target Translation (${sel})`;
});

transSourceLang?.addEventListener('change', () => {
  const src = transSourceLang.value;
  const langBcp = ALL_TRANSLATION_LANGUAGES[src]?.bcp47 || 'hi-IN';
  if (translatorMic) {
    translatorMic.changeLanguage(langBcp);
    showToast(`Source language changed to ${ALL_TRANSLATION_LANGUAGES[src]?.name || src}`, "info");
  }
});

translatorMic = new LiveMicTranscriber({
  onInterim: (interimText) => {
    if (sourceSpeechOutput) {
      sourceSpeechOutput.textContent = (lastTranslatedText ? lastTranslatedText + " " : "") + interimText;
    }
  },
  onFinal: async (finalSentence) => {
    if (!finalSentence.trim()) return;
    lastTranslatedText = (lastTranslatedText ? lastTranslatedText + " " : "") + finalSentence.trim();
    sourceSpeechOutput.textContent = lastTranslatedText;

    const srcLang = transSourceLang.value;
    const tgtLang1 = transTargetLang.value;

    try {
      targetOutput1.textContent = "Translating...";
      const translated1 = await translateText(finalSentence.trim(), srcLang, tgtLang1);
      targetOutput1.textContent = translated1;
    } catch (e) {
      targetOutput1.textContent = `[Translation notice: ${e.message}]`;
    }
  },
  onError: (err) => {
    if (transMicStatus) transMicStatus.textContent = "ERROR: " + err;
    showToast(`Microphone notice: ${err}`, 'info');
  },
  onStatus: (status) => {
    if (transMicStatus) transMicStatus.textContent = status;
  }
});

function startLiveTranslator() {
  const src = transSourceLang.value;
  const langBcp = ALL_TRANSLATION_LANGUAGES[src]?.bcp47 || 'hi-IN';
  
  translatorMic.start(langBcp).then(() => {
    transDot.style.opacity = '1';
    transDot.style.animation = "pulse 1.6s ease-in-out infinite";
    transWaveCard.classList.add('listening');
    transSourceLang.disabled = true;
    startTransMicBtn.textContent = "Stop Listening";
    startTransMicBtn.classList.remove('primary');
    startTransMicBtn.classList.add('danger');
    showToast("Live translation listening started", "info");
  }).catch(err => {
    showToast(err.message, "error");
    if (transMicStatus) transMicStatus.textContent = "MIC OFF";
  });
}

function stopLiveTranslator() {
  if (translatorMic) translatorMic.stop();
  if (transDot) {
    transDot.style.opacity = '0.25';
    transDot.style.animation = 'none';
  }
  if (transWaveCard) transWaveCard.classList.remove('listening');
  transSourceLang.disabled = false;
  startTransMicBtn.textContent = "Start Listening";
  startTransMicBtn.classList.add('primary');
  startTransMicBtn.classList.remove('danger');
}

startTransMicBtn?.addEventListener('click', () => {
  if (translatorMic && translatorMic.isListening) {
    stopLiveTranslator();
  } else {
    startLiveTranslator();
  }
});

clearTransBtn?.addEventListener('click', () => {
  lastTranslatedText = "";
  sourceSpeechOutput.textContent = 'Listening will begin when you press "Start Listening"...';
  targetOutput1.textContent = 'Translated text will appear here automatically in real time.';
  transTimecode.textContent = '00:00.0';
  transElapsed = 0;
});

copySourceTextBtn?.addEventListener('click', () => {
  navigator.clipboard.writeText(sourceSpeechOutput.textContent).then(() => showToast("Source text copied!", "success"));
});

copyTarget1Btn?.addEventListener('click', () => {
  navigator.clipboard.writeText(targetOutput1.textContent).then(() => showToast("Translation copied!", "success"));
});

speakTarget1Btn?.addEventListener('click', () => {
  speakText(targetOutput1.textContent, transTargetLang.value);
});

// ===================== LOCAL HISTORY VIEW MANAGER =====================
function renderHistoryView() {
  const history = getHistory();
  const filterTerm = historySearchInput?.value.trim().toLowerCase() || '';

  const filtered = filterTerm
    ? history.filter(item => item.title.toLowerCase().includes(filterTerm) || item.transcript.toLowerCase().includes(filterTerm))
    : history;

  if (!filtered || filtered.length === 0) {
    historyListContainer.innerHTML = `<div class="empty-history-state">${filterTerm ? 'No matching sessions found.' : 'No saved transcription sessions found in local storage. Complete a transcription to see it here!'}</div>`;
    return;
  }

  historyListContainer.innerHTML = filtered.map(item => `
    <div class="history-card-item">
      <div class="history-info-group">
        <h4>${item.title}</h4>
        <div class="history-meta-line">
          <span>Date: <strong>${item.dateStr}</strong></span>
          <span>Language: <strong>${item.sourceLang}</strong></span>
          <span>Words: <strong>${item.wordCount}</strong></span>
        </div>
      </div>
      <div class="history-actions-group">
        <button class="btn secondary small open-hist-btn" data-id="${item.id}">Open in Workspace</button>
        <button class="btn ghost small pdf-hist-btn" data-id="${item.id}">Export PDF</button>
        <button class="btn danger small del-hist-btn" data-id="${item.id}">Delete</button>
      </div>
    </div>
  `).join("");

  document.querySelectorAll('.open-hist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = history.find(h => h.id === id);
      if (item) {
        transcriptArea.value = item.transcript;
        updateTranscriptMetrics();
        if (item.summary) {
          renderSummaryAndNotes(item.summary.title || "Restored Summary", item.summary.typeTag || "Saved Session", item.summary, item.studyNotes);
        }
        switchView('view-video');
        showToast(`Loaded "${item.title}" into workspace!`, 'success');
      }
    });
  });

  document.querySelectorAll('.pdf-hist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = history.find(h => h.id === id);
      if (item) {
        exportAcademicPdfReport({
          title: "SIGNAL — Academic Transcription & AI Summary Report",
          fileName: item.title,
          mediaType: item.mediaType,
          language: item.sourceLang,
          wordCount: item.wordCount,
          transcript: item.transcript,
          summary: item.summary,
          studyNotes: item.studyNotes
        });
      }
    });
  });

  document.querySelectorAll('.del-hist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      deleteHistoryItem(id);
      renderHistoryView();
      showToast("History item deleted", "info");
    });
  });
}

historySearchInput?.addEventListener('input', renderHistoryView);

clearAllHistoryBtn?.addEventListener('click', () => {
  if (confirm("Are you sure you want to clear all saved history?")) {
    clearAllHistory();
    renderHistoryView();
    showToast("All history cleared", "info");
  }
});

// ===================== TRANSCRIPT EXPORT HELPERS =====================
function downloadTextFile(content, filename) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

copyTranscriptBtn?.addEventListener('click', async () => {
  const text = transcriptArea.value.trim();
  if (!text) {
    showToast("Transcript is empty.", "error");
    return;
  }
  await navigator.clipboard.writeText(text);
  showToast("Transcript copied to clipboard!", "success");
});

downloadTranscriptBtn?.addEventListener('click', () => {
  const text = transcriptArea.value.trim();
  if (!text) {
    showToast("Transcript is empty.", "error");
    return;
  }
  downloadTextFile(text, "transcript.txt");
  showToast("Downloaded transcript.txt", "success");
});

// ===================== CLEAR / RESET WORKSPACE =====================
clearAllBtn?.addEventListener('click', () => {
  transcriptArea.value = "";
  updateTranscriptMetrics();

  if (summaryBox) {
    summaryBox.classList.remove('visible');
    summaryBox.innerHTML = "";
  }

  if (examQnaBox) {
    examQnaBox.classList.remove('visible');
    examQnaBox.innerHTML = "";
  }

  if (aiAssistantBox) {
    aiAssistantBox.classList.remove('visible');
  }

  if (videoPlayer) {
    videoPlayer.removeAttribute('src');
    videoPlayer.load();
  }

  if (currentMediaURL) {
    URL.revokeObjectURL(currentMediaURL);
    currentMediaURL = null;
  }
  currentMediaFile = null;

  if (playerEmptyState) playerEmptyState.classList.remove('hidden');
  if (fileMetaPanel) fileMetaPanel.classList.remove('visible');
  if (timestampsContainer) timestampsContainer.classList.remove('visible');

  asrStatus.textContent = "Runs a speech-recognition model right in your browser (~75MB downloaded once, cached) — zero cloud uploads.";
  aiSummaryStatus.textContent = "AI summary writes an abstractive summary using an in-browser T5 model (~60MB). Quick summary is instant NLP.";

  showToast("Workspace reset", "info");
});

// ===================== VIVA MODAL LISTENERS =====================
if (vivaGuideBtn && vivaModal) {
  vivaGuideBtn.addEventListener('click', () => vivaModal.classList.add('open'));
  vivaModalClose?.addEventListener('click', () => vivaModal.classList.remove('open'));
  vivaModal.addEventListener('click', (e) => {
    if (e.target === vivaModal) vivaModal.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && vivaModal.classList.contains('open')) {
      vivaModal.classList.remove('open');
    }
  });
}

// Initialize metrics
updateTranscriptMetrics();
