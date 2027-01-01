/* Shared market ticker — used by every page on The 317.
   Renders static fallback prices immediately, then fetches live quotes
   from Finnhub and re-renders as each one arrives. If a fetch fails,
   the static fallback for that symbol just stays in place. */

/* Trimmed from an earlier 111-company list (see git history) to roughly the
   most recognizable name per state/sector, after the larger list made full
   live-quote rotation through every symbol take ~8 minutes against Finnhub's
   free-tier rate limit. Fewer companies = faster real coverage. */
const STOCK_TICKERS = [
  { sym: 'LLY',  name: 'Eli Lilly',             price: '1,326.77', pct: '-0.93%', up: false,  sector: 'Healthcare',  state: 'Indiana'   },
  { sym: 'CMI',  name: 'Cummins',               price: '443.23',   pct: '-0.68%', up: false,  sector: 'Industrials', state: 'Indiana'   },
  { sym: 'ELV',  name: 'Elevance Health',       price: '391.11',   pct: '-0.24%', up: false,  sector: 'Healthcare',  state: 'Indiana'   },
  { sym: 'STLD', name: 'Steel Dynamics',        price: '222.30',   pct: '-0.53%', up: false,  sector: 'Industrials', state: 'Indiana'   },
  { sym: 'SPG',  name: 'Simon Property Group',  price: '218.44',   pct: '-1.60%', up: false,  sector: 'Real Estate', state: 'Indiana'   },
  { sym: 'CTVA', name: 'Corteva',               price: '7.51',    pct: '+1.21%', up: true,  sector: 'Agriculture', state: 'Indiana'   },
  { sym: 'ALSN', name: 'Allison Transmission',  price: '122.67',   pct: '-0.94%', up: false,  sector: 'Industrials', state: 'Indiana'   },
  { sym: 'CAT',  name: 'Caterpillar',           price: '567.78', pct: '-1.10%', up: false,  sector: 'Industrials', state: 'Illinois'  },
  { sym: 'DE',   name: 'Deere & Company',       price: '615.55',   pct: '-1.93%', up: false,  sector: 'Industrials', state: 'Illinois'  },
  { sym: 'ADM',  name: 'Archer-Daniels-Midland',price: '62.87',    pct: '+1.37%', up: true,  sector: 'Agriculture', state: 'Illinois'  },
  { sym: 'FITB', name: 'Fifth Third Bancorp',   price: '45.77',    pct: '-1.36%', up: false,  sector: 'Banking',     state: 'Ohio'      },
  { sym: 'PG',   name: 'Procter & Gamble',      price: '172.66',   pct: '-0.68%', up: false, sector: 'Consumer',    state: 'Ohio'      },
  { sym: 'WHR',  name: 'Whirlpool',             price: '19.67',    pct: '-0.05%', up: false, sector: 'Consumer',    state: 'Michigan'  },
  { sym: 'SYK',  name: 'Stryker',               price: '289.65',   pct: '-0.95%', up: false, sector: 'Healthcare',  state: 'Michigan'  },
  { sym: 'MMM',  name: '3M',                    price: '185.72',   pct: '-1.44%', up: false,  sector: 'Industrials', state: 'Minnesota' },
  { sym: 'TGT',  name: 'Target',                price: '156.98',   pct: '-0.90%', up: false, sector: 'Retail',      state: 'Minnesota' },
  { sym: 'USB',  name: 'U.S. Bancorp',          price: '51.67',    pct: '-1.79%', up: false,  sector: 'Banking',     state: 'Minnesota' },
  { sym: 'NTRS', name: 'Northern Trust',        price: '153.17',   pct: '-0.97%', up: false,  sector: 'Banking',     state: 'Illinois'  },
  { sym: 'CAH',  name: 'Cardinal Health',       price: '281.00',   pct: '-0.69%', up: false,  sector: 'Healthcare',  state: 'Ohio'      },
  { sym: 'BAX',  name: 'Baxter International',  price: '25.49',    pct: '-1.20%', up: false,  sector: 'Healthcare',  state: 'Illinois'  },
  { sym: 'MDT',  name: 'Medtronic',             price: '92.62',    pct: '-0.40%', up: false,  sector: 'Healthcare',  state: 'Minnesota' },
  { sym: 'UNH',  name: 'UnitedHealth Group',    price: '350.14',   pct: '+0.18%', up: true,  sector: 'Healthcare',  state: 'Minnesota' },
  { sym: 'PH',   name: 'Parker Hannifin',       price: '930.88',   pct: '-2.11%', up: false, sector: 'Industrials', state: 'Ohio'      },
  { sym: 'ITW',  name: 'Illinois Tool Works',   price: '272.81',   pct: '-1.44%', up: false, sector: 'Industrials', state: 'Illinois'  },
  { sym: 'EMR',  name: 'Emerson Electric',      price: '159.48',   pct: '-2.05%', up: false, sector: 'Industrials', state: 'Missouri'  },
  { sym: 'ROK',  name: 'Rockwell Automation',   price: '390.76',   pct: '-1.82%', up: false, sector: 'Industrials', state: 'Wisconsin' },
  { sym: 'ABT', name: 'Abbott Laboratories', price: '110.04', pct: '-1.26%', up: false, sector: 'Healthcare', state: 'Illinois' },
  { sym: 'ABBV', name: 'AbbVie', price: '290.82', pct: '-0.40%', up: false, sector: 'Healthcare', state: 'Illinois' },
  { sym: 'MCD', name: 'McDonald\'s', price: '288.59', pct: '-0.05%', up: false, sector: 'Consumer', state: 'Illinois' },
  { sym: 'EXC', name: 'Exelon', price: '43.19', pct: '-0.96%', up: false, sector: 'Energy', state: 'Illinois' },
  { sym: 'CAG', name: 'Conagra Brands', price: '13.46', pct: '+1.13%', up: true, sector: 'Agriculture', state: 'Illinois' },
  { sym: 'ALL', name: 'Allstate', price: '262.13', pct: '-0.47%', up: false, sector: 'Insurance', state: 'Illinois' },
  { sym: 'CME', name: 'CME Group', price: '323.84', pct: '-0.12%', up: false, sector: 'Banking', state: 'Illinois' },
  { sym: 'GWW', name: 'W.W. Grainger', price: '1,394.51', pct: '-1.76%', up: false, sector: 'Industrials', state: 'Illinois' },
  { sym: 'MPC', name: 'Marathon Petroleum', price: '379.16', pct: '+0.81%', up: true, sector: 'Energy', state: 'Ohio' },
  { sym: 'SHW', name: 'Sherwin-Williams', price: '333.07', pct: '-1.23%', up: false, sector: 'Industrials', state: 'Ohio' },
  { sym: 'GT', name: 'Goodyear Tire & Rubber', price: '2.82', pct: '-1.40%', up: false, sector: 'Industrials', state: 'Ohio' },
  { sym: 'PGR', name: 'Progressive Corporation', price: '230.22', pct: '-0.66%', up: false, sector: 'Insurance', state: 'Ohio' },
  { sym: 'AEP', name: 'American Electric Power', price: '123.80', pct: '-0.85%', up: false, sector: 'Energy', state: 'Ohio' },
  { sym: 'OC', name: 'Owens Corning', price: '126.04', pct: '-1.59%', up: false, sector: 'Industrials', state: 'Ohio' },
  { sym: 'KR', name: 'Kroger', price: '68.12', pct: '+0.04%', up: true, sector: 'Retail', state: 'Ohio' },
  { sym: 'CLF', name: 'Cleveland-Cliffs', price: '13.22', pct: '-3.22%', up: false, sector: 'Industrials', state: 'Ohio' },
  { sym: 'F', name: 'Ford Motor Company', price: '12.40', pct: '-0.24%', up: false, sector: 'Consumer', state: 'Michigan' },
  { sym: 'GM', name: 'General Motors', price: '90.33', pct: '-0.33%', up: false, sector: 'Consumer', state: 'Michigan' },
  { sym: 'DOW', name: 'Dow Inc', price: '26.40', pct: '+0.72%', up: true, sector: 'Industrials', state: 'Michigan' },
  { sym: 'GIS', name: 'General Mills', price: '30.15', pct: '-0.10%', up: false, sector: 'Agriculture', state: 'Minnesota' },
  { sym: 'BBY', name: 'Best Buy', price: '93.46', pct: '-0.69%', up: false, sector: 'Retail', state: 'Minnesota' },
  { sym: 'ECL', name: 'Ecolab', price: '299.60', pct: '-1.51%', up: false, sector: 'Industrials', state: 'Minnesota' },
  { sym: 'HRL', name: 'Hormel Foods', price: '18.65', pct: '+0.54%', up: true, sector: 'Agriculture', state: 'Minnesota' },
  { sym: 'HOG', name: 'Harley-Davidson', price: '29.15', pct: '-1.59%', up: false, sector: 'Consumer', state: 'Wisconsin' },
  { sym: 'JCI', name: 'Johnson Controls', price: '139.05', pct: '-1.75%', up: false, sector: 'Industrials', state: 'Wisconsin' },
  { sym: 'GNRC', name: 'Generac Holdings', price: '235.63', pct: '-1.32%', up: false, sector: 'Industrials', state: 'Wisconsin' },
  { sym: 'CNC', name: 'Centene Corporation', price: '64.36', pct: '+0.22%', up: true, sector: 'Healthcare', state: 'Missouri' },
  { sym: 'HRB', name: 'H&R Block', price: '46.78', pct: '-0.47%', up: false, sector: 'Professional Services', state: 'Missouri' },
  { sym: 'BG', name: 'Bunge Global', price: '91.18', pct: '+3.76%', up: true, sector: 'Agriculture', state: 'Missouri' },
  { sym: 'PFG', name: 'Principal Financial Group', price: '97.38', pct: '-0.49%', up: false, sector: 'Insurance', state: 'Iowa' },
  { sym: 'VYLR', name: 'Vylor', price: '65.22', pct: '+0.32%', up: true, sector: 'Agriculture', state: 'Iowa' },
  { sym: 'CASY', name: 'Casey\'s General Stores', price: '766.64', pct: '-0.54%', up: false, sector: 'Retail', state: 'Iowa' },
  { sym: 'GRMN', name: 'Garmin', price: '285.55', pct: '-0.79%', up: false, sector: 'Technology', state: 'Kansas' },
  { sym: 'BRK-B', name: 'Berkshire Hathaway', price: '587.05', pct: '-0.73%', up: false, sector: 'Insurance', state: 'Nebraska' },
  { sym: 'UNP', name: 'Union Pacific', price: '288.81', pct: '-0.81%', up: false, sector: 'Industrials', state: 'Nebraska' },
  { sym: 'HUM', name: 'Humana', price: '439.64', pct: '-0.59%', up: false, sector: 'Healthcare', state: 'Kentucky' },
  { sym: 'YUM', name: 'Yum! Brands', price: '163.81', pct: '-0.82%', up: false, sector: 'Consumer', state: 'Kentucky' },
  { sym: 'BF-B', name: 'Brown-Forman', price: '26.99', pct: '+0.04%', up: true, sector: 'Consumer', state: 'Kentucky' },
];

