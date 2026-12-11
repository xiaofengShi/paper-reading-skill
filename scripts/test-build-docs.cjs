const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const docs = path.resolve(__dirname, '../docs');
const site = 'https://xiaofengshi.github.io/paper-reading-skill/';
const localizedPages = [
  { home: 'index.html', homeRoute: './', gallery: 'readings.html', other: 'readings-zh.html', lang: 'en', method: 'The reading method', install: 'Get started' },
  { home: 'zh.html', homeRoute: 'zh.html', gallery: 'readings-zh.html', other: 'readings.html', lang: 'zh-CN', method: '论文阅读方法', install: '开始使用' },
];

test('both catalogues default to newest-first readings without topic headings', () => {
  const readings = JSON.parse(fs.readFileSync(path.resolve(docs, '../readings.json'), 'utf8')).readings;
  const expected = readings.map((reading, index) => ({ ...reading, index }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.index - a.index)
    .map(reading => `${reading.slug}-deep-read.html`);
  const examples = fs.readdirSync(path.resolve(docs, '../examples'))
    .filter(name => name.endsWith('-deep-read.md'))
    .map(name => name.replace(/\.md$/, '.html'));
  assert.deepEqual([...expected].sort(), examples.sort(), 'every example appears once in the catalogue');
  for (const { gallery: file } of localizedPages) {
    const html = fs.readFileSync(path.join(docs, file), 'utf8');
    const links = [...html.matchAll(/<li data-reading-lang="[^"]+"[^>]*>[\s\S]*?<strong><a href="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(links, expected, `${file} must use dates across all topics, including without JavaScript`);
    const headers = [...html.matchAll(/<li class="gallery-group"[^>]*>/g)];
    assert.ok(headers.length > 0);
    assert.ok(headers.every(([header]) => /\bhidden(?:\s|>)/.test(header)), 'topic headings start hidden');
  }
});

test('the homepages link to their catalogues and retain the first-paper path', () => {
  for (const { home: file, gallery, lang, method, install } of localizedPages) {
    const html = fs.readFileSync(path.join(docs, file), 'utf8');
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.ok(html.includes(`<h2>${method}</h2>`));
    assert.ok(html.includes(`<h2>${install}</h2>`));
    assert.ok(html.includes('href="#start"'));
    assert.ok(html.includes('id="method"'));
    assert.ok(html.includes('id="get-started"'));
    const legacyEntry = html.match(/id="readings">([^]*?)<\/div>/)?.[1];
    assert.ok(legacyEntry?.includes(`href="${gallery}"`));
    assert.doesNotMatch(html, /id="reading-list"|data-reading-lang|driving-data-learning\.html/);
    assert.ok(html.includes('2106.09685v2'));
    assert.ok(html.includes('paper-readings/lora/reading.html'));
    assert.match(html, /<button[^>]*class="[^"]*\bcopy-code\b[^"]*"[^>]*hidden/);
    assert.ok(html.includes('src="site.js"'));
    assert.ok(html.includes('src="assets/logo.svg"'));
    assert.ok(html.includes('href="#start"'));
    assert.doesNotMatch(html, /<li><strong>[^<]*[.。]<\/strong>/);
    for (const [, heading] of html.matchAll(/<h[1-6][^>]*>([^<]+)<\/h[1-6]>/g)) {
      assert.doesNotMatch(heading.trim(), /[.。?？!！:：]$/);
    }
    assert.ok(html.includes('href="https://github.com/xiaofengShi/paper-reading-skill"'));
    for (const resource of ['reading-quality.md', 'reader-tasks.md']) {
      assert.ok(html.includes(`href="https://github.com/xiaofengShi/paper-reading-skill/blob/main/evals/${resource}"`));
    }
    assert.ok(html.includes('skills add xiaofengShi/paper-reading-skill --skill paper-reading --agent codex --copy --yes'));
    assert.ok(html.includes('rel="canonical"'));
    assert.ok(html.includes('hreflang="zh-CN"'));
    assert.ok(html.includes('hreflang="en"'));
  }
});

test('the MiMo homepage preview and reading use the catalogue mode', () => {
  const { readings } = JSON.parse(fs.readFileSync(path.resolve(docs, '../readings.json'), 'utf8'));
  const { mode } = readings.find(reading => reading.slug === 'mimo-v2.6');
  const enMode = mode === 'deep' ? 'Deep Reading' : 'Brief Reading';
  const zhMode = mode === 'deep' ? '深读' : '导读';
  const svg = fs.readFileSync(path.join(docs, 'assets/atlas-preview.svg'), 'utf8');
  const article = fs.readFileSync(path.join(docs, 'mimo-v2.6-deep-read.html'), 'utf8');
  assert.ok(svg.includes(`MIMO-V2.6  /  ${enMode.toUpperCase()}</text>`));
  assert.ok(svg.includes(`Editorial illustration for the MiMo-V2.6 ${enMode}</text>`));
  assert.ok(article.includes(`<meta name="paper-reading-mode" content="${mode}">`));
  for (const { home, lang } of localizedPages) {
    const html = fs.readFileSync(path.join(docs, home), 'utf8');
    const modeLabel = lang === 'en' ? enMode : zhMode;
    assert.ok(html.includes(`<div class="preview-toolbar"><span>${modeLabel}</span>`));
    assert.ok(html.includes(`<meta property="og:image" content="${site}assets/atlas-preview.png">`));
  }
});

test('the catalogues are independently addressable, switch language, and include the tutorial', () => {
  const sitemap = fs.readFileSync(path.join(docs, 'sitemap.xml'), 'utf8');
  for (const { gallery, homeRoute, other, lang } of localizedPages) {
    const html = fs.readFileSync(path.join(docs, gallery), 'utf8');
    assert.ok(html.includes(`<html lang="${lang}">`));
    assert.ok(html.includes(`rel="canonical" href="${site}${gallery}"`));
    assert.ok(html.includes(`href="${site}${other}"`));
    assert.ok(html.includes(`class="lang" href="${other}"`));
    assert.ok(html.includes(`href="${homeRoute}#start"`));
    assert.ok(html.includes('href="driving-data-learning.html"'));
    assert.ok(html.includes('href="downloads/driving-data-learning-labs.zip"'));
    assert.ok(html.includes('data-filter="zh-CN"'));
    assert.ok(html.includes('data-filter-kind="source"'));
    assert.ok(html.includes('class="gallery-pages"'));
    assert.ok(html.includes('<script src="site.js" defer>'));
    assert.doesNotMatch(html, /id="get-started"|class="copy-block"/);
    assert.ok(sitemap.includes(`<loc>${site}${gallery}</loc>`));
  }
});

test('both homepages and catalogues have working local document links and anchors', () => {
  for (const file of localizedPages.flatMap(({ home, gallery }) => [home, gallery])) {
    const html = fs.readFileSync(path.join(docs, file), 'utf8');
    assert.doesNotMatch(html, /(?:href|src)="docs\//);
    for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:)/.test(target)) continue;
      const [relative, anchor] = target.split('#');
      const destination = path.join(docs, relative === './' ? 'index.html' : relative || file);
      assert.ok(fs.existsSync(destination), `${file} points to missing ${target}`);
      if (anchor) {
        const linked = destination === path.join(docs, file) ? html : fs.readFileSync(destination, 'utf8');
        assert.ok(linked.includes(`id="${anchor}"`), `${file} points to missing ${target}`);
      }
    }
  }
  assert.ok(fs.existsSync(path.join(docs, 'assets/atlas-preview.png')));
  assert.ok(fs.existsSync(path.join(docs, 'assets/logo.svg')));
});

