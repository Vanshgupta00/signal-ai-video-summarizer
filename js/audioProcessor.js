/**
 * audioProcessor.js
 * Web Audio API Audio Extraction & 16kHz Resampling Module
 * Handles local in-browser audio decoding for speech recognition.
 */

/**
 * Formats seconds into MM:SS.s timecode string
 * @param {number} seconds 
 * @returns {string}
 */
export function formatTime(seconds) {
  if (isNaN(seconds) || seconds < 0) return "00:00.0";
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const sec = (seconds % 60).toFixed(1).padStart(4, '0');
  return `${m}:${sec}`;
}

/**
 * Formats file size in bytes to human-readable string (KB / MB)
 * @param {number} bytes 
 * @returns {string}
 */
export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Decodes any browser-supported video or audio file into a 16,000 Hz Mono Float32Array PCM track
 * required by the Whisper Automatic Speech Recognition model.
 * 
 * Runs 100% locally in the browser using the Web Audio API (OfflineAudioContext).
 * 
 * @param {File} mediaFile - The uploaded video or audio file
 * @param {Function} [onStatus] - Optional status progress callback
 * @returns {Promise<Float32Array>}
 */
export async function decodeMediaToMono16k(mediaFile, onStatus = () => {}) {
  if (!mediaFile) {
    throw new Error("No media file provided for audio decoding.");
  }

  // 1. Check file size caution (warn if > 250MB for in-browser memory limits)
  if (mediaFile.size > 250 * 1024 * 1024) {
    onStatus("Note: Large file detected (>250MB). Decoding may take a few moments...");
  } else {
    onStatus("Reading media file into memory...");
  }

  // 2. Read file to ArrayBuffer
  const arrayBuffer = await mediaFile.arrayBuffer();

  // 3. Initialize AudioContext and decode raw audio stream
  onStatus("Decoding audio track from container...");
  const tempCtx = new (window.AudioContext || window.webkitAudioContext)();
  
  if (tempCtx.state === 'suspended') {
    await tempCtx.resume();
  }

  let decodedAudioBuffer;
  try {
    decodedAudioBuffer = await tempCtx.decodeAudioData(arrayBuffer);
  } catch (decodeErr) {
    tempCtx.close();
    throw new Error(
      "Could not extract audio from this file. The media container might lack an audio track, or uses an unsupported codec (e.g. AC3/DTS). Please ensure the video has standard AAC/MP3 audio."
    );
  }

  const duration = decodedAudioBuffer.duration;
  if (!duration || duration <= 0) {
    tempCtx.close();
    throw new Error("Extracted audio stream is empty (0.0s duration).");
  }

  // 4. Resample to 16kHz Mono using OfflineAudioContext
  onStatus(`Resampling ${duration.toFixed(1)}s audio to 16,000 Hz mono PCM...`);
  const targetSampleRate = 16000;
  const targetLength = Math.ceil(duration * targetSampleRate);

  const offlineCtx = new OfflineAudioContext(1, targetLength, targetSampleRate);
  const source = offlineCtx.createBufferSource();
  source.buffer = decodedAudioBuffer;
  source.connect(offlineCtx.destination);
  source.start(0);

  const renderedBuffer = await offlineCtx.startRendering();
  
  // Clean up initial AudioContext to release memory
  tempCtx.close();

  // Return the single mono channel as Float32Array
  const monoPcmData = renderedBuffer.getChannelData(0);
  onStatus("Audio extraction complete.");
  return monoPcmData;
}
