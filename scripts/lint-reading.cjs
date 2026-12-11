#!/usr/bin/env node
// Pre-flight checks for a Markdown reading source before rendering or sharing.
// Usage: node scripts/lint-reading.cjs <reading.md> [--strict] [--help]
const fs = require('node:fs');
const path = require('node:path');
const { parseReadingHeader } = require('./lib/reading-markdown.cjs');

const usage = `Usage: node scripts/lint-reading.cjs <reading.md> [--strict]

Check a Paper Reading Markdown audit source for common authoring and delivery
issues before rendering: unfinished draft markers, leaked audit tables, Deep
coverage comments, heading punctuation, narrow-screen math risks, chart palette
limits, and large local image inputs.

Options:
  --strict  Exit with code 1 when warnings are reported (not only errors).
  --help    Show this help.
`;

const INLINE_MATH_WARN_CHARS = 55;
const RAW_IMAGES_WARN_BYTES = Math.round(3.75 * 1024 * 1024); // ~5 MiB after base64 expansion

function stripCodeAndComments(markdown) {
  const lines = markdown.split(/\r?\n/);
  const kept = [];
  let fence = null;
  let inComment = false;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (marker) {
      if (!fence) fence = { char: marker[1][0], len: marker[1].length };
      else if (marker[1][0] === fence.char && marker[1].length >= fence.len && !marker[2].trim()) fence = null;
      kept.push({ lineNo: index + 1, text: '' });
      continue;
    }
    if (fence) { kept.push({ lineNo: index + 1, text: '' }); continue; }
    let text = line;
    if (inComment) {
      const end = text.indexOf('-->');
      if (end < 0) { kept.push({ lineNo: index + 1, text: '' }); continue; }
      text = text.slice(end + 3);
      inComment = false;
    }
    text = text.replace(/<!--[\s\S]*?-->/g, '');
    const open = text.indexOf('<!--');
    if (open >= 0) {
      text = text.slice(0, open);
      inComment = true;
    }
    // Strip inline code spans so illustrative syntax does not trigger lint warnings.
    text = text.replace(/(`+)[^`]*?\1/g, '');
    kept.push({ lineNo: index + 1, text });
  }
  return kept;
}

function extractFencedBlocks(markdown) {
  const blocks = [];
  const lines = markdown.split(/\r?\n/);
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (!current && marker) {
      current = { char: marker[1][0], len: marker[1].length, lang: marker[2].trim(), startLine: i + 1, body: [] };
    } else if (current && marker && marker[1][0] === current.char && marker[1].length >= current.len && !marker[2].trim()) {
      blocks.push({ lang: current.lang, startLine: current.startLine, text: current.body.join('\n') });
      current = null;
    } else if (current) {
      current.body.push(line);
    }
  }
  return blocks;
}