/* Live prices come from /api/quotes (netlify/functions), which fetches once for
   every visitor. The prices above only show until that answers. */
let quotesAsOf = 0;

function buildTickerItem(t) {
  return '<span class="ticker-item">'
    + '<span class="ticker-sym">' + t.sym + '</span>'
    + '<span class="ticker-price">' + t.price + '</span>'
    + '<span class="' + (t.up ? 'ticker-up' : 'ticker-down') + '">' + (t.up ? '▲' : '▼') + ' ' + t.pct + '</span>'
    + '</span>';
}

/* Subscriber list — anything that needs to re-render when live quotes update
   (the ticker bar, the market digest, any per-sector snapshot on a category
   page) registers here via onTickerUpdate() instead of being hardcoded into
   fetchLiveQuotes(). */
const TICKER_SUBSCRIBERS = [];
function onTickerUpdate(fn) { TICKER_SUBSCRIBERS.push(fn); }

function applyQuotes(quotes) {
  let oldest = Infinity, live = 0;
  STOCK_TICKERS.forEach(function(t) {
    const q = quotes[t.sym];
    if (!q || !(q.price > 0)) return;
    t.price = q.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    t.pct = (q.pct >= 0 ? '+' : '') + q.pct.toFixed(2) + '%';
    t.up = q.pct >= 0;
    if (typeof q.high === 'number') t.dayHigh = q.high;
    if (typeof q.low === 'number') t.dayLow = q.low;
    oldest = Math.min(oldest, q.at, q.traded || q.at); /* last trade, so weekends and holidays show the real close */
    live++;
  });
  /* Only claim a time once every price in the bar is covered by it */
  quotesAsOf = live === STOCK_TICKERS.length ? oldest : 0;
}

