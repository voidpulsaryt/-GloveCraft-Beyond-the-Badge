// A page for every player who isn't hidden.
{
const box=document.getElementById('card'),{esc}=BTB,n=v=>Number(v||0).toLocaleString('en-US');let dex=null,list=null;
const who=()=>new URLSearchParams(location.search).get('n')||'';
const get=u=>fetch('api/'+u).then(async r=>{if(!r.ok)throw r.status;return r.json()});
const bar=(t,v,m)=>`<div class="pbar"><span>${t}</span><b>${n(v)} <small>of ${n(m)}</small></b><i><u style="width:${Math.min(100,100*v/m)}%"></u></i></div>`;
async function people(){try{list=await get('player');document.getElementById('plist').innerHTML=list.length?`<div class="mates">${list.map(([a])=>`<a class="btn mini" href="player?n=${encodeURIComponent(a)}">${esc(a)}</a>`).join('')}</div>`:'<p>Nobody yet.</p>';document.getElementById('pnames').innerHTML=list.map(([a])=>`<option value="${esc(a)}">`).join('')}catch(e){document.getElementById('plist').innerHTML=`<p>${e===404?'Player pages start once the server has the newest Badge Link.':'The server isn’t answering right now.'}</p>`}}
async function show(){
  const w=who();if(!w){box.innerHTML='<p>Pick a player below, or search for a name.</p>';return}document.getElementById('pn2').value=w;
  let p;try{p=await get('player?n='+encodeURIComponent(w))}catch(e){box.innerHTML=`<h2>${esc(w)}</h2><p>${e===404?'There’s no page for that name. They may not have played yet, or they’ve hidden themselves.':'The server isn’t answering right now. Try again in a minute.'}</p>`;return}
  document.title=p.name+' | Cobblemon: Beyond the Badge';const [L,d]=await Promise.all([BTB.live().catch(()=>null),p.team?.length?(dex||fetch('data/pokedex.json').then(r=>r.json())):null]);if(d)dex=d;const by=dex?Object.fromEntries(dex.map(x=>[x.id,x])):{};
  const top=['caught','quests','shinies','minutes'].map(k=>[k,(L?.top?.[k]||[]).findIndex(x=>x[0]===p.name)+1]).filter(x=>x[1]&&x[1]<=3),T={caught:'Pokémon caught',quests:'quests',shinies:'shinies',minutes:'time played'},s=p.stats||{};
  box.innerHTML=`<div class="hey"><img src="https://mc-heads.net/avatar/${esc(p.uuid)}/96" alt="" width="96" height="96" onerror="this.remove()"><div><h2>${esc(p.name)}</h2><p>${p.online?`Playing now. <a href="map?q=${encodeURIComponent(p.name)}">Find them on the map</a>`:'Not in the game right now'}${p.firstJoin?`<br>Playing since ${new Date(p.firstJoin).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}`:''}${p.town?`<br>${p.town.youAreMayor?'Mayor of':'Lives in'} <a href="map?q=${encodeURIComponent(p.town.name)}">${esc(p.town.name)}</a>`:''}</p></div></div>
  ${top.length?`<p class="note">${top.map(([k,i])=>`<b>${['1st','2nd','3rd'][i-1]}</b> in ${T[k]}`).join(' · ')}</p>`:''}
  <div class="pbars">${bar('Pokémon caught',p.caught,1026)}${bar('Quests done',p.quests,391)}${bar('Seals broken',p.seals,8)}${bar('Boss hunts',p.bosses,12)}</div>
  <div class="two" style="margin-top:30px"><div><h3>Adventure</h3><dl class="res"><dt>Shinies</dt><dd>${n(p.shinies)}</dd><dt>Seen</dt><dd>${n(p.seen)}</dd><dt>Forgotten places found first</dt><dd>${n(p.found)}</dd><dt>Played</dt><dd>${p.minutes>=60?n(Math.floor(p.minutes/60))+' hours':n(p.minutes)+' minutes'}</dd></dl></div><div><h3>On the road</h3><dl class="res"><dt>Traveled</dt><dd>${n(s.blocks)} blocks</dd><dt>Mobs beaten</dt><dd>${n(s.kills)}</dd><dt>Deaths</dt><dd>${n(s.deaths)}</dd><dt>XP level</dt><dd>${n(p.xp)}</dd></dl></div></div>
  ${p.team?`<h3 style="margin-top:30px">Team</h3><div class="team">${p.team.map(m=>`<a class="slot" href="pokedex#${esc(m.id)}"><small>Level ${m.level}${m.shiny?' · Shiny':''}</small><b>${esc(m.nick||by[m.id]?.name||m.id)}</b>${m.nick?`<small>${esc(by[m.id]?.name||m.id)}</small>`:''}</a>`).join('')||'<p>Their party is empty.</p>'}</div>`:''}
  <p style="margin-top:26px"><button class="quiet" data-copy="${esc(location.origin+location.pathname+'?n='+encodeURIComponent(p.name))}">Copy link to this page</button></p>`;
}
document.getElementById('pf').onsubmit=e=>{e.preventDefault();const v=document.getElementById('pn2').value.trim();if(!v)return;history.pushState(null,'','?n='+encodeURIComponent(v));show();box.scrollIntoView()};addEventListener('popstate',show);
show();people();
}
