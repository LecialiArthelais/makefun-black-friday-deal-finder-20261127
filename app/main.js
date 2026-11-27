// PriceProof Friday — the deal finder.
// Static, no network: every deal lives in deals.js. Search, filters and
// sorting all run in the browser. Routes: #/ (list), #/cm (Cyber Monday),
// #/compare (cross-store), #/compare/<group>, #/deal/<id>, #/how (method).
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CHECKED_LABEL } from './deals.js';

const app = document.getElementById('app');

const CATEGORIES = [
  'TVs', 'Computing & Wearables', 'Audio', 'Gaming', 'Smart Home',
  'Home & Kitchen', 'Beauty', 'Fashion', 'Toys & Kids',
];
const STORES = ['Amazon', 'Best Buy', 'Walmart', 'Target', 'Costco', 'Ulta', 'Google Store', 'Newegg'];
const VERDICTS = ['NEW LOW', 'STRONG', 'GOOD', 'ROUTINE', 'INFLATED'];
const VERDICT_LABEL = {
  'NEW LOW': 'New low', 'STRONG': 'Strong deal', 'GOOD': 'Good deal',
  'ROUTINE': 'Routine', 'INFLATED': 'Inflated',
};

const GLYPHS = {
  'TVs': '<rect x="2" y="4" width="20" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
  'Computing & Wearables': '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M2 20h20"/>',
  'Audio': '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="7" rx="1.5"/><rect x="17.5" y="13" width="4" height="7" rx="1.5"/>',
  'Gaming': '<path d="M7 8h10a5 5 0 0 1 5 5v1a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-1a5 5 0 0 1 5-5Z"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16.5" cy="11.5" r="0.4"/><circle cx="18.5" cy="13.5" r="0.4"/>',
  'Smart Home': '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  'Home & Kitchen': '<path d="M4 10h16v3a8 8 0 0 1-16 0v-3Z"/><path d="M9 10V6M15 10V6M8 14h.01M12 14h.01"/>',
  'Beauty': '<path d="M12 3c1.8 4.6 4.6 7.4 9 9-4.4 1.6-7.2 4.4-9 9-1.8-4.6-4.6-7.4-9-9 4.4-1.6 7.2-4.4 9-9Z"/>',
  'Fashion': '<path d="M8 4 3 7l2 3 2-1v13h10V9l2 1 2-3-5-3a3 3 0 0 1-8 0Z"/>',
  'Toys & Kids': '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="8" y="13" width="8" height="8" rx="1"/>',
};

const state = { q: '', cat: 'All', store: 'All', verdict: 'All', min: 0, sort: 'discount', topOnly: false, cmOnly: false };

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function pct(d) { return Math.round(((d.was - d.price) / d.was) * 100); }
function saved(d) { return d.was - d.price; }
function glyph(cat) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GLYPHS[cat] || GLYPHS['TVs']) + '</svg>';
}
function chip(v) { return '<span class="chip chip-' + v.replace(' ', '') + '">' + VERDICT_LABEL[v] + '</span>'; }

function totals() {
  const newLow = deals.filter((d) => d.verdict === 'NEW LOW').length;
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const avg = Math.round(deals.reduce((s, d) => s + pct(d), 0) / deals.length);
  return { n: deals.length, newLow, totalSaved, avg, stores: new Set(deals.map((d) => d.store)).size, cats: new Set(deals.map((d) => d.category)).size };
}

