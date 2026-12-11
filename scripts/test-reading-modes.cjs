const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { parseReadingHeader } = require('./lib/reading-markdown.cjs');
const { scanHtml } = require('./lib/offline-assets.cjs');

const root = path.resolve(__dirname, '..');
const render = (source, output) => spawnSync(process.execPath, [path.join(__dirname, 'render-reading.cjs'), source, output], { encoding: 'utf8' });

test('mode labels follow the audit header, independent of filenames, with Brief as the legacy default', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'paper-reading-modes-'));
  try {
    // A legacy filename must not promote a Brief to Deep.
    const source = path.join(dir, 'legacy-deep-read.md');
    const output = path.join(dir, 'reading.html');
    for (const [header, mode, theme] of [
      ['', 'brief', 'forest'],
      ['<!-- paper-reading-mode: deep -->\n', 'deep', 'forest'],
      ['<!-- paper-reading-theme: plum -->\n<!-- paper-reading-mode: brief -->\n', 'brief', 'plum'],
      ['<!-- paper-reading-mode: deep -->\n<!-- paper-reading-theme: cobalt -->\n', 'deep', 'cobalt'],
    ]) {
      fs.writeFileSync(source, `<!-- paper-reading-lang: en -->\n${header}# A source-grounded reading\n\n## The mechanism\n\nThe full explanation remains visible with $x+1$.\n`);
      const result = render(source, output);
      assert.equal(result.status, 0, result.stderr);
      const html = fs.readFileSync(output, 'utf8');
      assert.ok(html.includes(`<meta name="paper-reading-mode" content="${mode}">`));
      assert.ok(html.includes(`<body data-theme="${theme}">`));
      assert.ok(html.includes(` · ${mode === 'deep' ? 'Deep' : 'Brief'} reading atlas</title>`));
      assert.ok(html.includes(`${mode.toUpperCase()} READING ATLAS · ENGLISH`));
      assert.match(html, /The full explanation remains visible with <span class="inline-math">/);
      assert.match(html, /href="#section-1"/);
      assert.doesNotMatch(html, /<!-- paper-reading-(?:mode|theme):/);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('invalid or duplicate mode metadata fails without replacing an existing output', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'paper-reading-mode-errors-'));
  try {
    const source = path.join(dir, 'source.md');
    const output = path.join(dir, 'reading.html');
    fs.writeFileSync(output, 'existing user output');
    for (const header of [
      '<!-- paper-reading-mode: scan -->\n',
      '<!-- paper-reading-mode: DEEP -->\n',
      '<!-- paper-reading-mode:  -->\n',
      '<!-- paper-reading-mode: deep -->\n<!-- paper-reading-mode: brief -->\n',
    ]) {
      fs.writeFileSync(source, `<!-- paper-reading-lang: en -->\n${header}# Paper\n`);
      const result = render(source, output);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /Unknown paper-reading mode|Repeated paper-reading mode marker/);
      assert.equal(fs.readFileSync(output, 'utf8'), 'existing user output');
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('both catalogues use each reading’s declared mode, creation date, and audited arXiv version', () => {
  const { readings } = JSON.parse(fs.readFileSync(path.join(root, 'readings.json'), 'utf8'));
  const galleries = ['readings.html', 'readings-zh.html'].map(name => {
    const html = fs.readFileSync(path.join(root, 'docs', name), 'utf8');
    const items = html.match(/<li[^>]*data-reading-lang="[^"]+"[^>]*data-reading-mode="[^"]+"[^>]*>[\s\S]*?<\/li>/g) || [];
    assert.equal(items.length, readings.length, name);
    return { items, zh: name === 'readings-zh.html' };
  });
  for (const reading of readings) {
    const source = fs.readFileSync(path.join(root, 'examples', `${reading.slug}-deep-read.md`), 'utf8');
    assert.ok(source.includes(`<!-- paper-reading-mode: ${reading.mode} -->`), reading.slug);
    assert.equal(parseReadingHeader(source).mode, reading.mode, reading.slug);
    const html = fs.readFileSync(path.join(root, 'docs', `${reading.slug}-deep-read.html`), 'utf8');
    assert.ok(html.includes(`<meta name="paper-reading-mode" content="${reading.mode}">`), reading.slug);
    const catalogue = reading.lang === 'en' ? 'readings.html' : 'readings-zh.html';
    assert.ok(html.includes(`class="gallery-link" href="https://xiaofengshi.github.io/paper-reading-skill/${catalogue}"`), reading.slug);
    if (reading.arxiv) {
      assert.match(reading.arxiv, /v[1-9]\d*$/, reading.slug);
      assert.ok(source.includes(reading.arxiv), reading.slug);
    }
    const [year, month, day] = reading.date.split('-');
    for (const { items, zh } of galleries) {
      const item = items.find(item => item.includes(`href="${reading.slug}-deep-read.html"`));
      assert.ok(item, reading.slug);
      assert.ok(item.includes(`data-reading-mode="${reading.mode}"`), reading.slug);
      assert.ok(item.includes(reading.mode === 'deep' ? 'Deep Reading' : 'Brief Reading'), reading.slug);
      const date = zh ? `${year}年${Number(month)}月${Number(day)}日` : reading.date;
      const label = zh ? '生成于' : 'Created';
      assert.ok(item.split('<details>')[0].includes(`${label} <time datetime="${reading.date}">${date}</time>`), reading.slug);
      if (reading.arxiv) assert.ok(item.includes(`href="https://arxiv.org/abs/${reading.arxiv}"`), reading.slug);
    }
  }
});

test('published readings pin their own arXiv links to a version', () => {
  const { readings } = JSON.parse(fs.readFileSync(path.join(root, 'readings.json'), 'utf8'));
  for (const { slug, arxiv } of readings.filter(reading => reading.arxiv)) {
    const base = arxiv.replace(/v\d+$/, '');
    const html = fs.readFileSync(path.join(root, 'docs', `${slug}-deep-read.html`), 'utf8');
    const linkedVersions = new Set();
    scanHtml(html, ({ name, attrs }) => {
      if (name !== 'a') return;
      const href = attrs.get('href')?.value ?? '';
      const id = /^https?:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf|html)\/([^?#]+?)(?:\.pdf)?(?:[?#]|$)/i.exec(href)?.[1];
      if (id?.replace(/v\d+$/, '') !== base) return;
      assert.notEqual(id, base, `${slug}: ${href} must specify a version (audited ${arxiv})`);
      linkedVersions.add(id);
    });
    if (linkedVersions.size) {
      assert.ok(linkedVersions.has(arxiv), `${slug}: links must include the audited version ${arxiv}`);
    }
  }
});

test('every published reading has one unique entry in evals/reader-tasks.md', () => {
  const { readings } = JSON.parse(fs.readFileSync(path.join(root, 'readings.json'), 'utf8'));
  const tasks = fs.readFileSync(path.join(root, 'evals/reader-tasks.md'), 'utf8');
  for (const { slug } of readings) {
    const target = `../docs/${slug}-deep-read.html`;
    const count = tasks.split(target).length - 1;
    assert.equal(count, 1, `evals/reader-tasks.md must reference ${target} exactly once (found ${count})`);
  }
});
