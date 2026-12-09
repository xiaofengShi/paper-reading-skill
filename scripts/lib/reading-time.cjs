// Reading time is an estimate from rendered text and visuals, not a measured duration.
// Keep the rates here so the basis of the estimate stays visible and adjustable.
const RATE = Object.freeze({
  cjkPerMinute: 300, // Han characters and kana per minute, for technical prose
  wordsPerMinute: 200, // Latin-script words per minute
  visual: 0.5, // each figure, display equation, embedded view or custom card
  inlineMath: 0.05, // each inline expression, mostly a short symbol inside a sentence
  table: 0.4, // each table
});

const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3040-\u30ff\uff66-\uff9f]/g;
const WORD = /[A-Za-z0-9\u00c0-\u024f]+(?:['’\-_.:/%][A-Za-z0-9\u00c0-\u024f]+)*/g;

// KaTeX output nests spans, so a lazy match would stop at its first closing tag.
function withoutFormulas(html) {
  let text = '', kept = 0, depth = 0;
  for (const { 0: tag, index } of html.matchAll(/<span\b[^>]*>|<\/span>/g)) {
    if (depth === 0) {
      if (tag === '<span class="katex">') { text += html.slice(kept, index); depth = 1; }
    } else if (tag === '</span>') {
      if (--depth === 0) kept = index + tag.length;
    } else depth++;
  }
  return text + html.slice(kept);
}

// Visible prose only: formulas are priced per expression, and source badges stay
// hidden until the reader reveals them.
function visibleText(html) {
  return withoutFormulas(html)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, ' ')
    .replace(/<span class="source-(?:badge|ref)">[\s\S]*?<\/span>/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#x[\da-f]+;|&#\d+;|&[a-z][\da-z]*;/gi, ' ');
}

function estimateReadingMinutes(htmlParts, { visuals = 0, tables = 0, inlineMath = 0 } = {}) {
  const text = visibleText(htmlParts.join(' '));
  const cjk = (text.match(CJK) || []).length;
  const words = (text.match(WORD) || []).length;
  return cjk / RATE.cjkPerMinute + words / RATE.wordsPerMinute + visuals * RATE.visual + inlineMath * RATE.inlineMath + tables * RATE.table;
}

// Below ten minutes a one-minute step reads honestly; longer estimates go to five.
function roundReadingMinutes(minutes) {
  if (!(minutes >= 10)) return Math.max(1, Math.round(minutes) || 1);
  return Math.round(minutes / 5) * 5;
}

module.exports = { RATE, estimateReadingMinutes, roundReadingMinutes };
