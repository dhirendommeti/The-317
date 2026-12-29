/* Opening a story fills the screen with its industry color, then reveals the article.
   Colors come from thumbs/colors.js, which scripts/make-thumbs.js writes. */
(function () {
  const KEY = 'storyWipe', EASE = 'cubic-bezier(.76,0,.24,1)';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = typeof STORY_COLORS === 'undefined' ? {} : STORY_COLORS;
  let busy = false;

  function panel(color, clip) {
    const el = document.createElement('div');
    el.className = 'story-wipe';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none;background:' + color + ';clip-path:' + clip;
    document.documentElement.appendChild(el);
    return el;
  }
  const slugOf = url => (url || '').split(/[?#]/)[0].split('/').pop().replace(/\.(html|svg)$/, '');

  /* Story pages take on their industry color: solid behind the headline, a dark tint below */
  const pageColor = colors[slugOf(location.pathname)];
  if (pageColor) {
    const root = document.documentElement, mix = (pct, base) => 'color-mix(in srgb, ' + pageColor + ' ' + pct + '%, ' + base + ')';
    const vars = { '--story': pageColor, '--paper': mix(24, '#0a0f18'), '--paper-2': mix(36, '#0f1623'), '--rule': mix(46, '#1a2333'), '--rule-dark': mix(55, '#26334a'), '--ember': mix(45, '#ffffff'), '--ember-bright': mix(30, '#ffffff'), '--ink-mute': mix(18, '#c3cbdb') };
    for (const k in vars) root.style.setProperty(k, vars[k]);
    const css = document.createElement('style');
    css.textContent = `
      .article-header{position:relative;background:var(--story);box-shadow:0 0 0 100vmax var(--story);clip-path:inset(calc(-1 * var(--story-up,0px)) -100vmax 0);padding-bottom:40px!important;margin-bottom:44px!important;animation:none!important;opacity:1!important;transform:none!important}
      .article-header :is(h1,.byline,.kicker,.article-kicker,.kicker span,a){color:#fff!important}
      .article-header :is(.article-dek,.article-meta,.article-meta *:not(.byline)){color:rgba(255,255,255,.88)!important}
      .article-header .article-meta{border-color:rgba(255,255,255,.35)!important;padding-bottom:14px}
      .hero-overlay{background:linear-gradient(to top,var(--story) 12%,color-mix(in srgb,var(--story) 72%,transparent) 62%,transparent)!important}
      .hero-overlay :is(.hero-kicker,.hero-kicker *,.hero-dek,.hero-meta){color:#fff!important}`;
    document.head.appendChild(css);
    const place = () => {
      const h = document.querySelector('.article-header'), nav = document.querySelector('nav');
      if (h && nav) root.style.setProperty('--story-up', Math.max(0, h.getBoundingClientRect().top - nav.getBoundingClientRect().bottom) + 'px');
    };
    document.addEventListener('DOMContentLoaded', place);
    window.addEventListener('load', () => { if (scrollY === 0) place(); });
    window.addEventListener('resize', () => { if (scrollY === 0) place(); });
  }

  /* Arriving: start covered, then settle into the headline block */
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    sessionStorage.removeItem(KEY);
    if (saved && Date.now() - saved.at < 8000 && saved.slug === slugOf(location.pathname) && !still.matches) {
      const cover = panel(saved.color, 'inset(0 0 0 0)');
      const lift = () => {
        const h = document.querySelector('.article-header');
        const end = h && scrollY === 0 ? Math.max(0, innerHeight - h.getBoundingClientRect().bottom) + 'px' : '100%';
        cover.animate([{ clipPath: 'inset(0 0 0px 0)' }, { clipPath: 'inset(0 0 ' + end + ' 0)' }], { duration: 600, delay: 80, easing: EASE, fill: 'forwards' }).onfinish = () => {
          cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = () => cover.remove();
        };
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lift); else lift();
      setTimeout(() => cover.remove(), 4000);
    }
  } catch (e) { /* storage blocked: the page just opens normally */ }

  /* Leaving: grow the color from the thumbnail that was clicked */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || still.matches) return;
    const link = e.target.closest('a[href]');
    if (link && (link.target === '_blank' || !colors[slugOf(link.getAttribute('href'))])) return;
    const card = e.target.closest('.article-card, .secondary-item, [data-slug]');
    const img = (link && link.querySelector('img')) || (card && card.querySelector('img[src*="thumbs/"]'));
    const slug = link ? slugOf(link.getAttribute('href')) : card ? card.dataset.slug || slugOf(img && img.getAttribute('src')) : '';
    const color = colors[slug];
    if (!color) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    const r = (img || card || link).getBoundingClientRect();
    const from = 'inset(' + [Math.max(r.top, 0), Math.max(innerWidth - r.right, 0), Math.max(innerHeight - r.bottom, 0), Math.max(r.left, 0)].map(n => n + 'px').join(' ') + ')';
    const go = () => { location.href = link ? link.href : slug + '.html'; };
    try { sessionStorage.setItem(KEY, JSON.stringify({ slug: slug, color: color, at: Date.now() })); } catch (err) { go(); return; }
    panel(color, from).animate([{ clipPath: from, opacity: 0 }, { opacity: 1, offset: 0.25 }, { clipPath: 'inset(0px 0px 0px 0px)', opacity: 1 }], { duration: 520, easing: EASE, fill: 'forwards' }).onfinish = go;
  }, true);

  /* Coming back with the browser's back button */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    busy = false;
    document.querySelectorAll('.story-wipe').forEach(el => el.remove());
  });
})();
