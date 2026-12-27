// Hunt planner: what spawns at one spot, and the best places for a list of targets.
{
const $=i=>document.getElementById(i),{esc,one}=BTB;
const KINDS={legend:p=>/^(legendary|mythical)$/.test(p.k),ub:p=>/^(ultra beast|paradox)$/.test(p.k),alpha:p=>p.a};
let D=[],by={},all=false,AR=[];const scene=a=>`<i class="scene" style="--a:${AR.indexOf(a)}"></i>`;
const link=p=>`<a href="pokedex#${esc(p.id)}">${esc(p.name)}</a>`;
const fits=(w,time,how)=>(!w[3]||!time||w[3]===time)&&(!how||w[1]===how);
const btn=p=>`<button class="mini" data-hunt="${esc(p.id)}" aria-pressed="${BTB.hunt.has(p.id)}">${BTB.hunt.has(p.id)?'On my list':'Add to list'}</button>`;
function here(){
  const pl=$('hp').value,t=$('ht').value,h=$('hh').value,k=$('hk').value,sp=$('hs').checked,un=$('hc').checked,R=[];
  for(const p of D){
    if(un&&BTB.caught.has(p.id)||k&&!KINDS[k](p))continue;
    const W=p.w.filter(w=>w[0]===pl&&fits(w,t,h));
    const plain=W.filter(w=>!w[4]).sort((a,b)=>b[2]-a[2])[0],spec=sp?W.filter(w=>w[4]).sort((a,b)=>b[2]-a[2])[0]:null;
    const w=plain&&(!spec||plain[2]>=spec[2])?plain:spec;if(w)R.push([p,w]);
  }
  R.sort((a,b)=>b[1][2]-a[1][2]);const L=all?R:R.slice(0,25);
  $('hv').style.setProperty('--a',AR.indexOf(pl));
  $('hn').textContent=R.length?`${R.length} Pokémon can appear`:'Nothing matches';
  $('hr').innerHTML=R.length?`<table class="stack"><thead><tr><th>Pokémon</th><th>How</th><th class="num">Chance per spawn</th><th></th></tr></thead><tbody>${L.map(([p,w])=>`<tr><td data-l="Pokémon"><b>${link(p)}</b>${BTB.caught.has(p.id)?' <small>caught</small>':''}</td><td data-l="How">${esc([w[1],w[3]&&w[3]+' only',w[4]].filter(Boolean).join(' · '))}</td><td data-l="Chance" class="num">${one(w[2])}</td><td class="num" data-l="List">${btn(p)}</td></tr>`).join('')}</tbody></table>${R.length>L.length?`<p><button id="hm" class="quiet">Show all ${R.length}</button></p>`:''}`:'<p>Change the time, turn on special spots, or pick another place.</p>';
  const m=$('hm');if(m)m.onclick=()=>{all=true;here()};
}
function mine(){
  const L=[...BTB.hunt].map(i=>by[i]).filter(Boolean),sp=$('ls').checked;
  $('ll').innerHTML=L.map(p=>`<li>${link(p)}<button class="mini" data-hunt="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">Remove</button></li>`).join('');
  $('lc').hidden=!L.length;
  if(!L.length){$('lr').innerHTML='<p>Your list is empty. Add a Pokémon above and the best places appear here.</p>';return}
  const P={},no=[];
  for(const p of L){
    let any=false;const best={};
    for(const w of p.w){any=true;if(w[4]&&!sp)continue;if(!best[w[0]]||w[2]>best[w[0]][2])best[w[0]]=w}
    if(!any)no.push(p);
    for(const k in best)(P[k]||=[]).push([p,best[k]]);
  }
  // Build a route: each stop is the place closest to the best odds for the most targets still left.
  const top=new Map();for(const v of Object.values(P))for(const[p,w]of v)top.set(p,Math.max(top.get(p)||0,w[2]));
  const left=new Set(top.keys()),R=[];
  while(left.size&&R.length<20){
    let win=null,hi=0;
    for(const k in P){const s=P[k].reduce((t,[p,w])=>t+(left.has(p)&&w[2]>=top.get(p)/3?w[2]/top.get(p):0),0);if(s>hi+1e-9){hi=s;win=k}}
    const v=P[win].filter(([p,w])=>left.has(p)&&w[2]>=top.get(p)/3).sort((a,b)=>b[1][2]-a[1][2]);v.forEach(x=>left.delete(x[0]));R.push([win,v]);
  }
  const lone=L.filter(p=>p.w.length&&!Object.values(P).some(v=>v.some(x=>x[0]===p)));
  $('lr').innerHTML=(R.length?`<ol class="route">${R.map(([k,v])=>`<li>${scene(k)}<b>${esc(k)}</b><ul>${v.map(([p,w])=>`<li>${link(p)} ${one(w[2])}<small>${esc([w[1],w[3]&&w[3]+' only',w[4]].filter(Boolean).join(' · '))}</small></li>`).join('')}</ul></li>`).join('')}</ol>`:'')
   +(lone.length?`<p style="margin-top:16px">Only in special spots: ${lone.map(link).join(', ')}. Turn on special spots to see where.</p>`:'')
   +(no.length?`<p style="margin-top:16px">Never wild here: ${no.map(p=>link(p)+(p.pre?` (evolve ${esc(by[p.pre].name)})`:p.f.length?` (restore from ${esc(p.f[0])})`:'')).join(', ')}.</p>`:'');
}
function next(){
  const P={};
  for(const p of D){if(BTB.caught.has(p.id))continue;const b={};for(const w of p.w)if(!w[4]&&w[1]==='Land'&&w[2]>=.1&&(!b[w[0]]||w[2]>b[w[0]]))b[w[0]]=w[2];for(const k in b)(P[k]||=[]).push([p,b[k]])}
  const R=Object.entries(P).sort((a,b)=>b[1].length-a[1].length).slice(0,6);
  $('nx').innerHTML=R.length?R.map(([k,v])=>`<li><button class="quiet pic" data-go="${esc(k)}">${scene(k)}${esc(k)}</button><span><b>${v.length} you’re missing</b>${v.sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>esc(x[0].name)).join(', ')}</span></li>`).join(''):'<li>You’ve caught everything with fair odds. Go after the rare ones.</li>';
}
const draw=()=>{here();mine();next()};
fetch('data/pokedex.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  D=d;d.forEach(p=>by[p.id]=p);
  AR=[...new Set(d.flatMap(p=>p.w.map(w=>w[0])))].sort();$('hp').innerHTML=AR.map(x=>`<option>${esc(x)}</option>`).join('');
  $('hp').value='Plains';$('names').innerHTML=d.map(p=>`<option value="${esc(p.name)}">`).join('');
  const q=new URLSearchParams(location.search).get('place');if(q){$('hp').value=q;if(!$('hp').value)$('hp').value='Plains'}
  draw();
}).catch(()=>{$('hn').textContent='The spawn data didn’t load. Refresh the page to try again.'});
for(const i of['hp','ht','hh','hk','hs','hc'])$(i).addEventListener('input',()=>{all=false;here()});
$('ls').addEventListener('input',mine);addEventListener('btb',()=>D.length&&draw());
document.addEventListener('click',e=>{const b=e.target.closest('[data-hunt]'),g=e.target.closest('[data-go]');if(b)BTB.flip('hunt',b.dataset.hunt);if(g){$('hp').value=g.dataset.go;all=false;here();$('here').scrollIntoView()}});
$('la').addEventListener('submit',e=>{e.preventDefault();const v=$('ln').value.trim().toLowerCase(),p=D.find(p=>p.name.toLowerCase()===v)||(v&&D.find(p=>p.name.toLowerCase().startsWith(v)));$('lm').textContent=p?`${p.name} is on your list.`:'No Pokémon has that name.';if(p){BTB.flip('hunt',p.id,true);$('ln').value=''}});
$('lc').onclick=()=>{BTB.hunt.clear();BTB.save('hunt')};
}
