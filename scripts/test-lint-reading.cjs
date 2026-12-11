const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { lintReadingSource } = require('./lint-reading.cjs');

const cli = path.resolve(__dirname, 'lint-reading.cjs');

test('lint-reading catches unfinished drafts, leaked audit tables, punctuation, and bad JSON', () => {
  const source = [
    '<!-- paper-reading-lang: zh-CN -->',
    '<!-- paper-reading-mode: deep -->',
    '# 未完成草稿 — 尚未阅读: Test',
    '',
    'TODO: fill this in.',
    '',
    '| 原文位置 | 内容 | 处理 |',
    '| --- | --- | --- |',
    '| §1 | Intro | 01 |',
    '',
    '## 01 / 标题不能带句号。',
    '',
    '您可以先看长公式 $a_1 + a_2 + a_3 + a_4 + a_5 + a_6 + a_7 + a_8 + a_9 + a_{10} + a_{11} + a_{12}$，以及 $x_{\\text{中文}}$。',
    '',
    '```paper-chart',
    '{bad json}',
    '```',
  ].join('\n');
  const { errors, warnings } = lintReadingSource(source);
  const errorCodes = new Set(errors.map(e => e.code));
  const warnCodes = new Set(warnings.map(w => w.code));
  assert.ok(errorCodes.has('unfinished-draft'));
  assert.ok(errorCodes.has('todo-marker'));
  assert.ok(errorCodes.has('visible-coverage-table'));
  assert.ok(errorCodes.has('heading-punctuation'));
  assert.ok(errorCodes.has('invalid-block-json'));
  assert.ok(warnCodes.has('missing-deep-coverage'));
  assert.ok(warnCodes.has('long-inline-math'));
  assert.ok(warnCodes.has('cjk-in-math'));
  assert.ok(warnCodes.has('second-person-address'));
});

test('lint-reading passes a clean Deep reading with coverage comment and currency text', () => {
  const source = [
    '<!-- paper-reading-lang: zh-CN -->',
    '<!-- paper-reading-mode: deep -->',
    '<!-- Deep Reading coverage',
    '| 原文位置 | 内容 | 处理 |',
    '| --- | --- | --- |',
    '| §1 | Intro | 01 |',
    '-->',
    '# Clean Deep Reading',
    '',
    '## 01 / 成本与机制',
    '',
    '价格从 $3.06 降到 $1.50，符号 $x_i$ 保持简短。引用原文「您可自行核对」不触发二称提示。',
  ].join('\n');
  const { errors, warnings } = lintReadingSource(source);
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
});

test('lint-reading CLI supports --help and --strict', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'paper-reading-lint-'));
  try {
    const help = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
    assert.equal(help.status, 0, help.stderr);
    assert.match(help.stdout, /--strict/);

    const file = path.join(dir, 'warn.md');
    fs.writeFileSync(file, '<!-- paper-reading-lang: en -->\n<!-- paper-reading-mode: deep -->\n# Paper\n\n## 01 / Method\n\nNo coverage comment yet.\n');
    const normal = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
    assert.equal(normal.status, 0, normal.stderr);
    assert.match(normal.stderr, /missing-deep-coverage/);

    const strict = spawnSync(process.execPath, [cli, file, '--strict'], { encoding: 'utf8' });
    assert.equal(strict.status, 1);
    assert.match(strict.stderr, /Lint failed: 0 error\(s\), 1 warning\(s\)/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
