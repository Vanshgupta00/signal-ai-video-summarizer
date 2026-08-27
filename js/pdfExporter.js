/**
 * pdfExporter.js
 * Professional Academic PDF & Print Report Generator
 * Creates clean, formatted reports without third-party watermarks or branding.
 */

/**
 * Generates and triggers browser print-to-PDF for an academic report.
 * 
 * @param {Object} data 
 * @param {string} data.title
 * @param {string} data.fileName
 * @param {string} data.mediaType
 * @param {string} data.language
 * @param {number} data.wordCount
 * @param {string} data.duration
 * @param {string} data.transcript
 * @param {Object} data.summary
 * @param {Object} [data.studyNotes]
 */
export function exportAcademicPdfReport({
  title = "SIGNAL — Video to Text & AI Summarization Report",
  fileName = "Media Recording",
  mediaType = "Video/Audio",
  language = "English",
  wordCount = 0,
  duration = "N/A",
  transcript = "",
  summary = null,
  studyNotes = null
}) {
  const dateStr = new Date().toLocaleString();

  let summaryHtml = "";
  if (summary) {
    const overviewPart = summary.overview ? `<p class="overview-lead">${escapeHtml(summary.overview)}</p>` : "";
    const notesPart = summary.notes && summary.notes.length
      ? `<ol class="notes-list">${summary.notes.map(n => `<li>${escapeHtml(n)}</li>`).join("")}</ol>`
      : `<p>${escapeHtml(summary.rawText || 'Summary available.')}</p>`;
    
    summaryHtml = `
      <section class="report-section">
        <h2>1. Executive Summary (${escapeHtml(summary.typeTag || 'AI Generated')})</h2>
        ${overviewPart}
        ${notesPart}
      </section>
    `;
  }

  let studyNotesHtml = "";
  if (studyNotes) {
    studyNotesHtml = `
      <section class="report-section">
        <h2>2. Academic Study & Viva Revision Notes</h2>
        <div class="study-box">
          <div class="study-field"><strong>Topic:</strong> ${escapeHtml(studyNotes.topic || 'General Lecture/Discussion')}</div>
          ${studyNotes.concepts && studyNotes.concepts.length ? `
            <div class="study-field">
              <strong>Core Concepts & Definitions:</strong>
              <ul>${studyNotes.concepts.map(c => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
            </div>
          ` : ''}
          ${studyNotes.points && studyNotes.points.length ? `
            <div class="study-field">
              <strong>Key Points & Findings:</strong>
              <ul>${studyNotes.points.map(p => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
            </div>
          ` : ''}
          ${studyNotes.takeaways && studyNotes.takeaways.length ? `
            <div class="study-field">
              <strong>Viva & Exam Takeaways:</strong>
              <ul>${studyNotes.takeaways.map(t => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  const transcriptHtml = `
    <section class="report-section">
      <h2>${summaryHtml || studyNotesHtml ? '3' : '1'}. Complete Transcript</h2>
      <div class="transcript-content">
        ${escapeHtml(transcript).replace(/\n\n+/g, '</p><p>').replace(/\n/g, '<br>')}
      </div>
    </section>
  `;

  const reportHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(title)} - ${escapeHtml(fileName)}</title>
  <style>
    @page { margin: 20mm 15mm; size: A4; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Source Serif 4", Georgia, serif;
      color: #14171F;
      background: #FFF;
      line-height: 1.6;
      font-size: 13.5px;
      margin: 0;
      padding: 0;
    }
    .report-header {
      border-bottom: 2px solid #14171F;
      padding-bottom: 12px;
      margin-bottom: 20px;
    }
    .report-title {
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 4px 0;
      color: #14171F;
      letter-spacing: -0.01em;
    }
    .report-subtitle {
      font-size: 12px;
      color: #545862;
      margin: 0;
    }
    .meta-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
      font-size: 12px;
    }
    .meta-table td {
      padding: 6px 10px;
      border: 1px solid #E1DECF;
    }
    .meta-table td.label {
      background: #F7F6F2;
      font-weight: 600;
      width: 25%;
      color: #14171F;
    }
    .report-section {
      margin-bottom: 24px;
    }
    h2 {
      font-size: 15px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #E1DECF;
      padding-bottom: 6px;
      margin-bottom: 12px;
      color: #14171F;
    }
    .overview-lead {
      font-style: italic;
      font-size: 14px;
      margin-bottom: 12px;
      color: #232836;
      background: #F7F6F2;
      padding: 10px 14px;
      border-left: 3px solid #B9832C;
    }
    ol.notes-list {
      padding-left: 20px;
      margin: 0 0 14px 0;
    }
    ol.notes-list li {
      margin-bottom: 8px;
    }
    .study-box {
      background: #FAFAF8;
      border: 1px solid #E1DECF;
      padding: 14px 16px;
      border-radius: 4px;
    }
    .study-field {
      margin-bottom: 12px;
    }
    .study-field ul {
      margin: 4px 0 0 0;
      padding-left: 20px;
    }
    .study-field li {
      margin-bottom: 4px;
    }
    .transcript-content {
      font-family: inherit;
      white-space: pre-wrap;
      font-size: 12.5px;
      line-height: 1.65;
      color: #232836;
      background: #FAFAF8;
      border: 1px solid #E1DECF;
      padding: 14px;
      border-radius: 4px;
    }
    .report-footer {
      border-top: 1px solid #E1DECF;
      padding-top: 10px;
      margin-top: 30px;
      font-size: 11px;
      color: #7E838F;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="report-header">
    <h1 class="report-title">${escapeHtml(title)}</h1>
    <p class="report-subtitle">BCA Academic Project • Client-Side Speech & AI Summarization System</p>
  </div>

  <table class="meta-table">
    <tr>
      <td class="label">Source Media:</td><td>${escapeHtml(fileName)}</td>
      <td class="label">Generated On:</td><td>${escapeHtml(dateStr)}</td>
    </tr>
    <tr>
      <td class="label">Media Type:</td><td>${escapeHtml(mediaType)}</td>
      <td class="label">Language:</td><td>${escapeHtml(language)}</td>
    </tr>
    <tr>
      <td class="label">Word Count:</td><td>${wordCount} words</td>
      <td class="label">Duration:</td><td>${escapeHtml(duration)}</td>
    </tr>
  </table>

  ${summaryHtml}
  ${studyNotesHtml}
  ${transcriptHtml}

  <div class="report-footer">
    <span>SIGNAL Video-to-Text System</span>
    <span>100% In-Browser Privacy Architecture</span>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  </script>
</body>
</html>
  `;

  const printWindow = window.open('', '_blank', 'width=850,height=900');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(reportHtml);
    printWindow.document.close();
  } else {
    // If popup blocked, create downloadable HTML report
    const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `academic_report_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
