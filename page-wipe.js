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

  /* Arriving: start covered, then lift the color away */
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    sessionStorage.removeItem(KEY);
    if (saved && Date.now() - saved.at < 8000 && saved.slug === slugOf(location.pathname) && !still.matches) {
      const cover = panel(saved.color, 'inset(0 0 0 0)');
      const lift = () => {
        const a = cover.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 600, delay: 80, easing: EASE, fill: 'forwards' });
        a.onfinish = () => cover.remove();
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