/* "2:41 PM ET" on a trading day; "Close, Dec 29" once the market has shut */
function quoteTimeLabel() {
  if (!quotesAsOf) return 'Delayed';
  const opts = { timeZone: 'America/New_York' };
  const when = new Date(quotesAsOf);
  const et = new Date(when.toLocaleString('en-US', opts));
  const date = when.toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' });
  const minutes = et.getHours() * 60 + et.getMinutes();
  if (minutes >= 16 * 60 || (minutes >= 15 * 60 + 55 && getMarketStatus().state !== 'open')) return 'Close, ' + date;
  const time = when.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
  return when.toDateString() === new Date().toDateString() ? time + ' ET' : date + ', ' + time + ' ET';
}

/* extraStaticItems: page-specific entries that never update (e.g. the index and
   yield figures on the Fed article). */
function initTicker(extraStaticItems) {
  const allItems = STOCK_TICKERS.concat(extraStaticItems || []);
  const track = document.getElementById('ticker-track');
  const bar = document.getElementById('ticker-bar');
  let stamp = null;

  function render() {
    if (!track) return;
    const cells = track.children, n = allItems.length;
    if (cells.length !== n * 2) {
      const html = allItems.map(buildTickerItem).join('');
      track.innerHTML = html + html; /* duplicated for the seamless scroll loop */
      track.style.animationDuration = (n * 2) + 's';
    } else {
      /* Change only what moved, so the bar never jumps */
      for (let i = 0; i < cells.length; i++) {
        const t = allItems[i % n], price = cells[i].children[1], pct = cells[i].children[2];
        const text = (t.up ? '▲' : '▼') + ' ' + t.pct;
        if (price.textContent !== t.price) price.textContent = t.price;
        if (pct.textContent !== text) { pct.textContent = text; pct.className = t.up ? 'ticker-up' : 'ticker-down'; }
      }
    }
    if (bar) {
      if (!stamp) { stamp = document.createElement('span'); stamp.className = 'ticker-asof'; bar.appendChild(stamp); }
      stamp.textContent = quoteTimeLabel();
    }
  }
  render();
  onTickerUpdate(render);
  onTickerUpdate(renderMarketDigest);
  renderMarketDigest();

  function load() {
    if (document.hidden) return;
    fetch('/api/quotes')
      .then(function(r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(data) {
        applyQuotes(data.quotes);
        TICKER_SUBSCRIBERS.forEach(function(fn) { fn(); });
      })
      .catch(function() { /* keep the prices already on screen */ });
  }
  load();
  loadRecap();
  setInterval(loadRecap, 5 * 60 * 1000);
  setInterval(load, 60000);
  document.addEventListener('visibilitychange', load);
  setInterval(renderMarketDigest, 30000);
}

/* ── SECTOR SNAPSHOT ──
   A live mini-ticker for a single sector, used on category pages (Banking,
   Pharma, Industrials). Renders immediately from the static fallback, then
   updates automatically whenever initTicker's live quotes arrive. */
function renderSectorSnapshot(sector, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  function render() {
    const items = STOCK_TICKERS.filter(function(t) { return t.sector === sector; });
    if (!items.length) {
      container.innerHTML = '<p class="deal-news-empty">No companies tracked in this sector yet.</p>';
      return;
    }
    container.innerHTML = items.map(function(t) {
      return '<div class="snapshot-row" style="--c:' + industryColor(t.sector) + '">'
        + '<span class="snapshot-sym">' + t.sym + '</span>'
        + '<span class="snapshot-name">' + t.name + '</span>'
        + '<span class="snapshot-state">' + t.state + '</span>'
        + '<span class="snapshot-price">' + t.price + '</span>'
        + '<span class="' + (t.up ? 'snapshot-up' : 'snapshot-down') + '">' + (t.up ? '▲' : '▼') + ' ' + t.pct + '</span>'
        + '</div>';
    }).join('');
  }

  render();
  onTickerUpdate(render);
}

/* ── MARKET DIGEST ──
   Shows the written recap at midday and after the close. At other times, or when
   there is no recap, turns the live ticker data into a plain
   summary that re-runs every time a quote updates. */

/* NYSE full-day closures. Add the next year's dates each December. */
const MARKET_HOLIDAYS = ['2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24'];

function getMarketStatus() {
  const now = new Date();
  const et = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const day = et.getDay(); /* 0 = Sunday, 6 = Saturday */
  const minutes = et.getHours() * 60 + et.getMinutes();
  const open = 9 * 60 + 30;
  const close = 16 * 60;

  if (day === 0 || day === 6) return { state: 'closed', label: 'Markets closed for the weekend', et: et };
  const today = et.getFullYear() + '-' + String(et.getMonth() + 1).padStart(2, '0') + '-' + String(et.getDate()).padStart(2, '0');
  if (MARKET_HOLIDAYS.indexOf(today) !== -1) return { state: 'closed', label: 'Markets closed for the holiday', et: et };
  if (minutes < open) return { state: 'pre', label: 'Markets open at 9:30 AM ET', et: et };
  if (minutes >= close) return { state: 'closed', label: 'Markets closed for the day', et: et };
  return { state: 'open', label: 'Markets open', et: et };
}

/* Groups parsed tickers by a key (sector or state) and averages their % change.
   Returns entries sorted best-to-worst, each with { key, avg, count }. */
function groupAndAverage(parsed, keyFn) {
  const groups = {};
  parsed.forEach(function(p) {
    const key = keyFn(p);
    if (!groups[key]) groups[key] = { key: key, total: 0, count: 0 };
    groups[key].total += p.pct;
    groups[key].count += 1;
  });
  return Object.keys(groups)
    .map(function(key) { return { key: key, avg: groups[key].total / groups[key].count, count: groups[key].count }; })
    .sort(function(a, b) { return b.avg - a.avg; });
}

/* The written recaps come from GitHub, not Netlify, so a new one never needs a
   deploy (see scripts/recap.mjs). The midday one shows until the close, the
   closing one until the next open. Otherwise the plain digest below runs. */
const RECAP_URL = 'https://raw.githubusercontent.com/dhirendommeti/The-317/recaps/recap.json';
let dailyRecap = null;
function loadRecap() {
  if (document.hidden || !document.getElementById('market-digest')) return;
  fetch(RECAP_URL)
    .then(function(r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(data) { dailyRecap = data; renderMarketDigest(); })
    .catch(function() { /* the plain digest stays */ });
}

function recapHtml(recap) {
  const pct = function(n) { return '<span class="' + (n >= 0 ? 'mover-up' : 'mover-down') + '">' + (n >= 0 ? '+' : '') + n.toFixed(2) + '%</span>'; };
  const s = recap.stats, stats = [['Companies we track', pct(s.average)]];
  if (s.without) stats.push(['Without ' + escapeHtml(s.without.name), pct(s.without.average)]);
  if (s.sp500 !== null) stats.push(['S&amp;P 500 (SPY)', pct(s.sp500)]);
  stats.push(['Up / down', s.up + ' / ' + s.down]);
  return '<h3 class="recap-headline">' + escapeHtml(recap.headline) + '</h3>'
    + '<dl class="recap-stats">' + stats.map(function(x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'
    + '<div class="recap-text">' + recap.paragraphs.map(function(p) {
      const link = p.source && /^https:\/\//.test(p.source.url) ? ' <a href="' + escapeHtml(p.source.url) + '" target="_blank" rel="noopener">' + escapeHtml(p.source.name) + '</a>' : '';
      return '<p>' + escapeHtml(p.text) + link + '</p>';
    }).join('') + '</div>'
    + '<p class="recap-note">Written by AI from closing prices and web research. Numbers are checked against our data. Averages count every company equally.</p>';
}

function renderMarketDigest() {
  const card = document.getElementById('market-digest');
  if (!card) return;

  const status = getMarketStatus();
  if (dailyRecap) {
    const dayET = function(t) { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); };
    const midday = dailyRecap.session === 'midday';
    const fits = midday ? status.state === 'open' && dailyRecap.date === dayET(Date.now())
      : status.state !== 'open' && quotesAsOf && dailyRecap.date === dayET(quotesAsOf);
    if (fits) {
      const key = dailyRecap.at + status.label;
      if (card.dataset.recap !== key) {
        const when = midday ? 'Prices at ' + new Date(dailyRecap.at).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }) + ' ET'
          : quoteTimeLabel().replace('Close, ', 'As of the close, ');
        card.innerHTML = '<div class="digest-header"><span class="digest-status"><span class="digest-status-dot ' + (midday ? 'live' : 'idle') + '"></span>' + (midday ? 'Midday recap' : status.label) + '</span><span class="digest-time">' + when + '</span></div>' + recapHtml(dailyRecap);
        card.dataset.recap = key;
      }
      return;
    }
  }
  delete card.dataset.recap;
  const liveDataArrived = STOCK_TICKERS.some(function(t) { return typeof t.dayHigh === 'number'; });
  const parsed = STOCK_TICKERS.map(function(t) {
    const price = parseFloat(String(t.price).replace(/,/g, ''));
    const rangePct = (typeof t.dayHigh === 'number' && typeof t.dayLow === 'number' && price)
      ? ((t.dayHigh - t.dayLow) / price) * 100
      : null;
    return { sym: t.sym, name: t.name, pct: parseFloat(t.pct), up: t.up, sector: t.sector, state: t.state, rangePct: rangePct };
  });
  const upCount = parsed.filter(function(p) { return p.up; }).length;
  const downCount = parsed.length - upCount;
  const sorted = parsed.slice().sort(function(a, b) { return b.pct - a.pct; });
  const leader = sorted[0];
  const laggard = sorted[sorted.length - 1];
  const avgPct = parsed.reduce(function(sum, p) { return sum + p.pct; }, 0) / parsed.length;
  const verbHigher = status.state === 'open' ? 'are' : 'finished';

  let sentiment;
  if (upCount >= parsed.length * 0.7) sentiment = 'broadly higher';
  else if (downCount >= parsed.length * 0.7) sentiment = 'broadly lower';
  else if (upCount > downCount) sentiment = 'mixed, tilting higher';
  else if (downCount > upCount) sentiment = 'mixed, tilting lower';
  else sentiment = 'mixed';

  /* Scoped explicitly to OUR tracked sample, not "the market" broadly — a
     tracked Midwest sample can (and will, sometimes) diverge from the
     S&P 500 or the broader market on any given day, so the lead sentence
     must not read as a claim about the overall market. */
  let lead;
  if (status.state === 'open') {
    lead = 'Right now, our tracked Midwest companies are ' + sentiment + '.';
  } else if (status.state === 'pre') {
    lead = 'Markets open at 9:30 AM ET. Based on the last close, our tracked Midwest companies are heading in ' + sentiment + '.';
  } else {
    lead = 'Our tracked Midwest companies closed ' + sentiment + ' today.';
  }

  const overview = lead
    + ' Of the ' + parsed.length + ' Midwest-anchored names we track, '
    + upCount + ' ' + verbHigher + ' higher and ' + downCount + ' ' + verbHigher + ' lower, '
    + 'averaging ' + (avgPct >= 0 ? '+' : '') + avgPct.toFixed(2) + '%. '
    + leader.name + ' (' + leader.sym + ') leads at ' + (leader.pct >= 0 ? '+' : '') + leader.pct.toFixed(2) + '%, '
    + 'while ' + laggard.name + ' (' + laggard.sym + ') lags at ' + (laggard.pct >= 0 ? '+' : '') + laggard.pct.toFixed(2) + '%.';

  /* Sector breakdown — only worth a sentence when there's real spread between the best and worst sector */
  const sectorGroups = groupAndAverage(parsed, function(p) { return p.sector; });
  const topSector = sectorGroups[0];
  const bottomSector = sectorGroups[sectorGroups.length - 1];
  let sectorLine = '';
  if (sectorGroups.length > 1 && (topSector.avg - bottomSector.avg) > 0.5) {
    sectorLine = 'By sector, ' + topSector.key + ' led (' + (topSector.avg >= 0 ? '+' : '') + topSector.avg.toFixed(2) + '% avg.), '
      + 'while ' + bottomSector.key + ' lagged (' + (bottomSector.avg >= 0 ? '+' : '') + bottomSector.avg.toFixed(2) + '% avg.).';
  }

  /* State breakdown — same idea, geography instead of sector */
  const stateGroups = groupAndAverage(parsed, function(p) { return p.state; });
  const topState = stateGroups[0];
  const bottomState = stateGroups[stateGroups.length - 1];
  let stateLine = '';
  if (stateGroups.length > 1 && (topState.avg - bottomState.avg) > 0.5) {
    stateLine = topState.key + '-based names outperformed today (' + (topState.avg >= 0 ? '+' : '') + topState.avg.toFixed(2) + '% avg.), '
      + 'compared with ' + (bottomState.avg >= 0 ? '+' : '') + bottomState.avg.toFixed(2) + '% for ' + bottomState.key + '.';
  }

  /* Volatility callout — only once live high/low data has actually arrived */
  let volLine = '';
  if (liveDataArrived) {
    const withRange = parsed.filter(function(p) { return p.rangePct !== null; });
    if (withRange.length) {
      const mostVolatile = withRange.slice().sort(function(a, b) { return b.rangePct - a.rangePct; })[0];
      if (mostVolatile.rangePct >= 2) {
        volLine = mostVolatile.name + ' (' + mostVolatile.sym + ') was today’s most volatile name, '
          + 'swinging ' + mostVolatile.rangePct.toFixed(1) + '% between its session high and low.';
      }
    }
  }

  const body = [overview, sectorLine, stateLine, volLine].filter(Boolean).join(' ');
  const label = quoteTimeLabel();
  const timeStr = !quotesAsOf ? 'Delayed prices' : 'As of ' + label.replace('Close, ', 'the close, ');

  card.innerHTML =
    '<div class="digest-header">' +
      '<span class="digest-status"><span class="digest-status-dot ' + (status.state === 'open' ? 'live' : 'idle') + '"></span>' + status.label + '</span>' +
      '<span class="digest-time">' + timeStr + '</span>' +
    '</div>' +
    '<p class="digest-body">' + body + '</p>';
}

/* ── M&A ACTIVITY: COMPANIES WE TRACK ──
   Headlines come from /api/news, which checks every tracked company in turn and
   keeps one shared list. This only surfaces news about these public companies,
   so it complements The Deal Flow page rather than replacing it. */
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function(c) { return '&#' + c.charCodeAt(0) + ';'; });
}

