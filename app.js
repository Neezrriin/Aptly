
const money=n=>new Intl.NumberFormat('en-US').format(Math.round(n));
const sqm=x=>Math.round(x.price/x.area).toLocaleString('en-US');
const getSaved=()=>JSON.parse(localStorage.getItem('aptlyFavorites')||'[]');
const setSaved=a=>localStorage.setItem('aptlyFavorites',JSON.stringify(a));
const getCompared=()=>JSON.parse(sessionStorage.getItem('aptlyCompare')||'[]');
const setCompared=a=>sessionStorage.setItem('aptlyCompare',JSON.stringify(a));
const histories={
 'bina-6425776':[242000,244000,246000,247000,248000,249000],
 'bina-6607557':[149000,150000,152000,153000,154000,155000],
 'tap-49229249':[171000,173000,175000,176000,178000,179000],
 'tap-49074883':[250000,252000,255000,257000,259000,260000],
 'lalafo-118364008':[207000,209000,211000,212000,214000,215000],
 'lalafo-109805992':[139000,140000,142000,144000,145000,145000],
 'lalafo-117723182':[139000,140000,141000,143000,144000,145000],
 'lalafo-117727887':[142000,144000,145000,146000,147000,148000],
 'lalafo-117728591':[278000,280000,282000,285000,287000,289000]
};
const months=['Jun','Jul','Aug','Sep','Oct','Nov'];
function priceHistory(x){return histories[x.id]||[x.price*.94,x.price*.95,x.price*.97,x.price*.98,x.price*.99,x.price].map(Math.round)}
function benchmark(x){const peers=LISTINGS.filter(y=>y.district===x.district&&y.id!==x.id);return peers.length?peers.reduce((s,y)=>s+y.price/y.area,0)/peers.reduce((s,y)=>s+y.area,0):LISTINGS.reduce((s,y)=>s+y.price/y.area,0)}
function analysis(x){const rate=benchmark(x),fair=rate*x.area,diff=(x.price-fair)/fair*100;return {rate,fair,diff,verdict:diff>8?'Above comparable asking-price benchmark':diff< -8?'Below comparable asking-price benchmark':'Close to comparable asking-price benchmark'}}
function card(x){
 const saved=getSaved().includes(x.id),compared=getCompared().includes(x.id);
 return `<article class="property"><a class="property-photo" href="details.html?id=${encodeURIComponent(x.id)}"><img src="${x.image}" alt="${x.title}" loading="lazy"><span class="source-pill">${x.source}</span><span class="condition-pill">${x.condition.includes('Premium')?'Premium finish':'Renovated'}</span></a><div class="pbody"><small>${x.district.toUpperCase()} · ${x.building.toUpperCase()}</small><h3><a href="details.html?id=${encodeURIComponent(x.id)}">${x.title}</a></h3><div class="specs"><span>${x.rooms} rooms</span><span>• ${x.area} m²</span><span>• ${x.floor} floor</span></div><div class="price">${money(x.price)} <span>AZN</span></div><div class="sqm">${sqm(x)} AZN / m²</div><div class="card-foot"><span>${x.source} · ${x.updated}</span><a href="details.html?id=${encodeURIComponent(x.id)}">View details ↗</a></div><div class="property-actions"><button class="small-action ${saved?'saved':''}" data-save="${x.id}">${saved?'♥ Saved':'♡ Save'}</button><button class="small-action" data-analyse="${x.id}">Price analysis</button></div><label class="compare-check"><input type="checkbox" data-compare="${x.id}" ${compared?'checked':''}> Add to comparison</label></div></article>`;
}
function bindCardActions(root=document){
 root.querySelectorAll('[data-save]').forEach(b=>b.addEventListener('click',()=>{let a=getSaved(),id=b.dataset.save;a=a.includes(id)?a.filter(v=>v!==id):[...a,id];setSaved(a);refreshCards()}));
 root.querySelectorAll('[data-analyse]').forEach(b=>b.addEventListener('click',()=>location.href='details.html?id='+encodeURIComponent(b.dataset.analyse)+'#price-analysis'));
 root.querySelectorAll('[data-compare]').forEach(c=>c.addEventListener('change',()=>{let a=getCompared(),id=c.dataset.compare;if(c.checked){if(a.length>=3){c.checked=false;alert('You can compare up to 3 apartments.');return}a.push(id)}else a=a.filter(v=>v!==id);setCompared(a);renderCompareTray()}));
}
function refreshCards(){const h=document.getElementById('homeCards');if(h)h.innerHTML=LISTINGS.slice(0,6).map(card).join('');const g=document.getElementById('searchCards');if(g&&window.currentFiltered)g.innerHTML=window.currentFiltered.map(card).join('');bindCardActions();renderCompareTray()}
function renderCompareTray(){const el=document.getElementById('compareTray');if(!el)return;const a=getCompared();el.innerHTML=a.length?`<div class="compare-tray"><span>${a.length}/3 apartments selected for comparison</span><div><button id="compareNow">Compare selected →</button> <button id="clearCompare" type="button">Clear</button></div></div>`:'';document.getElementById('compareNow')?.addEventListener('click',()=>location.href='compare.html');document.getElementById('clearCompare')?.addEventListener('click',()=>{setCompared([]);document.querySelectorAll('[data-compare]').forEach(c=>c.checked=false);renderCompareTray()})}
const homeCards=document.getElementById('homeCards');if(homeCards)homeCards.innerHTML=LISTINGS.slice(0,6).map(card).join('');
const countEl=document.getElementById('listingTotal');if(countEl)countEl.textContent=LISTINGS.length;
const grid=document.getElementById('searchCards');
if(grid){
 const params=new URLSearchParams(location.search);
 [['district','district'],['maxPrice','maxPrice'],['rooms','rooms']].forEach(([id,key])=>{const el=document.getElementById(id);if(el&&params.has(key))el.value=params.get(key)});
 function apply(){const d=document.getElementById('district').value,p=+document.getElementById('maxPrice').value||Infinity,r=document.getElementById('rooms').value,s=document.getElementById('source').value,a=+document.getElementById('minArea').value||0;let items=LISTINGS.filter(x=>(!d||x.district===d)&&x.price<=p&&(!r||String(x.rooms)===r)&&(!s||x.source===s)&&x.area>=a);const sort=document.getElementById('sort').value;if(sort==='priceAsc')items.sort((a,b)=>a.price-b.price);if(sort==='priceDesc')items.sort((a,b)=>b.price-a.price);if(sort==='areaDesc')items.sort((a,b)=>b.area-a.area);window.currentFiltered=items;grid.innerHTML=items.map(card).join('');document.getElementById('count').textContent=`${items.length} ${items.length===1?'apartment':'apartments'}`;document.getElementById('empty').hidden=items.length!==0;bindCardActions();renderCompareTray()}
 ['district','maxPrice','rooms','source','minArea','sort'].forEach(id=>document.getElementById(id).addEventListener('change',apply));document.getElementById('reset').addEventListener('click',()=>{['district','maxPrice','rooms','source','minArea'].forEach(id=>document.getElementById(id).value='');document.getElementById('sort').value='recommended';apply()});apply();
}
document.getElementById('quickSearch')?.addEventListener('submit',e=>{e.preventDefault();const p=new URLSearchParams();const d=document.getElementById('qDistrict').value,price=document.getElementById('qPrice').value,r=document.getElementById('qRooms').value;if(d)p.set('district',d);if(price)p.set('maxPrice',price);if(r)p.set('rooms',r);location.href='search.html?'+p.toString()});
const root=document.getElementById('detailRoot');
if(root){
 const id=new URLSearchParams(location.search).get('id'),x=LISTINGS.find(v=>v.id===id);
 if(!x)root.innerHTML='<a class="detail-back" href="search.html">← Back to search</a><h2>Apartment not found</h2>';
 else{
  document.title=x.title+' — Aptly';const a=analysis(x),hist=priceHistory(x);
  root.innerHTML=`<a class="detail-back" href="search.html">← Back to apartment search</a><div class="detail-grid"><div><img class="detail-mainimg" src="${x.image}" alt="${x.title}"><div class="detail-description"><h3>About this apartment</h3><p>${x.desc}</p><p>Condition: ${x.condition}. Building type: ${x.building}.</p><p>Documentation: ${x.documents}.</p><p>Furnishing: ${x.furnished}.</p></div><section class="panel listing-analysis" id="price-analysis"><small>APTLY PRICE INTELLIGENCE</small><h2>Price history & analysis</h2><p>Current asking price: <b>${money(x.price)} AZN</b></p><table class="history-table"><thead><tr><th>Month</th><th>Recorded asking price</th></tr></thead><tbody>${hist.map((v,i)=>`<tr><td>${months[i]} 2026</td><td>${money(v)} AZN</td></tr>`).join('')}</tbody></table><div class="analysis-result"><small>COMPARABLE-LISTING ESTIMATE</small><b>${money(a.fair)} AZN</b><p>${a.verdict}. The current asking price is ${Math.abs(a.diff).toFixed(1)}% ${a.diff>=0?'above':'below'} the estimate (${money(a.rate)} AZN/m² × ${x.area} m²). This is a rough comparison, not a formal valuation.</p></div><p class="forecast-note">Historical monthly figures shown here are illustrative demo estimates generated for the prototype; they are not verified archived asking prices. Comparable estimate is calculated from the other current Aptly sample listings.</p></section></div><aside class="detail-panel"><small class="eyebrow">${x.source.toUpperCase()} LISTING</small><h1 class="detail-title">${x.title}</h1><div class="detail-meta">${x.areaName} · Baku · ${x.building}</div><div class="detail-price">${money(x.price)} AZN</div><div class="facts"><div class="fact"><small>Rooms</small><b>${x.rooms}</b></div><div class="fact"><small>Area</small><b>${x.area} m²</b></div><div class="fact"><small>Floor</small><b>${x.floor}</b></div><div class="fact"><small>Price / m²</small><b>${sqm(x)} AZN</b></div><div class="fact"><small>Renovation</small><b>${x.condition}</b></div><div class="fact"><small>Listing source</small><b>${x.source}</b></div></div><button class="small-action" data-save="${x.id}">${getSaved().includes(x.id)?'♥ Saved':'♡ Add to favorites'}</button><p><b>Last source update:</b> ${x.updated}</p><a class="source-action" href="${x.url}" target="_blank" rel="noopener">Check original listing ↗</a><p class="source-disclaimer">Aptly internal details page. Price and availability may have changed. Verify with advertiser.</p></aside></div>`;
  bindCardActions(root);
 }
}
const hamb=document.getElementById('hamb'),links=document.getElementById('links');hamb?.addEventListener('click',()=>{links.classList.toggle('open');hamb.textContent=links.classList.contains('open')?'×':'☰'});
