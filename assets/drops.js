// Drop finder: which Pokémon drop an item, how often, and where to find them.
{
const $=i=>document.getElementById(i),{esc,one}=BTB;let D=[],by={},I={},all=false;
const spot=p=>p.w.filter(w=>!w[4]).sort((a,b)=>b[2]-a[2])[0]||[...p.w].sort((a,b)=>b[2]-a[2])[0];
const pct=v=>(v>=10?Math.round(v):v>=1?v.toFixed(1):v.toFixed(2))+'%';
function draw(){
  const q=$('dq').value.trim().toLowerCase(),o=$('dr');const N=Object.keys(I).sort();
  if(!q){o.innerHTML='';$('dn').textContent=`${N.length} different items drop from Pokémon here.`;history.replaceState(null,'',location.pathname);return}
  const hit=N.find(n=>n.toLowerCase()===q),near=N.filter(n=>n.toLowerCase().includes(q));const n=hit||(near.length===1?near[0]:null);
  if(!n){$('dn').textContent=near.length?`${near.length} items match. Pick one.`:'No Pokémon drops that.';o.innerHTML=`<div class="mates">${near.slice(0,40).map(x=>`<button class="mini" data-item="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;return}
  history.replaceState(null,'',location.pathname+'?item='+encodeURIComponent(n).replace(/%20/g,'+'));
  let R=I[n].map(([p,c,a,b])=>{const w=spot(p);return{p,c,a,b,w,s:c*(a+b)/2*(w?w[2]:0)}});
  if($('dw').checked)R=R.filter(r=>r.w);R.sort($('ds').value==='best'?(x,y)=>y.c-x.c||y.s-x.s:(x,y)=>y.s-x.s||y.c-x.c);const S=all?R:R.slice(0,20);
  $('dn').textContent=R.length?`${R.length} Pokémon drop${R.length===1?'s':''} ${n}`:`${n} only drops from Pokémon that aren’t wild here`;
  o.innerHTML=R.length?`<table class="stack"><thead><tr><th>Pokémon</th><th>Best place</th><th class="num">Chance to drop</th></tr></thead><tbody>${S.map(({p,c,a,b,w})=>`<tr><td data-l="Pokémon"><a href="pokedex#${esc(p.id)}">${esc(p.name)}</a>${p.k?` <small>${esc(p.k)}</small>`:''}</td><td data-l="Best place">${w?`${esc(w[0])}, ${one(w[2])}${w[3]?`, ${esc(w[3].toLowerCase())} only`:''}${w[4]?`<br><small>${esc(w[4])}</small>`:''}`:'Not wild here'}</td><td data-l="Chance" class="num">${pct(c)}${b>1?`<br><small>${a===b?a:`${a} to ${b}`} at once</small>`:''}</td></tr>`).join('')}</tbody></table>${R.length>S.length?`<p><button id="dm" class="quiet">Show all ${R.length}</button></p>`:''}`:'';
  if($('dm'))$('dm').onclick=()=>{all=true;draw()};
}
const pick=n=>{$('dq').value=n;all=false;draw();$('find-drop').scrollIntoView()};
Promise.all(['pokedex','drops'].map(f=>fetch(`data/${f}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}))).then(([d,x])=>{
  D=d;d.forEach(p=>by[p.id]=p);for(const k in x)for(const[n,c,a,b]of x[k])(I[n]||=[]).push([by[k],c,a,b]);
  $('items').innerHTML=Object.keys(I).sort().map(n=>`<option value="${esc(n)}">`).join('');
  const q=new URLSearchParams(location.search).get('item');if(q)$('dq').value=q;draw();
}).catch(()=>{$('dn').textContent='The drop data didn’t load. Refresh the page to try again.'});
for(const i of['dq','ds','dw'])$(i).addEventListener('input',()=>{all=false;if(D.length)draw()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-item]');if(b&&D.length)pick(b.dataset.item)});
}
