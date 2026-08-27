/**
 * history.js
 * Persistent Local History Management Module
 * Uses browser localStorage to securely save, reload, search, and delete past sessions.
 */

const STORAGE_KEY = 'signal_transcription_history_v1';

/**
 * Retrieves all stored transcription & summary sessions
 * @returns {Array<Object>}
 */
export function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to read history from localStorage:", e);
    return [];
  }
}

/**
 * Saves a completed transcription session to history
 * @param {Object} item
 * @returns {Object} The saved history item
 */
export function saveHistoryItem(item) {
  const history = getHistory();
  
  const newItem = {
    id: 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    timestamp: Date.now(),
    dateStr: new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }),
    title: item.title || 'Untitled Session',
    mediaType: item.mediaType || 'Video/Audio',
    sourceLang: item.sourceLang || 'English',
    wordCount: item.wordCount || 0,
    transcript: item.transcript || '',
    summary: item.summary || null,
    studyNotes: item.studyNotes || null,
    cues: item.cues || []
  };

  // Add to beginning of history list (max 50 sessions stored)
  history.unshift(newItem);
  if (history.length > 50) {
    history.pop();
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.warn("Storage quota exceeded, removing older history items:", e);
    history.splice(25);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch (err) {}
  }

  return newItem;
}

/**
 * Retrieves a specific history session by its unique ID
 * @param {string} id 
 * @returns {Object|null}
 */
export function getHistoryItemById(id) {
  const history = getHistory();
  return history.find(item => item.id === id) || null;
}

/**
 * Deletes a specific history session by ID
 * @param {string} id 
 * @returns {boolean}
 */
export function deleteHistoryItem(id) {
  const history = getHistory();
  const filtered = history.filter(item => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (e) {
    console.error("Failed to delete history item:", e);
    return false;
  }
}

/**
 * Clears all stored sessions
 */
export function clearAllHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (e) {
    return false;
  }
}