test('the published reader audit links its quality resources to GitHub', () => {
  const html = fs.readFileSync(path.join(docs, 'reader-audit.html'), 'utf8');
  for (const resource of ['reading-quality.md', 'reader-tasks.md']) {
    assert.ok(html.includes(`href="https://github.com/xiaofengShi/paper-reading-skill/blob/main/evals/${resource}"`));
  }
  for (const file of ['teaching-update-20261027.html', 'examples-rebuild-20261027.html']) {
    const report = fs.readFileSync(path.join(docs, file), 'utf8');
    assert.doesNotMatch(report, /href="\.\.\/docs\//, `${file} must use its generated docs location`);
    const readingLinks = [...report.matchAll(/href="(\.\/[^"/]+-deep-read\.html)"/g)];
    assert.ok(readingLinks.length > 0, `${file} links to its readings`);
    for (const [, target] of readingLinks) {
      assert.ok(fs.existsSync(path.join(docs, target)), `${file} points to missing ${target}`);
      assert.ok(new URL(target, `https://example.test/paper-reading-skill/${file}`).pathname.startsWith('/paper-reading-skill/'));
    }
  }
});

test('editorial maps explain paper relationships without depicting dead chapter controls', () => {
  for (const file of [
    path.join(docs, 'assets/atlas-preview.svg'),
    path.resolve(docs, '../examples/assets/attention-atlas.svg'),
    path.resolve(docs, '../examples/assets/deepseek-atlas.svg'),
  ]) {
    const svg = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(svg, /READING PATH|0[1-7]\s+(?:Whole|The whole|RL learning|GRS|Runtime|MOPD2|Experiments|CED|CSA2|Replay|Training|Evaluation)/);
    assert.match(svg, /PAPER QUESTION|SYSTEM QUESTION/);
  }
  for (const file of ['attention-is-all-you-need-deep-read.html', 'deepseek-v4.1-flash-deep-read.html']) {
    const html = fs.readFileSync(path.join(docs, file), 'utf8');
    assert.match(html, /<nav class="toc"/);
    assert.match(html, /href="#section-1"/);
  }
});
