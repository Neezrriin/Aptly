const SAVED_KEY = 'aptlySavedIds';
const COMP_KEY = 'aptlyCompareIds';
const PROFILE_KEYS = ['aptlyUserProfile', 'aptlyOnboardingComplete', 'aptly_profile', 'userProfile', 'profile'];

function getSaved() {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); } catch { return []; }
}
function setSaved(a) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(a));
}
function getCompared() {
  try { return JSON.parse(sessionStorage.getItem(COMP_KEY) || '[]'); } catch { return []; }
}
function setCompared(a) {
  sessionStorage.setItem(COMP_KEY, JSON.stringify(a));
}
function money(n) {
  return Number(n || 0).toLocaleString('en-US').replace(/,/g, ' ');
}
function sqm(x) {
  return x.area ? Math.round(x.price / x.area) : 0;
}

const histories = {
  'lalafo-117727887': [142000, 144000, 145000, 146000, 147000, 148000],
  'lalafo-117728591': [278000, 280000, 282000, 285000, 287000, 289000]
};
const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

function priceHistory(x) {
  return histories[x.id] || [x.price * .94, x.price * .95, x.price * .97, x.price * .98, x.price * .99, x.price].map(Math.round);
}
function benchmark(x) {
  const peers = LISTINGS.filter(y => y.district === x.district && y.id !== x.id);
  return peers.length
    ? peers.reduce((s, y) => s + y.price / y.area, 0) / peers.reduce((s, y) => s + y.area, 0)
    : LISTINGS.reduce((s, y) => s + y.price / y.area, 0);
}
function analysis(x) {
  const rate = benchmark(x), fair = rate * x.area, diff = (x.price - fair) / fair * 100;
  return {
    rate,
    fair,
    diff,
    verdict: diff > 8 ? 'Above comparable asking-price benchmark' : diff < -8 ? 'Below comparable asking-price benchmark' : 'Close to comparable asking-price benchmark'
  };
}
function card(x) {
  const saved = getSaved().includes(x.id), compared = getCompared().includes(x.id);
  const badge = /premium|designer|luxury/i.test(x.condition) ? 'Premium finish' : 'Renovated';
  return `<article class="property">
    <a class="property-photo" href="details.html?id=${encodeURIComponent(x.id)}">
      <img src="${x.image}" alt="${x.title}" loading="lazy">
      <span class="source-pill">${x.source}</span>
      <span class="condition-pill">${badge}</span>
    </a>
    <div class="pbody">
      <small>${x.district.toUpperCase()} · ${x.areaName.toUpperCase()} · ${x.building.toUpperCase()}</small>
      <h3><a href="details.html?id=${encodeURIComponent(x.id)}">${x.title}</a></h3>
      <div class="specs"><span>${x.rooms} rooms</span><span>• ${x.area} m²</span><span>• ${x.floor} floor</span></div>
      <div class="price">${money(x.price)} <span>AZN</span></div>
      <div class="sqm">${sqm(x)} AZN / m²</div>
      <div class="card-foot"><span>${x.source} · ${x.updated}</span><a href="details.html?id=${encodeURIComponent(x.id)}">View details ↗</a></div>
      <div class="property-actions">
        <button class="small-action ${saved ? 'saved' : ''}" data-save="${x.id}">${saved ? '♥ Saved' : '♡ Save'}</button>
        <button class="small-action" data-analyse="${x.id}">Price analysis</button>
      </div>
      <label class="compare-check"><input type="checkbox" data-compare="${x.id}" ${compared ? 'checked' : ''}> Add to comparison</label>
    </div>
  </article>`;
}
function bindCardActions(root = document) {
  root.querySelectorAll('[data-save]').forEach(b => b.addEventListener('click', () => {
    let a = getSaved(), id = b.dataset.save;
    a = a.includes(id) ? a.filter(v => v !== id) : [...a, id];
    setSaved(a);
    refreshCards();
  }));
  root.querySelectorAll('[data-analyse]').forEach(b => b.addEventListener('click', () => {
    location.href = 'details.html?id=' + encodeURIComponent(b.dataset.analyse) + '#price-analysis';
  }));
  root.querySelectorAll('[data-compare]').forEach(c => c.addEventListener('change', () => {
    let a = getCompared(), id = c.dataset.compare;
    if (c.checked) {
      if (a.length >= 3) { c.checked = false; alert('You can compare up to 3 apartments.'); return; }
      a.push(id);
    } else {
      a = a.filter(v => v !== id);
    }
    setCompared(a);
    renderCompareTray();
  }));
}
function refreshCards() {
  const h = document.getElementById('homeCards');
  if (h) h.innerHTML = LISTINGS.slice(0, 6).map(card).join('');
  const g = document.getElementById('searchCards');
  if (g && window.currentFiltered) g.innerHTML = window.currentFiltered.map(card).join('');
  bindCardActions();
  renderCompareTray();
}
function renderCompareTray() {
  const el = document.getElementById('compareTray');
  if (!el) return;
  const a = getCompared();
  el.innerHTML = a.length
    ? `<div class="compare-tray"><span>${a.length}/3 apartments selected for comparison</span><div><button id="compareNow">Compare selected →</button> <button id="clearCompare" type="button">Clear</button></div></div>`
    : '';
  document.getElementById('compareNow')?.addEventListener('click', () => location.href = 'compare.html');
  document.getElementById('clearCompare')?.addEventListener('click', () => {
    setCompared([]);
    document.querySelectorAll('[data-compare]').forEach(c => c.checked = false);
    renderCompareTray();
  });
}

