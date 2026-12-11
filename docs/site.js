// Progressive enhancements only: the readings and install commands work without JS.
(() => {
  const english = document.documentElement.lang === 'en';
  for (const button of document.querySelectorAll('.copy-code')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const block = button.closest('.copy-block');
      const code = block.querySelector('code');
      const status = block.querySelector('.copy-status');
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = english ? 'Copied to clipboard.' : '已复制到剪贴板。';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = english ? 'Text selected. Press Ctrl+C or ⌘C to copy.' : '已选中文字，请按 Ctrl+C 或 ⌘C 复制。';
      }
    });
  }
  const filter = document.querySelector('.gallery-filter');
  if (!filter) return;
  const entries = [...document.querySelectorAll('[data-reading-lang]')];
  if (!entries.length) return;
  const list = document.querySelector('#reading-list');
  const groups = [...list.querySelectorAll('.gallery-group')];
  const groupOrder = new Map(groups.map((group, index) => [group.dataset.group, index]));
  const controls = document.querySelector('.gallery-controls');
  const search = controls.querySelector('input');
  const pagination = document.querySelector('.gallery-pagination');
  const previous = pagination.querySelector('[data-page="previous"]');
  const next = pagination.querySelector('[data-page="next"]');
  const pagesBox = pagination.querySelector('.gallery-pages');
  const pageSize = 12;
  const searchable = entries.map(entry => entry.textContent.toLowerCase());
  let language = 'all';
  let sourceType = 'all';
  let tag = 'all';
  let mode = 'all';
  let page = 0;

  const validValues = scope => new Set([...filter.querySelectorAll(`[data-filter-scope="${scope}"] [data-filter]`)].map(b => b.dataset.filter));
  const syncButtons = () => {
    const active = { lang: language, source: sourceType, mode, tag };
    for (const button of filter.querySelectorAll('[data-filter]')) {
      const scope = button.closest('[data-filter-scope]')?.dataset.filterScope;
      if (scope && Object.hasOwn(active, scope)) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === active[scope]));
      }
    }
  };
  // Restore search, filters, and page from the URL so browser Back preserves state.
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has('lang') && validValues('lang').has(params.get('lang'))) language = params.get('lang');
    if (params.has('source') && validValues('source').has(params.get('source'))) sourceType = params.get('source');
    if (params.has('mode') && validValues('mode').has(params.get('mode'))) mode = params.get('mode');
    if (params.has('tag') && validValues('tag').has(params.get('tag'))) tag = params.get('tag');
    if (params.has('q')) search.value = params.get('q');
    const parsedPage = Number.parseInt(params.get('page') || '', 10);
    if (Number.isInteger(parsedPage) && parsedPage > 1) page = parsedPage - 1;
    syncButtons();
  } catch {}

  function syncUrl() {
    try {
      const params = new URLSearchParams();
      if (language !== 'all') params.set('lang', language);
      if (sourceType !== 'all') params.set('source', sourceType);
      if (mode !== 'all') params.set('mode', mode);
      if (tag !== 'all') params.set('tag', tag);
      if (search.value.trim()) params.set('q', search.value.trim());
      if (page > 0) params.set('page', String(page + 1));
      const query = params.toString();
      const target = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', target);
    } catch {}
  }

  function focusFirstReading() {
    const firstLink = list.querySelector('[data-reading-lang]:not([hidden]) strong a');
    if (!firstLink) return;
    firstLink.focus({ preventScroll: true });
    firstLink.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  function renderPageButtons(pages) {
    if (!pagesBox) return;
    pagesBox.textContent = '';
    if (pages <= 1) return;
    const nums = [];
    for (let i = 0; i < pages; i++) {
      if (pages <= 7 || i === 0 || i === pages - 1 || Math.abs(i - page) <= 1) nums.push(i);
      else if (nums[nums.length - 1] !== -1) nums.push(-1);
    }
    for (const num of nums) {
      if (num === -1) {
        const span = document.createElement('span');
        span.className = 'gallery-page-gap';
        span.textContent = '…';
        span.setAttribute('aria-hidden', 'true');
        pagesBox.append(span);
        continue;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-page-num';
      btn.textContent = String(num + 1);
      btn.setAttribute('aria-controls', 'reading-list');
      btn.setAttribute('aria-label', english ? `Page ${num + 1}` : `第 ${num + 1} 页`);
      if (num === page) btn.setAttribute('aria-current', 'page');
      btn.addEventListener('click', () => {
        if (num === page) return;
        page = num;
        render();
        focusFirstReading();
      });
      pagesBox.append(btn);
    }
  }

  function render() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matching = entries.filter((entry, index) =>
      (language === 'all' || entry.dataset.readingLang === language) &&
      (sourceType === 'all' || entry.dataset.sourceType === sourceType) &&
      (tag === 'all' || entry.dataset.tags.split(' ').includes(tag)) &&
      (mode === 'all' || entry.dataset.readingMode === mode) &&
      words.every(word => searchable[index].includes(word)));
    const grouped = language !== 'all' || sourceType !== 'all' || tag !== 'all' || mode !== 'all' || words.length > 0;
    if (grouped) {
      // Stable sorting preserves newest-first order within each topic.
      matching.sort((a, b) => groupOrder.get(a.dataset.primaryTag) - groupOrder.get(b.dataset.primaryTag));
    }
    const pages = Math.max(1, Math.ceil(matching.length / pageSize));
    page = Math.min(page, pages - 1);
    const visible = new Set(matching.slice(page * pageSize, (page + 1) * pageSize));
    for (const entry of entries) {
      entry.hidden = !visible.has(entry);
      if (entry.hidden) entry.querySelector('details').open = false;
    }
    if (!grouped) list.append(...entries, ...groups);
    for (const group of groups) {
      const members = entries.filter(entry => entry.dataset.primaryTag === group.dataset.group);
      if (grouped) list.append(group, ...members);
      group.hidden = !grouped || !members.some(entry => visible.has(entry));
      group.querySelector('span').textContent = String(matching.filter(entry => entry.dataset.primaryTag === group.dataset.group).length);
    }
    const start = matching.length ? page * pageSize + 1 : 0;
    const end = Math.min((page + 1) * pageSize, matching.length);
    controls.querySelector('.gallery-status').textContent = english
      ? `${start}–${end} of ${matching.length} readings`
      : `显示 ${start}–${end} 篇，共 ${matching.length} 篇`;
    document.querySelector('.gallery-empty').hidden = matching.length !== 0;
    pagination.hidden = pages <= 1;
    previous.disabled = page === 0;
    next.disabled = page === pages - 1;
    pagination.querySelector('.gallery-page').textContent = english
      ? `Page ${page + 1} of ${pages}` : `第 ${page + 1} / ${pages} 页`;
    renderPageButtons(pages);
    syncUrl();
  }
  controls.hidden = false;
  const reset = controls.querySelector('.gallery-reset');
  reset.addEventListener('click', () => {
    language = sourceType = tag = mode = 'all';
    page = 0;
    search.value = '';
    syncButtons();
    render();
    search.focus({ preventScroll: true });
  });
  search.addEventListener('input', () => { page = 0; render(); });
  for (const button of filter.querySelectorAll('[data-filter]')) {
    button.addEventListener('click', () => {
      if (button.dataset.filterKind === 'tag') tag = button.dataset.filter;
      else if (button.dataset.filterKind === 'mode') mode = button.dataset.filter;
      else if (button.dataset.filterKind === 'source') sourceType = button.dataset.filter;
      else language = button.dataset.filter;
      page = 0;
      syncButtons();
      render();
    });
  }
  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      page += button === next ? 1 : -1;
      render();
      focusFirstReading();
    });
  }
  render();
})();