function applyFilters(list) {
  let out = list.slice();
  if (state.cmOnly) out = out.filter((d) => d.cm);
  if (state.topOnly) out = out.filter((d) => d.verdict === 'NEW LOW' || d.verdict === 'STRONG');
  if (state.cat !== 'All') out = out.filter((d) => d.category === state.cat);
  if (state.store !== 'All') out = out.filter((d) => d.store === state.store);
  if (state.verdict !== 'All') out = out.filter((d) => d.verdict === state.verdict);
  if (state.min > 0) out = out.filter((d) => pct(d) >= state.min);
  if (state.q.trim()) {
    const q = state.q.trim().toLowerCase();
    out = out.filter((d) => (d.title + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q));
  }
  const sorts = {
    discount: (a, b) => pct(b) - pct(a) || saved(b) - saved(a),
    savings: (a, b) => saved(b) - saved(a) || pct(b) - pct(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  };
  out.sort(sorts[state.sort] || sorts.discount);
  return out;
}

function card(d) {
  const others = deals.filter((x) => x.group === d.group && x.id !== d.id).length;
  return '<a class="card" href="#/deal/' + d.id + '">'
    + '<div class="card-top"><span class="glyph">' + glyph(d.category) + '</span>' + chip(d.verdict) + '</div>'
    + '<h3>' + esc(d.title) + '</h3>'
    + '<p class="card-meta">' + esc(d.store) + ' · ' + esc(d.category) + (d.cm ? ' · Cyber Monday' : '') + '</p>'
    + '<div class="price-row"><span class="price-now">' + money(d.price) + '</span>'
    + '<span class="price-was">' + money(d.was) + '</span>'
    + '<span class="price-off">−' + pct(d) + '%</span></div>'
    + '<p class="save-line">You save <b>' + money(saved(d)) + '</b>' + (others ? ' · also at ' + others + ' other store' + (others > 1 ? 's' : '') : '') + '</p>'
    + '<p class="verdict"><b>Verdict:</b> ' + esc(d.reason) + '</p>'
    + '<div class="card-foot"><span class="store-link">View at ' + esc(d.store) + ' ↗</span>'
    + (d.cm ? '<span class="cm-tag">Cyber Mon</span>' : '') + '</div>'
    + '</a>';
}

function gridHTML(list) {
  if (!list.length) {
    return '<div class="empty"><b>No deals match those filters.</b>Try a different search, or clear a filter above.</div>';
  }
  return '<div class="grid">' + list.map(card).join('') + '</div>';
}

function crossGroups() {
  const byGroup = {};
  for (const d of deals) (byGroup[d.group] = byGroup[d.group] || []).push(d);
  return Object.values(byGroup).filter((g) => g.length > 1)
    .sort((a, b) => Math.min(...a.map((d) => d.price)) - Math.min(...b.map((d) => d.price)));
}

function compareCardHTML(g) {
  const best = Math.min(...g.map((d) => d.price));
  const rows = g.slice().sort((a, b) => a.price - b.price).map((d) =>
    '<div class="cmp-row' + (d.price === best ? ' best' : '') + '"><span class="store">' + esc(d.store) + '</span>'
    + '<span><span class="price">' + money(d.price) + '</span>'
    + (d.price === best ? '<span class="best-tag">Best price</span>' : '')
    + ' <span style="color:var(--faint)">was ' + money(d.was) + '</span></span></div>').join('');
  return '<article class="compare-card"><h3>' + esc(g[0].title) + '</h3>'
    + '<p class="cmp-cat">' + esc(g[0].category) + ' · ' + g.length + ' stores · save up to ' + money(Math.max(...g.map((d) => saved(d)))) + '</p>'
    + rows
    + '<a class="cmp-link" href="#/compare/' + g[0].group + '">Compare in detail →</a></article>';
}

function heroHTML() {
  const t = totals();
  return '<section class="hero"><div class="wrap">'
    + '<p class="eyebrow">Black Friday · Cyber Monday — 27–30 Nov 2026</p>'
    + '<h1>Every deal <span class="u">checked</span>.<br>Every price proven.</h1>'
    + '<p class="lede">55 Black Friday and Cyber Monday deals from 8 stores. We read each price ourselves on 27 Nov 2026 — and we say plainly when a “deal” is a new low, a strong cut, or a discount measured against a raised price.</p>'
    + '<div class="stats">'
    + '<div class="stat"><b>' + t.n + '</b><span>deals checked</span></div>'
    + '<div class="stat"><b class="accent">' + t.newLow + '</b><span>new all-time lows</span></div>'
    + '<div class="stat"><b>' + money(t.totalSaved) + '</b><span>total savings if you bought one of each</span></div>'
    + '<div class="stat"><b>' + t.avg + '%</b><span>average discount</span></div>'
    + '<div class="stat"><b>' + t.stores + '</b><span>stores · ' + t.cats + ' categories</span></div>'
    + '<div class="stat"><b>' + deals.filter((d) => d.cm).length + '</b><span>live through Cyber Monday</span></div>'
    + '</div>'
    + '<p class="checked-line"><span class="dot" aria-hidden="true"></span>Last checked <b>&nbsp;' + CHECKED_LABEL + '&nbsp;</b> · prices can change — re-check the store page before you buy.</p>'
    + '</div></section>';
}

function filtersHTML() {
  const catPills = ['All'].concat(CATEGORIES).map((c) => {
    const n = c === 'All' ? deals.length : deals.filter((d) => d.category === c).length;
    return '<button type="button" class="pill' + (state.cat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '<span class="n">' + n + '</span></button>';
  }).join('');
  const storeOpts = ['All'].concat(STORES).map((s) => '<option value="' + esc(s) + '"' + (state.store === s ? ' selected' : '') + '>' + (s === 'All' ? 'All stores' : esc(s)) + '</option>').join('');
  const verdictOpts = ['All'].concat(VERDICTS).map((v) => '<option value="' + v + '"' + (state.verdict === v ? ' selected' : '') + '>' + (v === 'All' ? 'All verdicts' : VERDICT_LABEL[v]) + '</option>').join('');
  return '<div class="filters">'
    + '<div class="filters-row">'
    + '<label class="search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="Search deals — try “AirPods”, “LEGO”, “TV”…" value="' + esc(state.q) + '" aria-label="Search deals"></label>'
    + '<select id="store" aria-label="Filter by store">' + storeOpts + '</select>'
    + '<select id="verdict" aria-label="Filter by verdict">' + verdictOpts + '</select>'
    + '<select id="min" aria-label="Minimum discount"><option value="0"' + (state.min === 0 ? ' selected' : '') + '>Any discount</option><option value="30"' + (state.min === 30 ? ' selected' : '') + '>30% off or more</option><option value="50"' + (state.min === 50 ? ' selected' : '') + '>50% off or more</option></select>'
    + '<select id="sort" aria-label="Sort deals"><option value="discount"' + (state.sort === 'discount' ? ' selected' : '') + '>Biggest % off</option><option value="savings"' + (state.sort === 'savings' ? ' selected' : '') + '>Biggest $ saving</option><option value="priceAsc"' + (state.sort === 'priceAsc' ? ' selected' : '') + '>Lowest price</option><option value="priceDesc"' + (state.sort === 'priceDesc' ? ' selected' : '') + '>Highest price</option></select>'
    + '<label class="toggle"><input type="checkbox" id="topOnly"' + (state.topOnly ? ' checked' : '') + '> New Low &amp; Strong only</label>'
    + '<label class="toggle"><input type="checkbox" id="cmOnly"' + (state.cmOnly ? ' checked' : '') + '> Cyber Monday only</label>'
    + '</div>'
    + '<div class="pills" id="catPills">' + catPills + '</div>'
    + '</div>';
}

function bindFilters() {
  const q = document.getElementById('q');
  if (q) q.addEventListener('input', () => { state.q = q.value; refreshGrid(); });
  const store = document.getElementById('store');
  if (store) store.addEventListener('change', () => { state.store = store.value; refreshGrid(); });
  const verdict = document.getElementById('verdict');
  if (verdict) verdict.addEventListener('change', () => { state.verdict = verdict.value; refreshGrid(); });
  const min = document.getElementById('min');
  if (min) min.addEventListener('change', () => { state.min = Number(min.value); refreshGrid(); });
  const sort = document.getElementById('sort');
  if (sort) sort.addEventListener('change', () => { state.sort = sort.value; refreshGrid(); });
  const topOnly = document.getElementById('topOnly');
  if (topOnly) topOnly.addEventListener('change', () => { state.topOnly = topOnly.checked; refreshGrid(); });
  const cmOnly = document.getElementById('cmOnly');
  if (cmOnly) cmOnly.addEventListener('change', () => { state.cmOnly = cmOnly.checked; refreshGrid(); });
  const pills = document.getElementById('catPills');
  if (pills) pills.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = b.dataset.cat;
    pills.querySelectorAll('.pill').forEach((p) => p.classList.toggle('on', p.dataset.cat === state.cat));
    refreshGrid();
  });
}

