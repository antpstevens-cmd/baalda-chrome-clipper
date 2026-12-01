// Injected into the page after Readability, Turndown and the GFM plugin.
// The value of the final expression is returned to the extension.
(() => {
  const meta = (...names) => {
    for (const n of names) {
      const el = document.querySelector(`meta[property="${n}"], meta[name="${n}"], meta[itemprop="${n}"]`);
      const v = el && (el.getAttribute('content') || '').trim();
      if (v) return v;
    }
    return '';
  };

  // JSON-LD often carries the author and publish date.
  const ld = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach(s => {
    try {
      const j = JSON.parse(s.textContent);
      const walk = o => {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) return o.forEach(walk);
        ld.push(o);
        if (o['@graph']) walk(o['@graph']);
      };
      walk(j);
    } catch (e) {}
  });
  const ldVal = key => { for (const o of ld) if (o[key]) return o[key]; return null; };
  const names = v => {
    if (!v) return [];
    if (typeof v === 'string') return [v];
    if (Array.isArray(v)) return v.flatMap(names);
    if (v.name) return [String(v.name)];
    return [];
  };

  const toDate = v => {
    if (!v) return '';
    const d = new Date(v);
    return isNaN(d) ? '' : d.toISOString().slice(0, 10);
  };

  const absolutize = root => {
    root.querySelectorAll('[href]').forEach(el => { try { el.setAttribute('href', new URL(el.getAttribute('href'), location.href).href); } catch (e) {} });
    root.querySelectorAll('[src]').forEach(el => { try { el.setAttribute('src', new URL(el.getAttribute('src'), location.href).href); } catch (e) {} });
  };

  // Use the selection if there is one, otherwise the readable article.
  let html = '', isSelection = false, article = null;
  const sel = window.getSelection();
  if (sel && sel.rangeCount && !sel.isCollapsed && sel.toString().trim()) {
    const box = document.createElement('div');
    for (let i = 0; i < sel.rangeCount; i++) box.appendChild(sel.getRangeAt(i).cloneContents());
    absolutize(box);
    html = box.innerHTML;
    isSelection = true;
  }
  try {
    article = new Readability(document.cloneNode(true), { keepClasses: false }).parse();
  } catch (e) {}
  if (!isSelection) {
    if (article && article.content) {
      html = article.content;
    } else {
      const box = document.createElement('div');
      box.innerHTML = (document.querySelector('main, article') || document.body).innerHTML;
      box.querySelectorAll('script, style, noscript, nav, footer, iframe').forEach(n => n.remove());
      absolutize(box);
      html = box.innerHTML;
    }
  }

  const td = new TurndownService({
    headingStyle: 'atx', hr: '---', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*'
  });
  td.use(turndownPluginGfm.gfm);
  td.remove(['script', 'style', 'noscript', 'button', 'form']);
  let markdown = td.turndown(html || '')
    .replace(/^(\s*)([-*]|\d+\.) +/gm, '$1$2 ')
    .replace(/\n{3,}/g, '\n\n').trim();

  let authors = names(ldVal('author'));
  if (!authors.length) {
    const a = meta('author', 'article:author', 'twitter:creator', 'parsely-author', 'sailthru.author') || (article && article.byline) || '';
    if (a && !/^https?:/i.test(a)) authors = a.split(/\s*(?:,|\band\b|&)\s*/).filter(Boolean);
  }
  authors = [...new Set(authors.map(s => s.replace(/^by\s+/i, '').trim()).filter(Boolean))].slice(0, 5);

  const title = (meta('og:title', 'twitter:title') || (article && article.title) || document.title || location.hostname).trim();
  const canonical = document.querySelector('link[rel="canonical"]');
  let source = location.href;
  if (canonical && canonical.href && !isSelection && /^https?:/.test(canonical.href)) source = canonical.href;

  return {
    title,
    source,
    authors,
    published: toDate(meta('article:published_time', 'datePublished', 'pubdate', 'date', 'DC.date.issued') || ldVal('datePublished') || (article && article.publishedTime)),
    description: (meta('description', 'og:description', 'twitter:description') || (article && article.excerpt) || '').replace(/\s+/g, ' ').trim(),
    markdown,
    isSelection
  };
})();
