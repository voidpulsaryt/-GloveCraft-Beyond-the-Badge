// Shop search: what players sell, buy and look for, straight from the Market Square.
{
const $=i=>document.getElementById(i),{esc}=BTB,n=v=>v.toLocaleString('en-US');let D=null,all=false;
const names=g=>g.map(([t,c])=>`${esc(t)}${c>1?` <small>x${c}</small>`:''}`).join(' and '),count=g=>g.length===1?g[0][1]:1,price=v=>v?esc(BTB.coins(v)):'Free';
const each=t=>t[1]==='swap'?Infinity:t[3]/count(t[2]);
function draw(){
  if(!D)return;const q=$('sq').value.trim().toLowerCase(),k=$('sk').value,o=$('so2');const has=g=>g.some(x=>x[0].toLowerCase().includes(q));history.replaceState(null,'',location.pathname+(q?'?q='+encodeURIComponent($('sq').value.trim()):'')+location.hash);
  let L=D.trades.filter(t=>(k==='all'||(k==='sell'?t[1]!=='buy':t[1]==='buy'))&&(!q||has(t[2])||(t[5]&&has(t[5]))||(D.shops[t[0]]?.name+' '+(D.shops[t[0]]?.owner||'')).toLowerCase().includes(q)));
  const s=$('ss').value;L.sort((a,b)=>(D.shops[a[0]]?.closed?1:0)-(D.shops[b[0]]?.closed?1:0)||(s==='price'?(k==='buy'?each(b)-each(a):each(a)-each(b)):0)||(a[2][0]?.[0]||'').localeCompare(b[2][0]?.[0]||'')||each(a)-each(b));
  $('sn').textContent=!D.trades.length?'No shop has anything in stock right now.':L.length?`${n(L.length)} offer${L.length===1?'':'s'}`:'No shop has that right now.';const S=all?L:L.slice(0,40);
  o.innerHTML=(S.length?`<table class="stack"><thead><tr><th>Item</th><th>Price</th><th>Shop</th><th class="num">Stock</th></tr></thead><tbody>${S.map(t=>{const h=D.shops[t[0]]||{},c=count(t[2]);return`<tr><td data-l="Item"><b>${names(t[2])}</b>${t[1]==='buy'?'<br><small>This shop buys it</small>':''}</td><td data-l="Price">${t[1]==='swap'?'Swap for '+names(t[5]||[]):price(t[3])}${c>1&&t[1]!=='swap'&&t[3]?`<br><small>${esc(BTB.coins(Math.round(t[3]/c))==='none'?'under 1 copper':BTB.coins(Math.round(t[3]/c)))} each</small>`:''}</td><td data-l="Shop">${esc(h.name||'')}${h.owner?`<br><small>${esc(h.owner)}</small>`:''}${h.closed?'<br><small>Closed right now</small>':h.sale?`<br><small>${h.sale}% off today</small>`:''}</td><td data-l="Left" class="num">${n(t[4])} left</td></tr>`}).join('')}</tbody></table>`:'')+(L.length>S.length?`<p><button id="sm2" class="quiet">Show all ${n(L.length)}</button></p>`:'');
  if($('sm2'))$('sm2').onclick=()=>{all=true;draw()};
}
function rest(){
  $('sl').innerHTML=D.shops.length?`<ul class="feed shoplist">${D.shops.map(s=>`<li><span><b>${esc(s.name)}</b>${s.best?' <em>Shop of the week</em>':''}${s.owner?` by ${esc(s.owner)}`:''}<small>${[s.closed?'Closed right now':'Open',s.sale&&s.sale+'% off today',s.rating,`${n(s.visits)} visitor${s.visits===1?'':'s'} this week`].filter(Boolean).map(x=>esc(x)).join(' · ')}</small></span></li>`).join('')}</ul>`:'<p>Nobody has rented a plot yet. The first shop gets every customer. Type <code>/market</code> to look around.</p>';
  $('sw').innerHTML=D.wanted.length?`<table class="stack"><thead><tr><th>Wanted</th><th class="num">How many</th><th>Pays for each</th><th>Buyer</th></tr></thead><tbody>${[...D.wanted].sort((a,b)=>b[2]*b[1]-a[2]*a[1]).map(w=>`<tr><td data-l="Wanted"><b>${esc(w[0])}</b></td><td data-l="How many" class="num">${n(w[1])}</td><td data-l="Pays for each">${price(w[2])}</td><td data-l="Buyer">${esc(w[3]||'Somebody')}</td></tr>`).join('')}</tbody></table>`:'<p>Nobody is looking for anything right now.</p>';
  $('sitems').innerHTML=[...new Set(D.trades.flatMap(t=>t[2].map(x=>x[0])))].sort().map(x=>`<option value="${esc(x)}">`).join('');
}
async function load(){try{const r=await fetch('api/shops');if(!r.ok)throw r.status;const d=await r.json();if(!d.shops)throw 503;D=d;draw();rest()}catch(e){if(!D){$('sn').textContent=e===404?'Shop search starts once the server has the newest Badge Link.':'The server isn’t answering right now. This comes back by itself.';$('sl').innerHTML=$('sw').innerHTML='<p>Nothing to show yet.</p>'}}}
const q=new URLSearchParams(location.search).get('q');if(q)$('sq').value=q;for(const i of['sq','sk','ss'])$(i).addEventListener('input',()=>{all=false;draw()});load();setInterval(()=>document.hidden||load(),30000);
}
