const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { RATE, estimateReadingMinutes, roundReadingMinutes } = require('./lib/reading-time.cjs');
const { parseReadingHeader } = require('./lib/reading-markdown.cjs');
const renderer = path.resolve(__dirname, 'render-reading.cjs');

test('the estimate counts Han characters and Latin words at their own rates and adds visuals, formulas and tables', () => {
  const han = `<p>${'字'.repeat(3000)}</p>`;
  assert.equal(estimateReadingMinutes([han]), 3000 / RATE.cjkPerMinute);
  assert.equal(estimateReadingMinutes([`<p>${'word '.repeat(400)}</p>`]), 400 / RATE.wordsPerMinute);
  assert.equal(estimateReadingMinutes(['<p>汉字汉字汉字 word word</p>']), 6 / RATE.cjkPerMinute + 2 / RATE.wordsPerMinute);
  // Decimal values, abbreviations, hyphenated names and times are one word each; symbols are none.
  assert.equal(estimateReadingMinutes(['44.5 → 55.2 e.g. Qwen3.5-Omni-Flash，10:30']), 5 / RATE.wordsPerMinute);
  assert.equal(estimateReadingMinutes([han], { visuals: 2, tables: 1, inlineMath: 3 }), 3000 / RATE.cjkPerMinute + 2 * RATE.visual + 3 * RATE.inlineMath + RATE.table);
  assert.equal(estimateReadingMinutes([]), 0);
});

test('formulas are priced per expression instead of being counted as words, and hidden content is not reading', () => {
  // KaTeX renders every formula twice: MathML for assistive technology and nested spans for the eye.
  const formula = '<span class="katex"><span class="katex-mathml"><math><semantics><mrow><mi>x</mi><mo>+</mo><mn>1</mn></mrow><annotation encoding="application/x-tex">x+1</annotation></semantics></math></span><span class="katex-html" aria-hidden="true"><span class="strut"></span><span class="mord mathnormal">x</span></span></span>';
  const html = '<p>汉字 before</p>'
    + formula
    + '<span class="source-badge">PDF §1 Table 2 Figure 3</span><span class="source-ref">本图谱依据 <a href="https://arxiv.org/abs/1706.03762v7">arXiv 1706.03762v7</a></span>'
    + '<script>var hidden = "many words here";</script><style>.hidden { color: red; }</style>'
    + '<iframe title="Lab" srcdoc="&lt;p&gt;hidden hidden hidden&lt;/p&gt;"></iframe>'
    + '<p title="more hidden words">A &amp; B &lt;tag&gt; after</p>'
    + formula.replace('<span class="katex">', '<span class="katex-display"><span class="katex">') + '</span>';
  // Visible: 2 Han characters and the words before, A, B, tag, after.
  assert.equal(estimateReadingMinutes([html]), 2 / RATE.cjkPerMinute + 5 / RATE.wordsPerMinute);
  assert.equal(estimateReadingMinutes([formula + formula]), 0);
});

test('rounding stays honest at both scales and never reports zero', () => {
  assert.deepEqual([0, 0.4, 1.4, 6.5, 9.6, 10, 12.4, 12.5, 37.8, 75.5, NaN].map(roundReadingMinutes), [1, 1, 1, 7, 10, 10, 10, 15, 40, 75, 1]);
});

test('the minutes marker is optional, validated, and removed from the body', () => {
  const header = '<!-- paper-reading-lang: en -->\n';
  assert.deepEqual(parseReadingHeader(`${header}# Title\n`), { lang: 'en', theme: 'forest', mode: 'brief', body: '# Title\n' });
  const parsed = parseReadingHeader(`${header}<!-- paper-reading-theme: plum -->\n<!-- paper-reading-minutes: 35 -->\n<!-- paper-reading-mode: deep -->\n# Title\n`);
  assert.deepEqual([parsed.theme, parsed.mode, parsed.minutes, parsed.body], ['plum', 'deep', 35, '# Title\n']);
  assert.equal(parseReadingHeader(`${header}<!-- paper-reading-minutes: 600 -->\n`).minutes, 600);
  for (const value of ['0', '601', '1000', '007', '1.5', '-3', 'abc', '', '35 minutes']) {
    assert.throws(() => parseReadingHeader(`${header}<!-- paper-reading-minutes: ${value} -->\n`), new Error(`Unknown paper-reading minutes: ${value}`));
  }
  assert.throws(() => parseReadingHeader(`${header}<!-- paper-reading-minutes: 35 -->\n<!-- paper-reading-minutes: 40 -->\n`), /Repeated paper-reading minutes marker/);
  // Only the marker lines directly after the language line are header markers.
  const later = parseReadingHeader(`${header}<!-- paper-reading-mode: brief -->\n# Title\n\n<!-- paper-reading-minutes: 35 -->\n`);
  assert.equal(later.minutes, undefined);
  assert.ok(later.body.endsWith('<!-- paper-reading-minutes: 35 -->\n'));
});

test('rendered pages show the reading time beside an unchanged hero kicker in both languages and modes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'paper-reading-time-'));
  try {
    let count = 0;
    const render = (lang, mode, headerExtra = '') => {
      const source = path.join(dir, `${lang}-${mode}-${count++}.md`);
      // 3,000 Han characters, or 2,250 words in English.
      const prose = lang === 'zh-CN' ? '机制与证据。'.repeat(600) : 'mechanism and evidence. '.repeat(750);
      fs.writeFileSync(source, `<!-- paper-reading-lang: ${lang} -->\n<!-- paper-reading-mode: ${mode} -->\n${headerExtra}# A paper\n\n## 01 / Overview\n\n${prose}\n`);
      const output = path.join(dir, 'reading.html');
      execFileSync(process.execPath, [renderer, source, output]);
      return fs.readFileSync(output, 'utf8');
    };
    const kickers = { 'zh-CN': { brief: '论文导读 · BRIEF READING · 中文', deep: '论文深读图谱 · 中文' }, en: { brief: 'BRIEF READING ATLAS · ENGLISH', deep: 'DEEP READING ATLAS · ENGLISH' } };
    for (const mode of ['brief', 'deep']) {
      const zh = render('zh-CN', mode);
      assert.match(zh, new RegExp(`<div class="hero-kicker"><p class="eyebrow">${kickers['zh-CN'][mode]}</p><p class="eyebrow-time">约 (\\d+) 分钟</p></div><h1>`));
      const en = render('en', mode);
      assert.match(en, new RegExp(`<div class="hero-kicker"><p class="eyebrow">${kickers.en[mode]}</p><p class="eyebrow-time">(\\d+) min read</p></div><h1>`));
      assert.equal(zh.match(/约 (\d+) 分钟/)[1], String(roundReadingMinutes(3000 / RATE.cjkPerMinute)));
      assert.equal(en.match(/(\d+) min read/)[1], String(roundReadingMinutes(2250 / RATE.wordsPerMinute)));
    }
    assert.match(render('zh-CN', 'deep', '<!-- paper-reading-minutes: 35 -->\n'), /<p class="eyebrow-time">约 35 分钟<\/p>/);
    assert.match(render('en', 'brief', '<!-- paper-reading-minutes: 35 -->\n'), /<p class="eyebrow-time">35 min read<\/p>/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
