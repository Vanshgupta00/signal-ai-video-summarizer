/**
 * captionParser.js
 * SRT / VTT / TXT Caption Parsing & Timestamp Sync Module
 * Enables subtitle file parsing and interactive video time-seeking.
 */

/**
 * Converts HH:MM:SS,mmm or MM:SS.mmm time strings to total seconds
 * @param {string} timeStr - e.g. "00:01:23,450" or "01:23.450"
 * @returns {number}
 */
function parseTimeToSeconds(timeStr) {
  if (!timeStr) return 0;
  const clean = timeStr.trim().replace(',', '.');
  const parts = clean.split(':').map(Number);
  
  if (parts.length === 3) {
    // HH:MM:SS.mmm
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    // MM:SS.mmm
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

/**
 * Formats seconds into clean [MM:SS] display badge
 * @param {number} seconds 
 * @returns {string}
 */
export function formatTimeChip(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `[${m}:${s}]`;
}

/**
 * Parses raw SRT, VTT, or TXT content into both plain transcript text and
 * interactive timestamped cue items.
 * 
 * @param {string} rawText 
 * @returns {{ fullText: string, cues: Array<{ startSec: number, timeLabel: string, text: string }> }}
 */
export function parseCaptionsWithTimestamps(rawText) {
  if (!rawText || !rawText.trim()) {
    return { fullText: "", cues: [] };
  }

  const lines = rawText.split(/\r?\n/);
  const cues = [];
  const textLines = [];
  
  let currentStartSec = null;
  let currentCueTextParts = [];

  const timestampRegex = /(\d{1,2}:\d{2}:\d{2}[.,]\d{3}|\d{2}:\d{2}[.,]\d{3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[.,]\d{3}|\d{2}:\d{2}[.,]\d{3})/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      if (currentStartSec !== null && currentCueTextParts.length > 0) {
        const cueText = currentCueTextParts.join(" ").replace(/<[^>]+>/g, "").trim();
        if (cueText) {
          cues.push({
            startSec: currentStartSec,
            timeLabel: formatTimeChip(currentStartSec),
            text: cueText
          });
        }
        currentStartSec = null;
        currentCueTextParts = [];
      }
      continue;
    }

    // Ignore WebVTT header lines and comments
    if (/^WEBVTT/i.test(line) || /^NOTE/i.test(line) || /^STYLE/i.test(line)) {
      continue;
    }

    // Ignore standalone cue sequence numbers (e.g. 1, 2, 3)
    if (/^\d+$/.test(line) && lines[i + 1] && timestampRegex.test(lines[i + 1])) {
      continue;
    }

    // Match timestamp cue line
    const match = line.match(timestampRegex);
    if (match) {
      if (currentStartSec !== null && currentCueTextParts.length > 0) {
        const cueText = currentCueTextParts.join(" ").replace(/<[^>]+>/g, "").trim();
        if (cueText) {
          cues.push({
            startSec: currentStartSec,
            timeLabel: formatTimeChip(currentStartSec),
            text: cueText
          });
        }
      }
      currentStartSec = parseTimeToSeconds(match[1]);
      currentCueTextParts = [];
      continue;
    }

    // Clean HTML / formatting tags (e.g. <i>, <b>, <c.color>)
    const cleanLine = line.replace(/<[^>]+>/g, "").trim();
    if (cleanLine) {
      currentCueTextParts.push(cleanLine);
      textLines.push(cleanLine);
    }
  }

  // Handle final trailing cue if file didn't end with blank line
  if (currentStartSec !== null && currentCueTextParts.length > 0) {
    const cueText = currentCueTextParts.join(" ").replace(/<[^>]+>/g, "").trim();
    if (cueText) {
      cues.push({
        startSec: currentStartSec,
        timeLabel: formatTimeChip(currentStartSec),
        text: cueText
      });
    }
  }

  // Deduplicate consecutive identical lines (common in live VTT auto-captions)
  const merged = [];
  textLines.forEach(l => {
    if (merged[merged.length - 1] !== l) {
      merged.push(l);
    }
  });

  const fullText = merged.join(" ").replace(/\s+/g, " ").trim();

  return { fullText, cues };
}

/**
 * Generates an academic Markdown report of the session
 * @param {Object} data 
 * @returns {string}
 */
export function generateAcademicReport({ fileName, mediaType, wordCount, language, transcript, summary, summaryType }) {
  const dateStr = new Date().toLocaleString();
  return `# Video-to-Text & AI Summarization Report
**Generated:** ${dateStr}
**Source File:** ${fileName || 'Direct Audio/Microphone Input'}
**Media Type:** ${mediaType || 'Video/Audio'}
**Language:** ${language || 'English'}
**Transcript Statistics:** ${wordCount} words

---

## 1. Executive Summary (${summaryType || 'AI Generated'})
${summary.overview ? `*${summary.overview}*\n\n` : ''}
${summary.notes && summary.notes.length ? summary.notes.map((n, i) => `${i + 1}. ${n}`).join('\n') : summary.rawText || 'No summary generated.'}

---

## 2. Complete Transcript
${transcript || 'No transcript text available.'}

---
*Report created locally with client-side NLP and Speech-to-Text architecture.*
`;
}