function refreshGrid() {
  const list = applyFilters(deals);
  const grid = document.getElementById('dealGrid');
  const line = document.getElementById('resultLine');
  if (grid) grid.innerHTML = gridHTML(list);
  if (line) line.innerHTML = 'Showing <b>' + list.length + '</b> of ' + deals.length + ' deals' + (state.q ? ' for “' + esc(state.q) + '”' : '') + '.';
  window.__shotReady = true;
}

function listView(cmOnly) {
  state.cmOnly = !!cmOnly;
  const groups = crossGroups();
  const cmCount = deals.filter((d) => d.cm).length;
  return heroHTML()
    + '<section class="block"><div class="wrap">'
    + '<div class="sec-head"><h2>Same product, different store</h2><p>' + groups.length + ' products are on sale at two or more stores. The cheapest price wins — check the gap before you buy.</p></div>'
    + '<div class="compare-grid">' + groups.map(compareCardHTML).join('') + '</div>'
    + '</div></section>'
    + '<section class="block"><div class="wrap">'
    + '<div class="sec-head"><h2>' + (cmOnly ? 'Cyber Monday deals' : 'All deals') + '</h2><p>' + (cmOnly ? cmCount + ' deals stay live through Cyber Monday, 30 Nov — electronics discounts peak that day, per Adobe.' : 'Sorted by biggest discount first. Every card shows the verdict and the reason behind it.') + '</p></div>'
    + filtersHTML()
    + '<p class="result-line" id="resultLine"></p>'
    + '<div id="dealGrid"></div>'
    + '</div></section>'
    + howHTML();
}

