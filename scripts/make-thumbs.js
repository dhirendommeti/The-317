/* Builds article thumbnails from thumbs/thumbs.json.
   Usage: node scripts/make-thumbs.js          (all)
          node scripts/make-thumbs.js <slug>   (one)
   Each entry: slug -> { sector, top, verb, bottom, price }
   The bottom half takes the color of the sector. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), fonts = path.join(__dirname, 'fonts');
const SECTORS = {
  'Banking': '#2457b8', 'Industrials': '#a8401f', 'Energy': '#855600',
  'Healthcare': '#0f6e70', 'Life Sciences': '#0f6e70', 'Technology': '#5b3db0',
  'Consumer': '#a82a5a', 'Professional Services': '#2f6b3c', 'Logistics': '#7a4b2a',
  'Real Estate': '#66591c', 'Defense': '#46536a', 'Environmental': '#3b7320',
  'Sports': '#842c8a', 'Markets': '#1a2640', 'Insurance': '#1d6a94', 'Agriculture': '#6a7310',
  /* Same industry under another name in deals.js or ticker.js */
  'Environmental Tech': '#3b7320', 'Defense Tech': '#46536a', 'Sports & Media': '#842c8a', 'Retail': '#a82a5a',
};
const W = JSON.parse(fs.readFileSync(path.join(fonts, 'widths.json')));
const b64 = f => fs.readFileSync(path.join(fonts, f)).toString('base64');
const css = `@font-face{font-family:S;src:url(data:font/woff2;base64,${b64('display-900.woff2')})}@font-face{font-family:I;src:url(data:font/woff2;base64,${b64('text-600.woff2')})}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wide = (s, f) => [...s].reduce((n, c) => n + (W[f][c] || 0.6), 0);
const fit = (s, max, width) => Math.min(max, Math.floor(width / wide(s, 'display-900')));
function svg(slug, t) {
  const c = SECTORS[t.sector];
  if (!c) throw new Error(`${slug}: unknown sector "${t.sector}". Use one of: ${Object.keys(SECTORS).join(', ')}`);
  for (const k of ['top', 'bottom']) if (!t[k] || fit(t[k], 64, 636) < 34) throw new Error(`${slug}: "${k}" is missing or too long`);
  const size = Math.min(fit(t.top, 64, 636), fit(t.bottom, 64, 636));
  const vw = t.verb ? Math.ceil(wide(t.verb, 'text-600') * 20) + 32 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405" width="720" height="405"><style>${css}</style>
<rect width="720" height="405" fill="#edf1fa"/><rect y="214" width="720" height="191" fill="${c}"/>
<text x="42" y="58" font-family="I,sans-serif" font-size="20" fill="${c}">${esc(t.sector)}</text>
${t.price ? `<text x="678" y="60" text-anchor="end" font-family="I,sans-serif" font-size="26" fill="#0f1623">${esc(t.price)}</text>` : ''}
<text x="42" y="160" font-family="S,Arial,sans-serif" font-size="${size}" letter-spacing="-.03em" fill="#0f1623">${esc(t.top)}</text>
${t.verb ? `<rect x="42" y="196" width="${vw}" height="36" fill="#0f1623"/><text x="58" y="221" font-family="I,sans-serif" font-size="20" fill="#edf1fa">${esc(t.verb)}</text>` : ''}
<text x="42" y="336" font-family="S,Arial,sans-serif" font-size="${size}" letter-spacing="-.03em" fill="#edf1fa">${esc(t.bottom)}</text></svg>
`;
}
const data = JSON.parse(fs.readFileSync(path.join(root, 'thumbs/thumbs.json')));
const only = process.argv[2];
if (only && !data[only]) throw new Error(`No entry for ${only} in thumbs/thumbs.json`);
for (const [slug, t] of Object.entries(data)) if (!only || slug === only) fs.writeFileSync(path.join(root, 'thumbs', slug + '.svg'), svg(slug, t));
/* Used by the homepage (deal names) and page-wipe.js (story colors) */
const colors = Object.fromEntries(Object.entries(data).map(([slug, t]) => [slug, SECTORS[t.sector]]));
fs.writeFileSync(path.join(root, 'thumbs/colors.js'), 'const STORY_COLORS = ' + JSON.stringify(colors, null, 2) + ';\n'
  + 'const INDUSTRY_COLORS = ' + JSON.stringify(SECTORS, null, 2) + ';\n'
  + 'const STORY_DEALS = ' + JSON.stringify(data, null, 2) + ';\n');
console.log('done');