function newsItemHtml(item, showSym) {
  const date = new Date(item.datetime * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return '<a class="deal-news-item" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener">'
    + (showSym ? '<span class="deal-news-sym">' + escapeHtml(item.sym) + '</span>' : '')
    + '<span class="deal-news-headline">' + escapeHtml(item.headline) + '</span>'
    + '<span class="deal-news-meta">' + escapeHtml(item.source) + ' · ' + date + '</span>'
    + '</a>';
}

function initDealNews(sectorFilter) {
  const container = document.getElementById('deal-news');
  if (!container) return;
  const syms = STOCK_TICKERS.filter(function(t) { return !sectorFilter || t.sector === sectorFilter; }).map(function(t) { return t.sym; });
  const countEl = document.getElementById('deal-news-count');
  if (countEl) countEl.textContent = syms.length;
  let shown = false;
  container.innerHTML = '<p class="deal-news-empty">Loading recent M&amp;A activity…</p>';

  function load() {
    fetch('/api/news')
      .then(function(r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(data) {
        const items = data.items.filter(function(n) { return syms.indexOf(n.sym) !== -1; }).slice(0, 8);
        shown = true;
        container.innerHTML = items.length
          ? items.map(function(n) { return newsItemHtml(n, true); }).join('')
          : '<p class="deal-news-empty">No recent M&amp;A activity found among the companies we track.</p>';
      })
      .catch(function() {
        if (!shown) container.innerHTML = '<p class="deal-news-empty">Couldn\'t load M&amp;A activity right now. Try again shortly.</p>';
      });
  }
  load();
  setInterval(load, 10 * 60 * 1000);
}

/* ── TODAY'S MOVERS ──
   Ranks every tracked company (see STOCK_TICKERS) by today's
   % change. This is NOT a full-market screener — no free API gives that
   reliably — it's the biggest movers among the real Midwest companies we
   track. Clicking a row fetches that company's real recent news on demand
   (cached per-symbol) so you can see what's actually been published about it,
   rather than a synthesized "why" claim. */

const moverNewsCache = {}; /* sym -> { at, items }, for this visit */

/* Which symbols' news panels are currently expanded — survives across
   renderTodaysMovers' re-renders (which happen every 60s as live quotes
   refresh and the grid re-sorts). Without this, a live-quote refresh would
   blow away every open panel via innerHTML, and any fetch already in flight
   would resolve into a now-detached DOM node and silently do nothing —
   exactly the "closes everything" / "sometimes nothing loads" symptoms. */
const openMoverSyms = {};
const moverNewsLoading = {}; /* prevents duplicate concurrent fetches per symbol */

function buildMoverRow(t) {
  const pctNum = parseFloat(t.pct);
  const isOpen = !!openMoverSyms[t.sym];
  return '<div class="mover-row" style="--c:' + industryColor(t.sector) + '" data-sym="' + t.sym + '" onclick="toggleMoverNews(this)">'
    + '<span class="mover-sym" title="' + t.sector + '">' + t.sym + '</span>'
    + '<span class="mover-name">' + t.name + '</span>'
    + '<span class="mover-state">' + t.state + '</span>'
    + '<span class="mover-price">$' + t.price + '</span>'
    + '<span class="' + (pctNum >= 0 ? 'mover-up' : 'mover-down') + '">' + (pctNum >= 0 ? '▲' : '▼') + ' ' + t.pct + '</span>'
    + '</div>'
    + '<div class="mover-news" id="mover-news-' + t.sym + '" style="display:' + (isOpen ? 'block' : 'none') + '"></div>';
}

function renderTodaysMovers(containerId, count) {
  const container = document.getElementById(containerId);
  if (!container) return;
  count = count || 15;
  let industry = '';

  /* Keep the disclaimer's company count accurate automatically as
     STOCK_TICKERS grows or shrinks — same pattern as deal-news-count. */
  const moversCountEl = document.getElementById('movers-count');
  if (moversCountEl) moversCountEl.textContent = STOCK_TICKERS.length;

  function render() {
    const sorted = STOCK_TICKERS.filter(function(t) { return !industry || t.sector === industry; })
      .sort(function(a, b) { return parseFloat(b.pct) - parseFloat(a.pct); });
    const none = '<p class="deal-news-empty">None today.</p>';
    const gainers = sorted.filter(function(t) { return parseFloat(t.pct) >= 0; }).slice(0, count);
    const losers = sorted.filter(function(t) { return parseFloat(t.pct) < 0; }).reverse().slice(0, count);

    container.innerHTML =
      '<div class="movers-col">' +
        '<p class="movers-col-title">Top Gainers</p>' +
        '<div class="movers-list">' + (gainers.map(buildMoverRow).join('') || none) + '</div>' +
      '</div>' +
      '<div class="movers-col">' +
        '<p class="movers-col-title">Top Losers</p>' +
        '<div class="movers-list">' + (losers.map(buildMoverRow).join('') || none) + '</div>' +
      '</div>';

    /* Re-populate any panels that were left open before this re-render —
       reads from cache instantly if still fresh, otherwise re-fetches. */
    Object.keys(openMoverSyms).forEach(function(sym) {
      if (document.getElementById('mover-news-' + sym)) loadMoverNews(sym);
    });
  }

  renderIndustryFilter('industry-filter', STOCK_TICKERS.map(function(t) { return t.sector; }), function(name) { industry = name; render(); });
  render();
  onTickerUpdate(render);
}

/* Called via inline onclick from buildMoverRow above. Expands/collapses the
   news panel under the clicked row, fetching on first expand only. */
function toggleMoverNews(rowEl) {
  const sym = rowEl.dataset.sym;
  const newsEl = document.getElementById('mover-news-' + sym);
  if (!newsEl) return;

  const isOpen = newsEl.style.display !== 'none';
  if (isOpen) {
    newsEl.style.display = 'none';
    delete openMoverSyms[sym];
    return;
  }
  newsEl.style.display = 'block';
  openMoverSyms[sym] = true;
  loadMoverNews(sym);
}

/* Looks up the news panel by id at call time (rather than holding a DOM
   reference across the fetch) so it still works correctly even if
   renderTodaysMovers rebuilt the grid while this fetch was in flight. */
function loadMoverNews(sym) {
  const newsEl = document.getElementById('mover-news-' + sym);
  if (!newsEl) return;

  const cached = moverNewsCache[sym];
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) {
    renderMoverNews(newsEl, cached.items);
    return;
  }

  if (moverNewsLoading[sym]) return; /* already fetching this symbol — don't double up */
  moverNewsLoading[sym] = true;

  newsEl.innerHTML = '<p class="deal-news-empty">Loading recent news for ' + sym + '…</p>';

  fetch('/api/news?symbol=' + encodeURIComponent(sym))
    .then(function(r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(data) {
      moverNewsCache[sym] = { at: Date.now(), items: data.items };
      moverNewsLoading[sym] = false;
      const el = document.getElementById('mover-news-' + sym); /* the grid may have been rebuilt mid-fetch */
      if (el) renderMoverNews(el, data.items);
    })
    .catch(function() {
      moverNewsLoading[sym] = false;
      const el = document.getElementById('mover-news-' + sym);
      if (el) el.innerHTML = '<p class="deal-news-empty">Couldn\'t load news for ' + sym + ' right now.</p>';
    });
}

function renderMoverNews(newsEl, items) {
  if (!items.length) {
    newsEl.innerHTML = '<p class="deal-news-empty">No recent news found for this company.</p>';
    return;
  }
  newsEl.innerHTML = items.map(function(n) { return newsItemHtml(n, false); }).join('');
}
