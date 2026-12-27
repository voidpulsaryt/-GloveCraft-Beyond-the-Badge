// Pokédex: loads data/pokedex.json and draws the list, filters and details.
{
const C={normal:'#77756a',fire:'#c9501b',water:'#2f6fd0',electric:'#9a7400',grass:'#3f8a2f',ice:'#25808c',fighting:'#b02a27',poison:'#8a368a',ground:'#94702c',flying:'#6a5fc4',psychic:'#cf3767',bug:'#6c7a10',rock:'#83712a',ghost:'#64507f',dragon:'#5a2fe0',dark:'#54443a',steel:'#62627c',fairy:'#b84f78'};
const RAR=['Common','Uncommon','Rare','Ultra-rare'],ST=['HP','Attack','Defence','Sp. Atk','Sp. Def','Speed'];
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const cap=s=>s.replace(/\b\w/g,c=>c.toUpperCase());
const pct=v=>(v>=1?v.toFixed(1):v>=.01?v.toFixed(2):v>=.0001?v.toFixed(4):v.toFixed(6))+'%';
const one=v=>{const n=100/v;if(n<1.5)return'most spawns there';const d=10**Math.max(0,Math.floor(Math.log10(n))-1);return'1 in '+(Math.round(n/d)*d).toLocaleString('en-US')};
const TI=Object.keys(C);let AR=[];const scene=(a,c='')=>AR.includes(a)?`<i class="scene ${c}" style="--a:${AR.indexOf(a)}"></i>`:`<i class="scene none ${c}"></i>`;
const types=t=>t.map(x=>`<span class="ty" style="--c:${C[x]||'#666'};--t:${TI.indexOf(x)}">${esc(x)}</span>`).join(' ');
let D=[],by={},shown=60;const caught={has:i=>BTB.caught.has(i),get size(){return BTB.caught.size}};
// attacker: [strong against, weak against, no effect on]
const EFF={normal:['','rock steel','ghost'],fire:['grass ice bug steel','fire water rock dragon',''],water:['fire ground rock','water grass dragon',''],electric:['water flying','electric grass dragon','ground'],grass:['water ground rock','fire grass poison flying bug dragon steel',''],ice:['grass ground flying dragon','fire water ice steel',''],fighting:['normal ice rock dark steel','poison flying psychic bug fairy','ghost'],poison:['grass fairy','poison ground rock ghost','steel'],ground:['fire electric poison rock steel','grass bug','flying'],flying:['grass fighting bug','electric rock steel',''],psychic:['fighting poison','psychic steel','dark'],bug:['grass psychic dark','fire fighting poison flying ghost steel fairy',''],rock:['fire ice flying bug','fighting ground steel',''],ghost:['psychic ghost','dark','normal'],dragon:['dragon','steel','fairy'],dark:['psychic ghost','fighting dark fairy',''],steel:['ice rock fairy','fire water electric steel',''],fairy:['fighting dragon dark','fire poison steel','']};
const hits=t=>{const o={};for(const a in EFF){let m=1;for(const d of t){const[s,w,n]=EFF[a].map(x=>x.split(' '));m*=n.includes(d)?0:s.includes(d)?2:w.includes(d)?.5:1}if(m!==1)(o[m]||=[]).push(a)}return[[4,'Takes 4×'],[2,'Takes 2×'],[.5,'Takes half'],[.25,'Takes a quarter'],[0,'Immune to']].filter(([k])=>o[k]).map(([k,l])=>`<p><b>${l}</b> ${types(o[k])}</p>`).join('')};
const rar=p=>p.r==null?(p.f.length?'Fossil or lab':p.pre?'Evolve only':'Not in the wild'):RAR[p.r];
const at=(p,pl)=>pl?p.w.filter(w=>w[0]===pl).sort((a,b)=>b[2]-a[2])[0]:p.w[0];
const starters=new Set('bulbasaur charmander squirtle chikorita cyndaquil totodile treecko torchic mudkip turtwig chimchar piplup snivy tepig oshawott chespin fennekin froakie rowlet litten popplio grookey scorbunny sobble sprigatito fuecoco quaxly'.split(' '));
const GROUP={legend:p=>p.k==='legendary'||p.k==='mythical',ub:p=>p.k==='ultra beast'||p.k==='paradox',starter:p=>starters.has(p.id),fossil:p=>p.f.length,evolve:p=>!p.w.length&&p.pre,alpha:p=>p.a,none:p=>!p.w.length&&!p.pre&&!p.f.length,caught:p=>caught.has(p.id),missing:p=>!caught.has(p.id)};
function list(){
  const q=$('q').value.trim().toLowerCase(),t=$('type').value,g=$('gen').value,k=$('group').value,pl=$('place').value,r=$('rarity').value,s=$('sort').value;
  const L=D.filter(p=>(!q||p.name.toLowerCase().includes(q)||String(p.n)===q.replace(/^#?0*/,''))&&(!t||p.t.includes(t))&&(!g||p.g==g)&&(!k||GROUP[k](p))&&(!pl||at(p,pl))&&(!r||p.r==r));
  const ch=p=>at(p,pl)?.[2]??-1;
  if(s==='name')L.sort((a,b)=>a.name.localeCompare(b.name));
  if(s==='easy')L.sort((a,b)=>ch(b)-ch(a));
  if(s==='hard')L.sort((a,b)=>(ch(a)<0)-(ch(b)<0)||ch(a)-ch(b));
  if(s==='stats')L.sort((a,b)=>b.s.reduce((x,y)=>x+y)-a.s.reduce((x,y)=>x+y));
  $('count').textContent=`${L.length.toLocaleString('en-US')} Pokémon${caught.size?`, ${caught.size} marked as caught`:''}`;
  $('dex').innerHTML=L.slice(0,shown).map(p=>{const w=at(p,pl);return`<button class="mon" data-id="${esc(p.id)}" style="--c:${C[p.t[0]]||'#666'}">${scene(w&&w[0])}<i>${p.n>1025?'New':'#'+String(p.n).padStart(4,'0')}${caught.has(p.id)?' · caught':''}</i><b>${esc(p.name)}</b><span>${types(p.t)}</span><em>${w?`${esc(w[0])}${w[1]!=='Land'?`, ${esc(w[1].toLowerCase())}`:''}<br>${one(w[2])}${w[4]?`<br>${esc(w[4])}`:''}`:esc(p.f.length?'From '+p.f[0]:p.pre?'Evolves from '+by[p.pre].name:'Not found in the wild')}</em></button>`}).join('')||'<p>No Pokémon match those filters. Clear one and try again.</p>';
  $('more').hidden=L.length<=shown;
}
// breeding, drops and moves load the first time a card opens
let more=null;const extra=()=>more||=Promise.all(['breed','drops','moves'].map(f=>fetch(`data/${f}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}))).catch(e=>{more=null;throw e});
const EG={amorphous:'Amorphous',bug:'Bug',ditto:'Ditto',dragon:'Dragon',fairy:'Fairy',field:'Field',flying:'Flying',grass:'Grass',human_like:'Human-Like',mineral:'Mineral',monster:'Monster',undiscovered:'Undiscovered',water_1:'Water 1',water_2:'Water 2',water_3:'Water 3'};
const mins=m=>`${Number.isInteger(m)?m:m.toFixed(1)} minutes`,pc=v=>(v>=10?Math.round(v):v>=1?v.toFixed(1):v.toFixed(2))+'%';
async function fill(p){
  let x;try{x=await extra()}catch{const e=$('xt');if(e)e.innerHTML='<p>Drops and moves didn’t load. Close this and try again.</p>';return}
  const e=$('xt');if(!e||e.dataset.of!==p.id)return;const b=x[0][p.id],d=x[1][p.id]||[],M=x[2].m,l=(x[2].l[p.id]||[]).filter(v=>M[v[1]]),no=b.g.includes('undiscovered');
  e.innerHTML=`<h3>What it drops</h3>${d.length?`<ul class="dr">${d.map(([n,c,a,z])=>`<li><a href="drops?item=${encodeURIComponent(n).replace(/%20/g,'+')}">${esc(n)}</a>${z>1?` <small>${a===z?a:`${a} to ${z}`}</small>`:''}<b>${pc(c)}</b></li>`).join('')}</ul><p><small>The chance each time you beat a wild one.</small></p>`:'<p>Nothing.</p>'}
  <h3>Breeding</h3><dl><dt>Egg groups</dt><dd>${no?'None. It can’t breed':b.g.map(g=>EG[g]||g).join(' and ')}</dd><dt>Gender</dt><dd>${b.f<0?'None':b.f===0?'Always male':b.f===100?'Always female':`${b.f}% female`}</dd>${no||p.id==='ditto'?'':`<dt>Egg hatches</dt><dd>${esc(by[b.b].name)}, in ${mins(x[0][b.b].c/2)}</dd>`}</dl>${no?'':`<p><a class="btn quiet" href="breeding?a=${esc(p.id)}">See who it can breed with</a></p>`}
  <h3>Training</h3><dl><dt>Abilities</dt><dd>${[...b.a.map(esc),...b.h.filter(h=>!b.a.includes(h)).map(h=>esc(h)+' (hidden)')].join('<br>')}</dd><dt>Catch rate</dt><dd>${b.k} of 255</dd>${b.v.length?`<dt>EVs for beating it</dt><dd>${b.v.map(([s,n])=>`${n} ${esc(s)}`).join(', ')}</dd>`:''}</dl>
  ${l.length?`<details><summary>Moves it learns</summary><ul class="dr">${l.map(([n,k])=>`<li><small class="lv">${n<=0?'Evolving':n===1?'Start':'Level '+n}</small><span>${esc(M[k][0])}</span> ${types([M[k][1]])}<b>${M[k][3]||''}</b></li>`).join('')}</ul><p><small>The number is the move’s power.</small></p></details>`:''}`;
}
function open(id){
  const p=by[id];if(!p)return;const link=i=>`<a href="#${esc(i)}">${esc(by[i].name)}</a>`;
  const chain=[p.pre?`Evolves from ${link(p.pre)}.`:'',...p.ev.map(e=>`Evolves into ${link(e[0])}${e[1]?` (${esc(e[1])})`:''}.`)].filter(Boolean).join('<br>');
  $('card').innerHTML=`<div class="top" style="--c:${C[p.t[0]]||'#666'}"><form method="dialog"><button aria-label="Close">Close</button></form><i>${p.n>1025?'New to this server':'#'+String(p.n).padStart(4,'0')+' · Generation '+p.g}</i><h2>${esc(p.name)}</h2><p>${types(p.t)}</p></div>${p.w.length?`<div class="sc">${scene(p.w[0][0],'wide')}<b>${esc(p.w[0][0])}</b></div>`:''}
  <div class="in"><div class="acts"><button id="got" class="quiet">${caught.has(p.id)?'Caught. Undo':'Mark as caught'}</button>${p.w.length?`<button id="want" class="quiet">${BTB.hunt.has(p.id)?'On your hunt list. Remove':'Add to hunt list'}</button>`:''}<button class="quiet" data-copy="${esc(location.origin+location.pathname+'#'+p.id)}">Copy link</button></div>
  <dl><dt>Rarity</dt><dd>${esc(rar(p))}${p.k?', '+esc(p.k):''}</dd>${p.lv?`<dt>Wild level</dt><dd>${p.lv[0]===p.lv[1]?p.lv[0]:p.lv.join(' to ')}</dd>`:''}${p.f.length?`<dt>Restore from</dt><dd>${p.f.map(esc).join('<br>')}</dd>`:''}${p.a?'<dt>Alpha</dt><dd>Can appear as a stronger alpha</dd>':''}</dl>${chain?`<p>${chain}</p>`:''}
  <h3>Where to find it</h3>${p.w.length?`<table class="stack"><thead><tr><th>Place</th><th>How</th><th class="num">Chance</th></tr></thead><tbody>${p.w.slice(0,14).map(w=>`<tr><td data-l="Place"><b>${esc(w[0])}</b></td><td data-l="How">${esc([w[1],w[3]&&w[3]+' only',w[4]].filter(Boolean).join(' · '))}</td><td data-l="Chance" class="num">${pct(w[2])}<br><small>${one(w[2])}</small></td></tr>`).join('')}</tbody></table>${p.w.length>14?`<p class="lead">Plus ${p.w.length-14} more spots with lower odds.</p>`:''}`:`<p>${p.pre?'It doesn’t appear in the wild. Evolve '+link(p.pre)+' to get one.':p.f.length?'It doesn’t appear in the wild. Restore it with the item above.':'It doesn’t appear in the wild on this server right now.'}</p>`}
  <h3>In battle</h3><div class="mt">${hits(p.t)}</div><h3>Base stats</h3><div class="st">${p.s.map((v,i)=>`<span>${ST[i]}</span><u><s style="width:${Math.min(100,v/1.8)}%"></s></u><b>${v}</b>`).join('')}</div><div id="xt" data-of="${esc(p.id)}"><p>Loading drops and moves.</p></div></div>`;fill(p);
  $('got').onclick=()=>{BTB.flip('caught',p.id);open(id)};if($('want'))$('want').onclick=()=>{BTB.flip('hunt',p.id);open(id)};
  if(!$('card').open)$('card').showModal();$('card').scrollTop=0;
}
const route=()=>{const h=decodeURIComponent(location.hash.slice(1));if(by[h])open(h);else if($('card').open)$('card').close()};
fetch('data/pokedex.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  D=d;d.forEach(p=>by[p.id]=p);AR=[...new Set(d.flatMap(p=>p.w.map(w=>w[0])))].sort();
  $('type').innerHTML+=Object.keys(C).map(t=>`<option value="${t}">${cap(t)}</option>`).join('');
  $('place').innerHTML+=[...new Set(d.flatMap(p=>p.w.map(w=>w[0])))].sort().map(x=>`<option>${esc(x)}</option>`).join('');
  const P=new URLSearchParams(location.search);for(const k of['type','gen','group','place','rarity','sort'])if(P.get(k))$(k).value=P.get(k);
  list();route();
}).catch(()=>{$('count').textContent='The Pokédex didn’t load. Refresh the page to try again.'});
for(const i of['q','type','gen','group','place','rarity','sort'])$(i).addEventListener('input',()=>{shown=60;if(i==='place'&&$('place').value&&$('sort').value==='n')$('sort').value='easy';list()});
const fb=$('fb'),fbox=fb.parentElement;fb.onclick=()=>{const o=fbox.classList.toggle('open');fb.setAttribute('aria-expanded',o);fb.textContent=o?'Hide filters':'Filters and sorting'};
$('clear').onclick=()=>{for(const i of['q','type','gen','group','place','rarity'])$(i).value='';$('sort').value='n';shown=60;list()};
$('more').onclick=()=>{shown+=120;list()};
$('dex').onclick=e=>{const b=e.target.closest('.mon');if(b)location.hash=b.dataset.id};
$('card').addEventListener('close',()=>history.replaceState(null,'',location.pathname+location.search));
$('card').onclick=e=>{if(e.target===$('card'))$('card').close()};
addEventListener('hashchange',route);addEventListener('btb',()=>D.length&&list());
}