function howHTML() {
  return '<section class="block"><div class="wrap">'
    + '<div class="sec-head"><h2>How we check a deal</h2><p>No price on this page comes from memory. Each one was read from a named source on 27 Nov 2026.</p></div>'
    + '<div class="how">'
    + '<div class="how-step"><span class="n">Step 01</span><h3>Read the price</h3><p>We read the sale price and the usual price from a deals source that names the store — TechRadar, 9to5Toys, Slickdeals, the store\'s own sale page — and note exactly where we read it.</p></div>'
    + '<div class="how-step"><span class="n">Step 02</span><h3>Give a verdict</h3><p>New low only when a source calls it a record or all-time low. Strong at 40%+ off. Routine when the cut is small. Inflated when the store raised the list price before “discounting” it.</p></div>'
    + '<div class="how-step"><span class="n">Step 03</span><h3>Compare stores</h3><p>When the same product is on sale in two or more stores, we list every price side by side so the cheapest one is obvious — and say when the expensive one is still worth it.</p></div>'
    + '</div>'
    + '<div class="legend">' + VERDICTS.map((v) => chip(v)).join('') + '</div>'
    + '<p class="legend-note">What we leave out: prices that need a trade-in or gift card, in-store-only prices with no online price, regional prices that vary by location, and “up to X% off” claims with no specific product and price behind them. Prices change fast in Black Friday week — the store page is the final word.</p>'
    + '</div></section>';
}

function detailView(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) return '<section class="detail"><div class="wrap"><a class="back" href="#/">← All deals</a><div class="empty" style="margin-top:16px"><b>Deal not found.</b>It may have sold out — back to the full list.</div></div></section>';
  const group = deals.filter((x) => x.group === d.group).slice().sort((a, b) => a.price - b.price);
  const best = group[0];
  const also = group.length > 1
    ? '<div class="also"><h2>Also at other stores</h2><p>The same product, every price we found. The cheapest row is highlighted.</p>'
      + '<table class="cmp"><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th>You save</th><th></th></tr></thead><tbody>'
      + group.map((g) => '<tr' + (g.id === best.id ? ' class="best"' : '') + '><td>' + esc(g.store) + (g.id === best.id ? ' ★ best' : '') + '</td><td class="num">' + money(g.price) + '</td><td>' + money(g.was) + '</td><td>−' + pct(g) + '%</td><td>' + money(saved(g)) + '</td><td>' + (g.id === d.id ? 'This deal' : '<a href="#/deal/' + g.id + '">View →</a>') + '</td></tr>').join('')
      + '</tbody></table></div>'
    : '';
  return '<section class="detail"><div class="wrap">'
    + '<a class="back" href="#/">← All deals</a>'
    + '<article class="detail-card"><div class="detail-head"><span class="glyph">' + glyph(d.category) + '</span><div><h1>' + esc(d.title) + '</h1><p class="detail-sub">' + esc(d.store) + ' · ' + esc(d.category) + (d.cm ? ' · Live through Cyber Monday' : '') + ' · Sale ends ' + esc(d.ends) + '</p></div>' + chip(d.verdict) + '</div>'
    + '<div class="detail-prices"><span class="price-now">' + money(d.price) + '</span><span class="price-was">' + money(d.was) + '</span><span class="price-off">−' + pct(d) + '% off</span></div>'
    + '<p class="detail-save">You save <b>' + money(saved(d)) + '</b> off the usual price of ' + money(d.was) + '.</p>'
    + '<p class="detail-verdict">' + chip(d.verdict) + '<b>Our verdict: </b>' + esc(d.reason) + '</p>'
    + '<dl class="proof">'
    + '<div><dt>Price checked</dt><dd>' + CHECKED_LABEL + ' (08:00 UTC)</dd></div>'
    + '<div><dt>Where the price was read</dt><dd>' + esc(d.source) + '</dd></div>'
    + '<div><dt>Data quality</dt><dd>' + (d.dq === 'high' ? 'High — both prices shown by the source' : 'Medium — one price implied or via analyst check') + '</dd></div>'
    + '<div><dt>Sale ends</dt><dd>' + esc(d.ends) + '</dd></div>'
    + '</dl>'
    + '<div class="cta-row"><a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + ' ↗</a><a class="btn btn-ghost" href="#/compare/' + d.group + '">Compare all stores</a></div>'
    + also
    + '</article></div></section>';
}

