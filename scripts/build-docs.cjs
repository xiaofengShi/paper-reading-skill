// Each README supplies the project homepage and reading catalogue for its language.
const fs = require('node:fs');
const path = require('node:path');
async function main() {
const { marked } = await import('marked');

const root = path.resolve(__dirname, '..');
const { button, buttonLink } = require('./build-site-assets.cjs')(root, process.argv.includes('--check'));
const site = 'https://xiaofengshi.github.io/paper-reading-skill/';
const repo = 'https://github.com/xiaofengShi/paper-reading-skill';
const sourceBase = `${repo}/blob/main/`;
const readings = JSON.parse(fs.readFileSync(path.join(root, 'readings.json'), 'utf8')).readings;
const previewReading = readings.find(reading => reading.slug === 'mimo-v2.6');
const pages = [
  { source: 'README.md', output: 'index.html', gallery: 'readings.html', lang: 'en', otherLabel: '中文', nav: 'Navigation', skip: 'Skip to content', eyebrow: 'AN AGENT SKILL FOR BRIEF & DEEP PAPER READING', footer: 'Read deeply. Keep the evidence close.' },
  { source: 'README.zh-CN.md', output: 'zh.html', gallery: 'readings-zh.html', lang: 'zh-CN', otherLabel: 'English', nav: '主导航', skip: '跳到正文', eyebrow: '面向论文导读与深读的 AGENT SKILL', footer: '读懂全文，证据就在身边。' },
];

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const rewriteLinks = html => html.replace(/\b(href|src)="([^"]+)"/g, (_, attr, target) => {
  if (target.startsWith('#')) {
    const label = decodeURIComponent(target.slice(1));
    return `${attr}="#${esc(sectionIds[label] || label)}"`;
  }
  if (target.startsWith(site)) return `${attr}="${esc(target.slice(site.length) || './')}"`;
  if (/^(https?:|mailto:|#|data:)/.test(target)) return `${attr}="${target}"`;
  if (target === 'README.md') return `${attr}="./"`;
  if (target === 'README.zh-CN.md') return `${attr}="zh.html"`;
  if (target.startsWith('docs/')) return `${attr}="${esc(target.slice(5))}"`;
  return `${attr}="${sourceBase}${esc(target)}"`;
});