function populateSelect(el, values, formatter = v => v) {
  if (!el) return;
  const current = el.value;
  const firstOption = el.querySelector('option[value=""]');
  el.innerHTML = '';
  if (firstOption) el.appendChild(firstOption);
  values.forEach(val => {
    const opt = document.createElement('option');
    opt.value = String(val);
    opt.textContent = formatter(val);
    el.appendChild(opt);
  });
  if (current) el.value = current;
}

function matchDoc(docText, filterVal) {
  if (!filterVal) return true;
  const t = String(docText || '').toLowerCase();
  if (filterVal === 'kupca') return /kupça|çıxarış|title deed|extract/.test(t);
  if (filterVal === 'agreement') return /agreement|mtk/.test(t);
  return true;
}

function matchFurnished(furnText, filterVal) {
  if (!filterVal) return true;
  const t = String(furnText || '').toLowerCase();
  if (filterVal === 'furnished') return /furniture and appliances|fully furnished/.test(t);
  if (filterVal === 'kitchen') return /kitchen|partial|some furniture/.test(t);
  if (filterVal === 'unfurnished') return /^unfurnished/.test(t);
  return true;
}

const homeCards = document.getElementById('homeCards');
if (homeCards) homeCards.innerHTML = LISTINGS.slice(0, 6).map(card).join('');
const countEl = document.getElementById('listingTotal');
if (countEl) countEl.textContent = LISTINGS.length;

const qDistrict = document.getElementById('qDistrict');
if (qDistrict) {
  const allDistricts = [...new Set(LISTINGS.map(x => x.district))].sort();
  populateSelect(qDistrict, allDistricts);
}

const grid = document.getElementById('searchCards');
if (grid) {
  const districtEl = document.getElementById('district');
  const areaEl = document.getElementById('areaName');
  const roomsEl = document.getElementById('rooms');
  const buildingEl = document.getElementById('building');
  const sourceEl = document.getElementById('source');

  populateSelect(districtEl, [...new Set(LISTINGS.map(x => x.district))].sort());
  populateSelect(areaEl, [...new Set(LISTINGS.map(x => x.areaName))].sort());
  populateSelect(roomsEl, [...new Set(LISTINGS.map(x => x.rooms))].sort((a, b) => a - b), r => `${r} ${r === 1 ? 'room' : 'rooms'}`);
  populateSelect(buildingEl, [...new Set(LISTINGS.map(x => x.building))].sort());
  populateSelect(sourceEl, [...new Set(LISTINGS.map(x => x.source))].sort());

  const params = new URLSearchParams(location.search);
  [['district', 'district'], ['areaName', 'areaName'], ['maxPrice', 'maxPrice'], ['rooms', 'rooms'], ['building', 'building'], ['source', 'source'], ['minArea', 'minArea']].forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el && params.has(key)) el.value = params.get(key);
  });

  function apply() {
    const d = document.getElementById('district')?.value || '';
    const area = document.getElementById('areaName')?.value || '';
    const p = +document.getElementById('maxPrice')?.value || Infinity;
    const r = document.getElementById('rooms')?.value || '';
    const b = document.getElementById('building')?.value || '';
    const doc = document.getElementById('documents')?.value || '';
    const furn = document.getElementById('furnished')?.value || '';
    const s = document.getElementById('source')?.value || '';
    const a = +document.getElementById('minArea')?.value || 0;

    let items = LISTINGS.filter(x =>
      (!d || x.district === d) &&
      (!area || x.areaName === area) &&
      x.price <= p &&
      (!r || String(x.rooms) === r) &&
      (!b || x.building === b) &&
      matchDoc(x.documents, doc) &&
      matchFurnished(x.furnished, furn) &&
      (!s || x.source === s) &&
      x.area >= a
    );

    const sort = document.getElementById('sort')?.value || 'recommended';
    if (sort === 'priceAsc') items.sort((x, y) => x.price - y.price);
    if (sort === 'priceDesc') items.sort((x, y) => y.price - x.price);
    if (sort === 'areaDesc') items.sort((x, y) => y.area - x.area);
    if (sort === 'sqmAsc') items.sort((x, y) => sqm(x) - sqm(y));

    window.currentFiltered = items;
    grid.innerHTML = items.map(card).join('');
    document.getElementById('count').textContent = `${items.length} ${items.length === 1 ? 'apartment' : 'apartments'}`;
    document.getElementById('empty').hidden = items.length !== 0;
    bindCardActions();
    renderCompareTray();
  }

  ['district', 'areaName', 'maxPrice', 'rooms', 'building', 'documents', 'furnished', 'source', 'minArea', 'sort'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', apply);
  });

  document.getElementById('reset')?.addEventListener('click', () => {
    ['district', 'areaName', 'maxPrice', 'rooms', 'building', 'documents', 'furnished', 'source', 'minArea'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const sortEl = document.getElementById('sort');
    if (sortEl) sortEl.value = 'recommended';
    apply();
  });

  apply();
}