function compareView(groupId) {
  const groups = crossGroups();
  if (groupId) {
    const g = groups.find((x) => x[0].group === groupId);
    if (!g) return '<section class="detail"><div class="wrap"><a class="back" href="#/compare">← Compare stores</a><div class="empty" style="margin-top:16px"><b>Comparison not found.</b></div></div></section>';
    const best = g.slice().sort((a, b) => a.price - b.price)[0];
    return '<section class="detail"><div class="wrap"><a class="back" href="#/compare">← Compare stores</a>'
      + '<article class="detail-card"><h1 style="margin:0 0 4px;font-size:26px;letter-spacing:-0.025em">' + esc(g[0].title) + '</h1>'
      + '<p class="detail-sub">' + esc(g[0].category) + ' · on sale at ' + g.length + ' stores · best price ' + money(best.price) + ' at ' + esc(best.store) + '</p>'
      + '<div class="also"><table class="cmp"><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th>You save</th><th>Verdict</th><th></th></tr></thead><tbody>'
      + g.slice().sort((a, b) => a.price - b.price).map((d) => '<tr' + (d.id === best.id ? ' class="best"' : '') + '><td>' + esc(d.store) + (d.id === best.id ? ' ★ best' : '') + '</td><td class="num">' + money(d.price) + '</td><td>' + money(d.was) + '</td><td>−' + pct(d) + '%</td><td>' + money(saved(d)) + '</td><td>' + VERDICT_LABEL[d.verdict] + '</td><td><a href="#/deal/' + d.id + '">View →</a></td></tr>').join('')
      + '</tbody></table></div>'
      + '<p class="legend-note" style="margin-top:16px">All prices checked ' + CHECKED_LABEL + '. ' + esc(g[0].reason) + '</p>'
      + '</article></div></section>';
  }
  return heroHTML()
    + '<section class="block"><div class="wrap">'
    + '<div class="sec-head"><h2>Compare stores</h2><p>' + groups.length + ' products, each on sale at two or more stores. Same product, every price — the cheapest row wins.</p></div>'
    + '<div class="compare-grid">' + groups.map(compareCardHTML).join('') + '</div>'
    + '</div></section>' + howHTML();
}

function howView() {
  return heroHTML()
    + '<section class="block"><div class="wrap">'
    + '<div class="sec-head"><h2>How we check a deal</h2><p>The full method, in the open.</p></div>'
    + howHTML().replace('<section class="block"><div class="wrap">', '').replace(/<\/div><\/section>$/, '')
    + '</div></section>';
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const cmpMatch = hash.match(/^#\/compare(?:\/([^/?]+))?/);
  if (dealMatch) {
    app.innerHTML = detailView(decodeURIComponent(dealMatch[1]));
  } else if (hash === '#/cm') {
    app.innerHTML = listView(true);
    bindFilters();
    refreshGrid();
  } else if (cmpMatch && hash.startsWith('#/compare')) {
    app.innerHTML = compareView(cmpMatch[1] ? decodeURIComponent(cmpMatch[1]) : null);
  } else if (hash === '#/how') {
    app.innerHTML = howView();
  } else {
    app.innerHTML = listView(false);
    bindFilters();
    refreshGrid();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Screenshot helper: apply a filter/search state from outside the page,
// e.g. window.__ppSet({ q: 'AirPods', verdict: 'NEW LOW' }).
window.__ppSet = function (patch) {
  Object.assign(state, patch);
  render();
  return true;
};

window.addEventListener('hashchange', render);
render();