const sectionIds = {
  'Start with one paper': 'start', '从一篇论文开始': 'start',
  'Explore complete readings': 'readings', '阅读完整样例': 'readings',
  'Standalone tutorial': 'tutorial', '独立教程': 'tutorial',
  'What you get': 'deliverables', '你会得到什么': 'deliverables',
  'The reading method': 'method', '论文阅读方法': 'method',
  'Get started': 'get-started', '开始使用': 'get-started',
  'How it works': 'how-it-works', '工作方式': 'how-it-works',
  'Validation and scope': 'quality', '验证与适用范围': 'quality',
  'Maintainer notes': 'maintainers', '维护说明': 'maintainers',
};
function copyBlocks(html, page) {
  const label = page.lang === 'en' ? 'Copy' : '复制';
  return html.replace(/<pre>([\s\S]*?)<\/pre>/g, (_, code) => `<div class="copy-block">${button(label, { className: 'copy-code', hidden: true })}<pre>${code}</pre><span class="copy-status" role="status"></span></div>`);
}
// The README keeps only a capped index between the readings-index markers;
// the catalogue renders the complete gallery from readings.json instead.
function readingsSectionTokens(section) {
  const kept = [];
  let skipping = false;
  for (const token of section) {
    const text = token.text || '';
    if (token.type === 'html' && text.includes('readings-index:start')) { skipping = true; continue; }
    if (token.type === 'html' && text.includes('readings-index:end')) { skipping = false; continue; }
    if (!skipping) kept.push(token);
  }
  return kept;
}
const TAG_ORDER = ['Agent', 'RL', 'Post-training', 'World-Model', 'Multimodal', 'RAG', 'Eval', 'Architecture', 'Survey', 'Claude'];
function readingsGallery(page) {
  const zh = page.lang === 'zh-CN';
  const enriched = readings.map((r, index) => ({ ...r, index, tags: Array.isArray(r.tags) ? r.tags : [] }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.index - a.index);
  const groups = new Map();
  for (const r of enriched) {
    const key = r.tags[0] || 'Other';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const order = [...TAG_ORDER.filter(t => groups.has(t)), ...[...groups.keys()].filter(t => !TAG_ORDER.includes(t) && t !== 'Other').sort()];
  if (groups.has('Other')) order.push('Other');
  const items = new Map();
  const headers = [];
  for (const key of order) {
    const members = groups.get(key);
    headers.push(`<li class="gallery-group" data-group="${esc(key)}" hidden><h2>${esc(key)}</h2><span>${members.length}</span></li>`);
    for (const r of members) {
      const langLabel = r.lang === 'en' ? 'English' : '中文';
      const tool = r.tool ? ` · ${esc(r.tool)}` : '';
      const arxiv = r.arxiv ? ` <a href="https://arxiv.org/abs/${esc(r.arxiv)}">arXiv:${esc(r.arxiv)}</a>.` : '';
      const source = !r.arxiv && r.url ? ` <a href="${esc(r.url)}">${zh ? '原文' : 'Source'}</a>.` : '';
      const summary = zh ? r.summaryZh : r.summaryEn;
      const open = zh ? '打开阅读文档 →' : 'Open the reading →';
      if (!['brief', 'deep'].includes(r.mode)) throw new Error(`${r.slug}: mode must be brief or deep`);
      const modeLabel = r.mode === 'deep' ? 'Deep Reading' : 'Brief Reading';
      const badges = r.tags.map(tag => `<code>${esc(tag)}</code>`).join(' ');
      const details = zh ? '查看阅读简介' : 'About this reading';
      const [year, month, day] = r.date.split('-');
      const dateLabel = zh ? '生成于' : 'Created';
      const date = zh ? `${year}年${Number(month)}月${Number(day)}日` : r.date;
      const sourceType = (r.url && !r.arxiv) ? 'article' : 'paper';
      items.set(r.slug, `<li data-reading-lang="${r.lang}" data-reading-mode="${r.mode}" data-source-type="${sourceType}" data-primary-tag="${esc(key)}" data-tags="${esc(r.tags.join(' '))}"><div class="reading-meta"><span>${langLabel}</span><span class="mode-${r.mode}">${modeLabel}</span>${badges}</div><div><strong><a href="${esc(r.slug)}-deep-read.html">${esc(r.title)}</a></strong><p class="reading-date">${dateLabel} <time datetime="${esc(r.date)}">${esc(date)}</time></p></div><details><summary>${details}</summary><p>${esc(summary)}${arxiv}${source}${tool}</p></details><a class="reading-open" href="${esc(r.slug)}-deep-read.html">${open}</a></li>`);
    }
  }
  return `<ul id="reading-list">\n${[...enriched.map(r => items.get(r.slug)), ...headers].join('\n')}\n</ul>`;
}
function galleryContents(page) {
  const en = page.lang === 'en';
  const enCount = readings.filter(r => r.lang === 'en').length;
  const zhCount = readings.filter(r => r.lang === 'zh-CN').length;
  const briefCount = readings.filter(r => r.mode === 'brief').length;
  const deepCount = readings.filter(r => r.mode === 'deep').length;
  const articleCount = readings.filter(r => r.url && !r.arxiv).length;
  const paperCount = readings.length - articleCount;
  const labels = en
    ? ['Reading language', `All (${readings.length})`, `English (${enCount})`, `中文 (${zhCount})`]
    : ['阅读文档语言', `全部 (${readings.length})`, `English (${enCount})`, `中文 (${zhCount})`];
  const tagLabels = en ? ['Topic', 'All'] : ['主题', '全部'];
  const tagPool = TAG_ORDER.filter(t => readings.some(r => Array.isArray(r.tags) && r.tags.includes(t)));
  const langRow = `<div class="gallery-filter-row" role="group" aria-label="${labels[0]}" data-filter-scope="lang"><span class="gallery-filter-label" aria-hidden="true">${labels[0]}</span>${['all', 'en', 'zh-CN'].map((value, index) => button(labels[index + 1], { 'data-filter-kind': 'lang', 'data-filter': value, 'aria-pressed': index === 0 })).join('')}</div>`;
  const sourceLabel = en ? 'Source type' : '来源类型';
  const sourceLabels = en ? ['All', `Papers & reports (${paperCount})`, `Engineering posts (${articleCount})`] : ['全部', `学术论文 (${paperCount})`, `工程文章 (${articleCount})`];
  const sourceRow = `<div class="gallery-filter-row" role="group" aria-label="${sourceLabel}" data-filter-scope="source"><span class="gallery-filter-label" aria-hidden="true">${sourceLabel}</span>${['all', 'paper', 'article'].map((value, index) => button(sourceLabels[index], { 'data-filter-kind': 'source', 'data-filter': value, 'aria-pressed': index === 0 })).join('')}</div>`;
  const tagRow = `<div class="gallery-filter-row" role="group" aria-label="${tagLabels[0]}" data-filter-scope="tag"><span class="gallery-filter-label" aria-hidden="true">${tagLabels[0]}</span>${button(tagLabels[1], { 'data-filter-kind': 'tag', 'data-filter': 'all', 'aria-pressed': true })}${tagPool.map(t => button(t, { 'data-filter-kind': 'tag', 'data-filter': t, 'aria-pressed': false })).join('')}</div>`;
  const depthLabel = en ? 'Reading depth' : '阅读深度';
  const modeRow = `<div class="gallery-filter-row" role="group" aria-label="${depthLabel}" data-filter-scope="mode"><span class="gallery-filter-label" aria-hidden="true">${depthLabel}</span>${['all', 'brief', 'deep'].map((value, index) => button([en ? 'All' : '全部', `Brief (${briefCount})`, `Deep (${deepCount})`][index], { 'data-filter-kind': 'mode', 'data-filter': value, 'aria-pressed': index === 0 })).join('')}</div>`;
  return `<div class="gallery-controls" hidden><label class="gallery-search">${en ? 'Find a reading' : '查找阅读文档'}<input type="search" aria-controls="reading-list" placeholder="${en ? 'Search title, topic, or arXiv ID' : '搜索标题、主题或 arXiv 编号'}"></label>${button(en ? 'Reset filters' : '重置筛选', { className: 'gallery-reset' })}<fieldset class="gallery-filter"><legend class="visually-hidden">${en ? 'Filter readings' : '筛选阅读文档'}</legend>${langRow}${sourceRow}${modeRow}${tagRow}</fieldset><span class="gallery-status" role="status" aria-atomic="true"></span></div>
  ${readingsGallery(page)}
  <p class="gallery-empty" hidden>${en ? 'No readings found. Change your search or reset the filters above.' : '没有找到匹配的阅读文档。请更换关键词，或使用上方的“重置筛选”。'}</p>
  <nav class="gallery-pagination" aria-label="${en ? 'Reading pages' : '阅读列表分页'}" hidden>${button(en ? '← Previous' : '← 上一页', { 'data-page': 'previous', 'aria-controls': 'reading-list' })}<div class="gallery-pages" role="group" aria-label="${en ? 'Page numbers' : '页码跳转'}"></div><span class="gallery-page"></span>${button(en ? 'Next →' : '下一页 →', { 'data-page': 'next', 'aria-controls': 'reading-list' })}</nav>`;
}

const homePath = page => page.lang === 'en' ? './' : page.output;
function writePage(page, { title, description, nav, main, gallery = false }) {
  const route = p => gallery ? p.gallery : homePath(p);
  const url = p => new URL(route(p), site).href;
  const other = pages.find(p => p !== page);
  const html = `<!doctype html>
<html lang="${page.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url(page)}">
  <link rel="alternate" hreflang="en" href="${url(pages[0])}">
  <link rel="alternate" hreflang="zh-CN" href="${url(pages[1])}">
  <link rel="alternate" hreflang="x-default" href="${url(pages[0])}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Paper Reading Skill">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url(page)}">
  <meta property="og:image" content="${site}assets/atlas-preview.png">
  <meta property="og:locale" content="${page.lang === 'en' ? 'en_US' : 'zh_CN'}">
  <meta name="twitter:card" content="summary_large_image">
${gallery ? '' : `  <script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"SoftwareSourceCode",name:"Paper Reading Skill",codeRepository:repo,license:`${repo}/blob/main/LICENSE`,programmingLanguage:"JavaScript",description})}</script>\n`}  <title>${esc(title)}</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="style.css">
  <script src="site.js" defer></script>
</head>
<body>
  <a class="skip" href="#main">${page.skip}</a>
  <header class="site-header">
    <a class="brand" href="${homePath(page)}" aria-label="Paper Reading Skill"><img src="assets/logo.svg" alt="" width="35" height="35"><span>Paper Reading</span></a>
    <nav aria-label="${page.nav}">${nav}<a class="nav-repo" href="${repo}">GitHub ↗</a><a class="lang" href="${route(other)}" hreflang="${other.lang}">${page.otherLabel}</a></nav>
  </header>
  <main id="main">
    ${main}
  </main>
  <footer class="site-footer"><span>${page.footer} · <a href="${sourceBase}LICENSE">MIT</a></span><span><a href="${repo}">GitHub</a> · <a href="${repo}/issues">Issues</a> · <a href="${route(other)}" hreflang="${other.lang}">${page.otherLabel}</a></span></footer>
</body>
</html>
`;
  const file = gallery ? page.gallery : page.output;
  const output = path.join(root, 'docs', file);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== html) throw new Error(`${file} is stale; run npm run build:docs`);
  } else {
    fs.writeFileSync(output, html);
  }
}
for (const page of pages) {
  const en = page.lang === 'en';
  const tokens = marked.lexer(fs.readFileSync(path.join(root, page.source), 'utf8'));
  const title = tokens.shift();
  if (title?.type !== 'html' || !/<h1 align="center">Paper Reading Skill<\/h1>/.test(title.text)) throw new Error(`${page.source} needs one centered H1`);
  const intro = title.text.match(/<p align="center"><strong>([^<]+)<\/strong>\s*([^<]+)<\/p>/);
  if (!intro) throw new Error(`${page.source} needs a centered lead sentence`);

  const hero = [];
  const sections = [];
  let current = hero;
  for (const token of tokens) {
    if (token.type === 'heading' && token.depth === 2) {
      current = [token];
      sections.push(current);
    } else {
      current.push(token);
    }
  }
  const preview = hero.find(token => token.type === 'paragraph' && token.text.startsWith('!['));
  if (!preview) throw new Error(`${page.source} needs a preview image`);
  const sectionList = sections.map((section, index) => ({ section, id: sectionIds[section[0].text] || `section-${index + 1}` }));
  for (const id of ['readings', 'tutorial', 'start', 'quality']) {
    if (!sectionList.some(item => item.id === id)) throw new Error(`${page.source} needs its ${id} section`);
  }
  const renderedSection = ({ section, id }) => {
    let body = copyBlocks(rewriteLinks(marked.parser(section)), page);
    const tableLabels = {
      start: en ? 'Brief and Deep Reading comparison' : 'Brief 与 Deep Reading 模式对照',
      quality: en ? 'Validation checks and boundaries' : '验证方式与结论边界',
    };
    if (tableLabels[id]) {
      body = body.replace(/<table>[\s\S]*?<\/table>/g, table => `<div class="mode-comparison" role="region" aria-label="${tableLabels[id]}" tabindex="0">${table}</div>`);
    }
    return `<section class="content-section ${id}" id="${id}">\n${body}\n</section>`;
  };
  const homeSections = sectionList.filter(({ id }) => id !== 'readings' && id !== 'tutorial').map(renderedSection).join('\n');
  const headline = intro[1].replace(/[.!?。！？]+$/, '');
  const lead = intro[2].trim();
  const summary = `${intro[1]} ${lead}`;
  const description = summary.length > 190 ? `${summary.slice(0, 187)}…` : summary;
  const startLabel = en ? 'Get started' : '开始使用';
  const previewMode = previewReading.mode === 'deep' ? (en ? 'Deep Reading' : '深读') : (en ? 'Brief Reading' : '导读');
  writePage(page, {
    title: en ? 'Paper Reading Skill — Brief & Deep Reading for research papers' : 'Paper Reading Skill — 论文导读与深读',
    description,
    nav: `<a href="${page.gallery}">${en ? 'Readings' : '阅读目录'}</a><a href="#start">${startLabel}</a><a href="#quality">${en ? 'Quality' : '质量与范围'}</a>`,
    main: `<section class="hero" aria-labelledby="page-title">
      <div class="hero-copy"><p class="eyebrow">${page.eyebrow}</p><h1 id="page-title">${esc(headline)}</h1>${marked.parse(lead)}<div class="hero-actions" id="readings">${buttonLink(en ? 'Browse all readings →' : '浏览全部阅读 →', page.gallery, true)}${buttonLink(en ? 'Use with your paper' : '用自己的论文试试', '#start')}</div><p class="works-with">Codex · Claude Code · Kimi Code <span>MIT · ${en ? 'Open source · No separate API key' : '开源 · 无需额外 API Key'}</span></p></div>
      <figure class="hero-visual"><div class="preview-toolbar"><span>${previewMode}</span><span>${esc(previewReading.title)} · 中文</span></div>${rewriteLinks(marked.parser([preview]))}<figcaption>${en ? 'One connected view of the question, mechanism, and evidence.' : '把研究问题、方法机制与实验证据连接起来。'}</figcaption></figure>
    </section>
    <dl class="site-facts" aria-label="${en ? 'At a glance' : '项目概览'}"><div><dt>${readings.length}</dt><dd>${en ? 'Published readings' : '篇已发布阅读文档'}</dd></div><div><dt>Brief / Deep</dt><dd>${en ? 'Choose your reading depth' : '按需选择阅读深度'}</dd></div><div><dt>HTML + Markdown</dt><dd>${en ? 'Read offline, check the sources' : '离线阅读，保留可核查的来源'}</dd></div></dl>
    <div class="content-wrap">${homeSections}</div>`,
  });

  const { section: [galleryHeading, ...notes] } = sectionList.find(({ id }) => id === 'readings');
  const tutorial = sectionList.find(({ id }) => id === 'tutorial');
  const count = en ? `${readings.length} published readings` : `${readings.length} 篇已发布阅读文档`;
  writePage(page, {
    title: `${galleryHeading.text} · Paper Reading`,
    description: en ? `Browse ${count} by language, reading depth, and topic.` : `按语言、阅读深度和主题查找 ${count}。`,
    nav: `<a href="${homePath(page)}#start">${startLabel}</a><a href="#tutorial">${esc(tutorial.section[0].text)}</a>`,
    gallery: true,
    main: `<div class="content-wrap">
      <section class="content-section readings" id="readings" aria-labelledby="page-title">
        <h1 id="page-title">${esc(galleryHeading.text)}</h1>
        <p class="catalogue-count">${count}</p>
        ${galleryContents(page)}
        ${rewriteLinks(marked.parser(readingsSectionTokens(notes)))}
      </section>
      ${renderedSection(tutorial)}
    </div>`,
  });
}
// Static discovery metadata follows the actual generated gallery; no invented
// modification dates or traffic trackers are added.
const pageNames = [...pages.flatMap(page => [page.output, page.gallery]), ...fs.readdirSync(path.join(root, 'docs')).filter(file => file.endsWith('-deep-read.html')).sort()];
const discovery = {
  'sitemap.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + pageNames.map(file => `  <url><loc>${site}${file === 'index.html' ? '' : file}</loc></url>`).join('\n') + '\n</urlset>\n',
};
for (const [file, content] of Object.entries(discovery)) {
  const output = path.join(root, 'docs', file);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== content) throw new Error(`${file} is stale; run npm run build:docs`);
  } else fs.writeFileSync(output, content);
}

}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