document.getElementById('quickSearch')?.addEventListener('submit', e => {
  e.preventDefault();
  const p = new URLSearchParams();
  const d = document.getElementById('qDistrict')?.value;
  const price = document.getElementById('qPrice')?.value;
  const r = document.getElementById('qRooms')?.value;
  if (d) p.set('district', d);
  if (price) p.set('maxPrice', price);
  if (r) p.set('rooms', r);
  location.href = 'search.html?' + p.toString();
});

const root = document.getElementById('detailRoot');
if (root) {
  const id = new URLSearchParams(location.search).get('id'), x = LISTINGS.find(v => v.id === id);
  if (!x) root.innerHTML = '<a class="detail-back" href="search.html">← Back to search</a><h2>Apartment not found</h2>';
  else {
    document.title = x.title + ' — Aptly';
    const a = analysis(x), hist = priceHistory(x);
    root.innerHTML = `<a class="detail-back" href="search.html">← Back to apartment search</a>
      <div class="detail-grid">
        <div>
          <img class="detail-mainimg" src="${x.image}" alt="${x.title}">
          <div class="detail-description">
            <h3>About this apartment</h3>
            <p>${x.desc}</p>
            <p>Condition: ${x.condition}. Building type: ${x.building}.</p>
            <p>Documentation: ${x.documents}.</p>
            <p>Furnishing: ${x.furnished}.</p>
          </div>
          <section class="panel listing-analysis" id="price-analysis">
            <small>APTLY PRICE INTELLIGENCE</small>
            <h2>Price history & analysis</h2>
            <p>Current asking price: <b>${money(x.price)} AZN</b></p>
            <table class="history-table">
              <thead><tr><th>Month</th><th>Recorded asking price</th></tr></thead>
              <tbody>${hist.map((v, i) => `<tr><td>${months[i]} 2026</td><td>${money(v)} AZN</td></tr>`).join('')}</tbody>
            </table>
            <div class="analysis-result">
              <small>COMPARABLE-LISTING ESTIMATE</small>
              <b>${money(a.fair)} AZN</b>
              <p>${a.verdict}. The current asking price is ${Math.abs(a.diff).toFixed(1)}% ${a.diff >= 0 ? 'above' : 'below'} the estimate (${money(a.rate)} AZN/m² × ${x.area} m²). This is a rough comparison, not a formal valuation.</p>
            </div>
            <p class="forecast-note">Historical monthly figures shown here are illustrative demo estimates generated for the prototype; they are not verified archived asking prices. Comparable estimate is calculated from the other current Aptly sample listings.</p>
          </section>
        </div>
        <aside class="detail-panel">
          <small class="eyebrow">${x.source.toUpperCase()} LISTING</small>
          <h1 class="detail-title">${x.title}</h1>
          <div class="detail-meta">${x.areaName} · Baku · ${x.building}</div>
          <div class="detail-price">${money(x.price)} AZN</div>
          <div class="facts">
            <div class="fact"><small>Rooms</small><b>${x.rooms}</b></div>
            <div class="fact"><small>Area</small><b>${x.area} m²</b></div>
            <div class="fact"><small>Floor</small><b>${x.floor}</b></div>
            <div class="fact"><small>Price / m²</small><b>${sqm(x)} AZN</b></div>
            <div class="fact"><small>Renovation</small><b>${x.condition}</b></div>
            <div class="fact"><small>Listing source</small><b>${x.source}</b></div>
          </div>
          <button class="small-action" data-save="${x.id}">${getSaved().includes(x.id) ? '♥ Saved' : '♡ Add to favorites'}</button>
          <p><b>Last source update:</b> ${x.updated}</p>
          <a class="source-action" href="${x.url}" target="_blank" rel="noopener">Check original listing ↗</a>
          <p class="source-disclaimer">Aptly internal details page. Price and availability may have changed. Verify with advertiser.</p>
        </aside>
      </div>`;
    bindCardActions(root);
  }
}

document.getElementById('resetProfileBtn')?.addEventListener('click', () => {
  PROFILE_KEYS.forEach(k => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
  const form = document.getElementById('profileForm');
  if (form) form.reset();
  location.reload();
});

const hamb = document.getElementById('hamb'), links = document.getElementById('links');
hamb?.addEventListener('click', () => {
  links.classList.toggle('open');
  hamb.textContent = links.classList.contains('open') ? '×' : '☰';
});