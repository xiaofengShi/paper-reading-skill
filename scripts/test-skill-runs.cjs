const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const runs = process.env.PAPER_READING_SKILL_RUNS ?? path.join(__dirname, '..', 'reports', 'skill-runs-20261210');

function renderRun(caseName) {
  const source = path.resolve(runs, caseName, 'reading.md');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reading-skill-run-'));
  try {
    const output = path.join(dir, 'reading.html');
    const result = spawnSync(process.execPath, [path.join(__dirname, 'render-reading.cjs'), source, output], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return { source: fs.readFileSync(source, 'utf8'), html: fs.readFileSync(output, 'utf8') };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('the proof run delivers Chinese Deep HTML from a source with a coverage record', () => {
  const { source, html } = renderRun('proof');
  assert.match(source, /<!-- Deep Reading coverage\b/);
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /<meta name="paper-reading-mode" content="deep">/);
  assert.match(html, /class="display-math"/);
  assert.match(html, /<a class="hero-link" href="#section-1"/);
});

test('the abstract-only run records an incomplete Deep request without a finished reading', () => {
  const dir = path.resolve(runs, 'abstract-only');
  const status = fs.readFileSync(path.join(dir, 'status.md'), 'utf8');
  assert.match(status, /Deep Reading/);
  assert.match(status, /未完成/);
  assert.match(status, /1904\.11491v1/);
  for (const file of fs.readdirSync(dir)) {
    assert.doesNotMatch(file, /^(?:reading\.md|.*\.html)$/i);
  }
});

test('the beginner run delivers English Brief HTML with math and reported comparison', () => {
  const { html } = renderRun('novice');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<meta name="paper-reading-mode" content="brief">/);
  assert.match(html, /class="display-math"/);
  assert.match(html, /https:\/\/arxiv\.org\/(?:abs|pdf)\/1503\.02531v1/);
  assert.match(html, /58\.9%/);
  assert.match(html, /60\.8%/);
});