function lintReadingSource(source, { sourcePath = null } = {}) {
  const errors = [];
  const warnings = [];
  let header;
  try {
    header = parseReadingHeader(source);
  } catch (error) {
    errors.push({ code: 'header', line: 1, message: error.message });
    return { errors, warnings, header: null };
  }

  const proseLines = stripCodeAndComments(header.body);
  const headerOffset = source.slice(0, source.length - header.body.length).split(/\r?\n/).length - 1;
  const lineNum = entry => entry.lineNo + headerOffset;

  // 1. Unfinished draft markers & TODOs
  for (const entry of proseLines) {
    if (/\bUNFINISHED DRAFT\b|未完成草稿/.test(entry.text)) {
      errors.push({ code: 'unfinished-draft', line: lineNum(entry), message: 'Unfinished draft marker is still present in visible text' });
      break;
    }
  }
  for (const entry of proseLines) {
    if (/^\s*TODO:/.test(entry.text)) {
      errors.push({ code: 'todo-marker', line: lineNum(entry), message: 'Unresolved TODO marker in visible prose' });
      break;
    }
  }

  // 2. Visible audit coverage table leaked outside HTML comments
  for (const entry of proseLines) {
    if (/^\|\s*(?:原文位置|原文范围|Source section)\s*\|/i.test(entry.text)) {
      errors.push({ code: 'visible-coverage-table', line: lineNum(entry), message: 'Audit coverage table appears in visible Markdown; move it inside <!-- Deep Reading coverage ... -->' });
      break;
    }
  }

  // 3. Deep mode requires a coverage audit comment
  if (header.mode === 'deep') {
    const comments = source.match(/<!--[\s\S]*?-->/g) || [];
    const hasCoverage = comments.some(comment => /Deep Reading coverage|覆盖/i.test(comment));
    if (!hasCoverage) {
      warnings.push({ code: 'missing-deep-coverage', line: 1, message: 'Deep Reading is missing a <!-- Deep Reading coverage ... --> audit comment' });
    }
  }

  // 4. Headings ending with sentence punctuation
  for (const entry of proseLines) {
    const heading = entry.text.match(/^#{1,6}\s+(.+?)\s*$/);
    if (heading && /[.。?？!！:：;；]$/.test(heading[1])) {
      errors.push({ code: 'heading-punctuation', line: lineNum(entry), message: `Heading ends with sentence punctuation: "${heading[1]}"` });
    }
  }

  // 5. Display math & inline math narrow-screen / CJK checks
  let inDisplay = false;
  let displayStart = 0;
  let displayBuf = [];
  for (const entry of proseLines) {
    const text = entry.text;
    const singleLineDisplay = text.match(/^\s*\$\$(.+?)\$\$\s*$/);
    if (singleLineDisplay) {
      if (/[\u4e00-\u9fff]/.test(singleLineDisplay[1])) {
        warnings.push({ code: 'cjk-in-math', line: lineNum(entry), message: 'Display math contains CJK characters (risks narrow-screen overflow; move prose outside KaTeX)' });
      }
      continue;
    }
    if (/^\s*\$\$\s*$/.test(text)) {
      if (!inDisplay) { inDisplay = true; displayStart = lineNum(entry); displayBuf = []; }
      else {
        inDisplay = false;
        if (/[\u4e00-\u9fff]/.test(displayBuf.join('\n'))) {
          warnings.push({ code: 'cjk-in-math', line: displayStart, message: 'Display math block contains CJK characters (risks narrow-screen overflow; move prose outside KaTeX)' });
        }
      }
      continue;
    }
    if (inDisplay) { displayBuf.push(text); continue; }

    // Inline math checks using the same Pandoc boundary rules as the renderer
    const inlineRegex = /(?<!\\)\$(?!\s)([^$\n]*?[^\s$\\])\$(?![0-9])/g;
    for (const match of text.matchAll(inlineRegex)) {
      const expr = match[1].trim();
      if (/^\d[\d,.]*(?:[-–]\d[\d,.]*)?(?:\/[A-Za-z]+)?[\s、，。；：（）()]*[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(expr)) continue;
      if (expr.length > INLINE_MATH_WARN_CHARS) {
        warnings.push({ code: 'long-inline-math', line: lineNum(entry), message: `Long inline math (${expr.length} chars) may scroll on phones; prefer display math ($$...$$)` });
      }
      if (/[\u4e00-\u9fff]/.test(expr)) {
        warnings.push({ code: 'cjk-in-math', line: lineNum(entry), message: 'Inline math contains CJK characters; move Chinese wording into surrounding prose' });
      }
    }

    // 6. Polite Chinese second-person address ("您") outside quotes
    const unquoted = text.replace(/「[^」]*」|“[^”]*”|"[^"]*"/g, '');
    if (header.lang === 'zh-CN' && /您/.test(unquoted)) {
      warnings.push({ code: 'second-person-address', line: lineNum(entry), message: 'Visible prose uses second-person "您"; keep shareable readings free of direct requester address' });
    }
  }

  // 7. Custom JSON blocks check (syntax & segments palette size)
  const customNames = new Set(['paper-map', 'paper-path', 'paper-contrast', 'paper-experiments', 'paper-chart', 'paper-check', 'paper-lab']);
  for (const block of extractFencedBlocks(source)) {
    if (!customNames.has(block.lang)) continue;
    let data;
    try {
      data = JSON.parse(block.text);
    } catch (error) {
      errors.push({ code: 'invalid-block-json', line: block.startLine, message: `Invalid JSON in ${block.lang} block: ${error.message}` });
      continue;
    }
    if (block.lang === 'paper-chart' && data.type === 'segments' && Array.isArray(data.rows) && data.rows.length > 8) {
      warnings.push({ code: 'segments-palette', line: block.startLine, message: `segments chart has ${data.rows.length} rows; the built-in palette has 8 distinct shades` });
    }
  }

  // 8. Local image payload size advisory (when sourcePath is available)
  if (sourcePath) {
    const dir = path.dirname(path.resolve(sourcePath));
    const seen = new Set();
    let totalImageBytes = 0;
    const refs = [
      ...proseLines.flatMap(e => [...e.text.matchAll(/!\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))/g)].map(m => m[1] || m[2])),
      ...proseLines.flatMap(e => [...e.text.matchAll(/<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)].map(m => m[1] || m[2] || m[3])),
    ];
    for (const ref of refs) {
      if (!ref || /^(?:data:|https?:|\/\/)/i.test(ref)) continue;
      let decoded;
      try { decoded = decodeURIComponent(ref.trim()); } catch { continue; }
      const file = path.resolve(dir, decoded);
      if (seen.has(file) || !fs.existsSync(file)) continue;
      seen.add(file);
      try {
        const stat = fs.statSync(file);
        if (stat.isFile()) totalImageBytes += stat.size;
      } catch {}
    }
    if (totalImageBytes > RAW_IMAGES_WARN_BYTES) {
      const estimatedHtmlMiB = ((totalImageBytes * 4 / 3) / (1024 * 1024)).toFixed(2);
      warnings.push({ code: 'large-images', line: 1, message: `Referenced local images total ${(totalImageBytes / (1024 * 1024)).toFixed(2)} MiB (~${estimatedHtmlMiB} MiB embedded); follow references/figure-extraction.md to reduce file size` });
    }
  }

  return { errors, warnings, header };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    if (args.length !== 1) throw new Error('Use --help on its own.');
    process.stdout.write(usage);
    return;
  }
  let strict = false;
  let target = null;
  for (const arg of args) {
    if (arg === '--strict') strict = true;
    else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}. Run with --help.`);
    else if (!target) target = arg;
    else throw new Error(`Unexpected argument: ${arg}. Run with --help.`);
  }
  if (!target) {
    console.error('Usage: node scripts/lint-reading.cjs <reading.md> [--strict]');
    process.exit(2);
  }
  const resolved = path.resolve(target);
  const source = fs.readFileSync(resolved, 'utf8');
  const { errors, warnings } = lintReadingSource(source, { sourcePath: resolved });
  for (const item of errors) console.error(`ERROR [line ${item.line}] (${item.code}): ${item.message}`);
  for (const item of warnings) console.warn(`WARN  [line ${item.line}] (${item.code}): ${item.message}`);
  if (errors.length || (strict && warnings.length)) {
    console.error(`Lint failed: ${errors.length} error(s), ${warnings.length} warning(s).`);
    process.exitCode = 1;
  } else {
    console.log(`Lint passed: ${resolved} (${errors.length} errors, ${warnings.length} warnings)`);
  }
}

if (require.main === module) {
  try { main(); } catch (error) {
    console.error(`Cannot lint reading: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { lintReadingSource };
