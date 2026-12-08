
const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(n));
const favorites=()=>JSON.parse(localStorage.getItem('aptlyFavorites')||'[]');
const comparisons=()=>JSON.parse(sessionStorage.getItem('aptlyCompare')||'[]');
function sampleBenchmark(arr){return arr.length?arr.reduce((s,x)=>s+x.price,0)/arr.reduce((s,x)=>s+x.area,0):0}
function runDashboard(){
 if(!document.getElementById('dashCount'))return;
 const avg=LISTINGS.reduce((s,x)=>s+x.price,0)/LISTINGS.length,sqm=sampleBenchmark(LISTINGS);
 document.getElementById('dashCount').textContent=LISTINGS.length;
 document.getElementById('dashAvg').textContent=fmt(avg)+' AZN';
 document.getElementById('dashSqm').textContent=fmt(sqm)+' AZN';
 const series=[2180,2210,2195,2250,2280,2310,2340],next=series[6]+(series[6]-series[0])/6;
 document.getElementById('forecastValue').textContent=fmt(next)+' AZN/m²';
 document.getElementById('forecastChange').textContent=((next/series[6]-1)*100).toFixed(1)+'% indicative change vs latest index';
 const c=document.getElementById('marketChart'),ctx=c.getContext('2d'),w=c.width,h=c.height,pad=45,min=Math.min(...series)-80,max=Math.max(...series)+80;
 ctx.clearRect(0,0,w,h);ctx.strokeStyle='#e5eee8';ctx.lineWidth=1;
 for(let i=0;i<4;i++){let y=pad+i*(h-2*pad)/3;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-pad,y);ctx.stroke()}
 ctx.strokeStyle='#729f84';ctx.lineWidth=4;ctx.beginPath();
 series.forEach((v,i)=>{let x=pad+i*(w-2*pad)/(series.length-1),y=h-pad-(v-min)/(max-min)*(h-2*pad);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();
 ctx.fillStyle='#183748';ctx.font='14px DM Sans';['May','Jun','Jul','Aug','Sep','Oct','Nov'].forEach((m,i)=>ctx.fillText(m,pad+i*(w-2*pad)/6,h-12));
 const districts=[...new Set(LISTINGS.map(x=>x.district))],el=document.getElementById('districtBenchmarks');
 el.innerHTML=districts.map(d=>{let a=LISTINGS.filter(x=>x.district===d),v=sampleBenchmark(a);return `<div style="margin:13px 0"><div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:6px"><b>${d}</b><span>${fmt(v)} AZN/m²</span></div><div style="height:8px;background:#edf2ee;border-radius:5px"><div style="height:8px;width:${Math.min(100,v/4000*100)}%;background:#8eb8a3;border-radius:5px"></div></div></div>`}).join('');
 document.getElementById('analyseBtn').addEventListener('click',()=>{
  const price=+document.getElementById('askPrice').value,area=+document.getElementById('askArea').value,d=document.getElementById('askDistrict').value;
  const arr=LISTINGS.filter(x=>!d||x.district===d),rate=sampleBenchmark(arr),fair=rate*area,diff=(price/fair-1)*100;
  document.getElementById('analysisOutput').innerHTML=`<small>COMPARABLE SAMPLE ESTIMATE</small><b>${fmt(fair)} AZN</b><p>Entered asking price: ${fmt(price)} AZN (${fmt(price/area)} AZN/m²). Sample benchmark: ${fmt(rate)} AZN/m². Asking price is ${Math.abs(diff).toFixed(1)}% ${diff>=0?'above':'below'} the sample estimate.</p><p>This is a rough comparison of current advertised listings, not a professional valuation. District, building age, exact location, floor, documents and renovation quality can materially affect value.</p>`;
 });
 document.getElementById('analyseBtn').click();
}
function runFavorites(){
 const root=document.getElementById('favoriteCards');if(!root)return;
 const arr=LISTINGS.filter(x=>favorites().includes(x.id));
 document.getElementById('favoriteEmpty').hidden=arr.length!==0;
 root.innerHTML=arr.map(x=>`<article class="property"><a class="property-photo" href="details.html?id=${encodeURIComponent(x.id)}"><img src="${x.image}" alt="${x.title}"><span class="source-pill">${x.source}</span></a><div class="pbody"><small>${x.district.toUpperCase()}</small><h3><a href="details.html?id=${encodeURIComponent(x.id)}">${x.title}</a></h3><div class="price">${fmt(x.price)} <span>AZN</span></div><div class="sqm">${fmt(x.price/x.area)} AZN / m²</div><button class="small-action saved" data-remove="${x.id}">Remove from favorites</button></div></article>`).join('');
 root.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem('aptlyFavorites',JSON.stringify(favorites().filter(id=>id!==b.dataset.remove)));runFavorites()}));
}
function runCompare(){
 const root=document.getElementById('comparisonRoot');if(!root)return;
 const arr=LISTINGS.filter(x=>comparisons().includes(x.id));
 if(!arr.length){root.innerHTML='<div class="favorite-empty"><h2>No apartments selected</h2><p>Go to Find apartments and select up to three homes to compare.</p><a class="btn primary" href="search.html">Choose apartments</a></div>';return}
 const fields=[['Asking price',x=>fmt(x.price)+' AZN'],['District',x=>x.district],['Area',x=>x.area+' m²'],['Rooms',x=>x.rooms],['Floor',x=>x.floor],['Building',x=>x.building],['Renovation',x=>x.condition],['Documents',x=>x.documents],['Furnishing',x=>x.furnished],['Price / m²',x=>fmt(x.price/x.area)+' AZN'],['Source',x=>x.source],['Last checked',x=>x.updated]];
 root.innerHTML=`<table class="compare-table"><thead><tr><th>Feature</th>${arr.map(x=>`<th><a href="details.html?id=${x.id}">${x.title}</a><br><img src="${x.image}" style="width:100%;max-width:150px;height:90px;object-fit:cover;border-radius:5px;margin-top:8px"></th>`).join('')}</tr></thead><tbody>${fields.map(([name,fn])=>`<tr><th>${name}</th>${arr.map(x=>`<td>${fn(x)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="notice">Comparison is based on the listing details supplied in Aptly. Missing or unverified source information is shown as stated in the listing.</p><button class="action-button" id="clearCompared">Clear comparison</button>`;
 document.getElementById('clearCompared').addEventListener('click',()=>{sessionStorage.setItem('aptlyCompare','[]');runCompare()});
}
runDashboard();runFavorites();runCompare();
