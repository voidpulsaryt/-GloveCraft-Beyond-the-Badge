// The profile page.
{
const box=document.getElementById('me'),{esc}=BTB,cap=s=>String(s).replace(/_/g,' ').replace(/^\w/,c=>c.toUpperCase());let dex=null;
const C={normal:'#77756a',fire:'#c9501b',water:'#2f6fd0',electric:'#9a7400',grass:'#3f8a2f',ice:'#25808c',fighting:'#b02a27',poison:'#8a368a',ground:'#94702c',flying:'#6a5fc4',psychic:'#cf3767',bug:'#6c7a10',rock:'#83712a',ghost:'#64507f',dragon:'#5a2fe0',dark:'#54443a',steel:'#62627c',fairy:'#b84f78'},TI=Object.keys(C);
const ty=t=>`<span class="ty" style="--c:${C[t]||'#666'};--t:${TI.indexOf(t)}">${esc(t)}</span>`;
const row=(a,b)=>b===undefined||b===null||b===''?'':`<dt>${a}</dt><dd>${b}</dd>`,n=v=>Number(v||0).toLocaleString('en-US');
function door(msg=''){
  box.innerHTML=`<div class="two"><div><h2>Sign in with the game</h2><ol><li>Join the server.</li><li>Type <code>/site</code> in chat.</li><li>Click the link, or enter the code here.</li></ol></div><form id="sf" class="panel" style="padding-top:22px"><label for="sc" style="font-weight:700">Your code</label><input id="sc" class="code" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="ABCD2345"><p style="margin-top:14px"><button>Sign in</button></p><p id="sm" role="status">${esc(msg)}</p></form></div><p style="margin-top:28px">No password needed, and nothing to install. The code works once, for 10 minutes. Never share it, because whoever uses it can see your profile.</p>`;
  document.getElementById('sf').onsubmit=e=>{e.preventDefault();enter(document.getElementById('sc').value)};
}
const WHY={code:'That code didn’t work. It may be old or already used. Type /site again for a new one.',wait:'Too many tries. Wait a minute, then try again.',offline:'The server isn’t answering right now. Try again in a minute.'};
async function enter(code){const m=document.getElementById('sm');if(m)m.textContent='Signing in';try{await BTB.signIn(code.replace(/[^a-z0-9]/gi,''));await show()}catch(e){door(WHY[e.message]||WHY.offline)}}
async function show(){
  let d;try{d=await BTB.me()}catch{box.innerHTML='<h2>The server isn’t answering</h2><p>Your profile comes straight from the game, so it needs the server to be online. This page tries again every 30 seconds.</p>';return}
  if(!d){door();return}const p=d.profile;if(!p){box.innerHTML='<h2>Nothing to show yet</h2><p>Join the server once, and your profile fills in.</p>';return}
  if(!dex)dex=await fetch('data/pokedex.json').then(r=>r.json()).then(L=>Object.fromEntries(L.map(x=>[x.id,x]))).catch(()=>({}));
  const Q=await BTB.names().catch(()=>({})),k=p.keys||{},t=p.town,s=p.stats||{},day=p.daily;
  const team=(p.team||[]).map(m=>{const x=dex[m.id];return`<a class="slot${m.fainted?' out':''}" href="pokedex#${esc(m.id)}"><small>Level ${m.level}${m.shiny?' · Shiny':''}${m.fainted?' · Fainted':''}</small><b>${esc(m.nick||x?.name||cap(m.id))}</b>${m.nick?`<small>${esc(x?.name||cap(m.id))}</small>`:''}<span>${(x?.t||[]).map(ty).join(' ')}</span><small>${esc([cap(m.nature)+' nature',m.ability,m.item&&'Holds '+m.item].filter(Boolean).join(' · '))}</small>${m.moves?.length?`<span class="mv">${m.moves.map(a=>`<i class="ty" style="--c:${C[a[1]]||'#666'};--t:${TI.indexOf(a[1])}">${esc(a[0])}</i>`).join('')}</span>`:''}${m.ivs?`<span class="iv" title="IVs, out of 31">${m.ivs.map((v,i)=>`<u><s style="height:${v/31*100}%"${v===31?' class="max"':''}></s><em>${['HP','Atk','Def','SpA','SpD','Spe'][i]}</em></u>`).join('')}</span><small>IVs ${m.iv}% perfect</small>`:''}</a>`}).join('');
  const next=(p.next||[]).filter(x=>Q[x[0]]).slice(0,8).map(([i,v])=>`<li><b>${esc(Q[i][0])}</b><small>${esc(Q[i][1])}${v>=100?' · Ready to finish in your quest book':v?` · ${v}% done`:''}</small></li>`).join('');
  box.innerHTML=`<div class="hey"><img src="https://mc-heads.net/avatar/${esc(p.uuid)}/96" alt="" width="96" height="96" onerror="this.remove()"><div><h2>${esc(p.name)}</h2><p>${d.online?'In the game now':'Last seen '+BTB.ago(p.updated)}${p.firstJoin?`. Playing since ${new Date(p.firstJoin).toLocaleDateString('en-US',{month:'long',year:'numeric'})}`:''}.</p></div><button id="so" class="quiet">Sign out</button></div>
  ${p.claim||day?.ready?`<p class="note">${[day?.ready&&'Your daily reward is ready. Type <code>/daily</code>.',p.claim&&`${p.claim} quest${p.claim>1?'s have rewards':' has a reward'} waiting in your quest book.`].filter(Boolean).join(' ')}</p>`:''}
  <h3>Your team</h3><div class="team">${team||'<p>Your party is empty.</p>'}</div>
  <div class="two" style="margin-top:36px"><div><h3>Collection</h3><dl class="res">${row('Caught',`${n((p.caught||[]).length)} of 1,026`)}${row('Seen',n(p.seen))}${row('Owned',n(p.owned))}${row('Shinies',n(p.shinies))}${row('Quests done',`${n((p.quests||[]).length)} of 386`)}</dl><p><a href="journal">See your badge case</a></p></div>
  <div><h3>Money</h3><dl class="res">${row('On you',p.coins===undefined?'':BTB.coins(p.coins))}${row('In the bank',p.bank===undefined?'':BTB.coins(p.bank))}${row('Vote Keys',k.vote)}${row('Trainer Keys',k.trainer)}${row('Legendary Keys',k.legendary)}${row('Daily streak',day&&`${day.streak} day${day.streak===1?'':'s'}`)}</dl></div>
  <div><h3>Your time here</h3><dl class="res">${row('Played',p.minutes>=60?`${n(Math.floor(p.minutes/60))} hours`:`${n(p.minutes)} minutes`)}${row('XP level',n(p.xp))}${row('Traveled',`${n(s.blocks)} blocks`)}${row('Mobs beaten',n(s.kills))}${row('Deaths',n(s.deaths))}</dl></div>
  <div><h3>${t?esc(t.name):'Land'}</h3><dl class="res">${t?row('Mayor',t.youAreMayor?'You':esc(t.mayor))+row('Nation',t.nation&&esc(t.nation))+row('Residents',n(t.residents))+row('Town land',`${n(t.chunks)} of ${n(t.max)} chunks`)+row('Town bank',BTB.coins(t.bank))+row('Daily upkeep',BTB.coins(t.upkeep))+row('Bank lasts',t.upkeep?`${n(Math.floor(t.bank/t.upkeep))} days`:''):''}${p.claims?row('Your own land',`${n(p.claims.used)} of ${n(p.claims.max)} chunks`):''}${row('Homes',(p.homes||[]).map(h=>`<a href="map?w=${encodeURIComponent(h.world.replace('minecraft:',''))}&x=${h.x}&z=${h.z}">${esc(h.name)}</a>`).join(', '))}</dl>${t?'':'<p>You’re not in a town yet. <a href="towns">See how to join one</a>.</p>'}</div></div>
  ${next?`<h3 style="margin-top:20px">Quests you can do now</h3><ul class="nextq">${next}</ul>`:''}
  <div id="pcbox"></div>
  <p style="margin-top:26px;color:var(--dim)">Only you can see this page. Updated ${BTB.ago(p.updated)}. ${d.hidden?'Your name is hidden from the rest of the site. Type <code>/site show</code> in game to undo it.':'Leaderboards and the map show your name. Type <code>/site hide</code> in game to hide it.'}</p>`;
  boxes();
  document.getElementById('so').onclick=async()=>{await BTB.signOut();door('You’re signed out.')};
}
let PC=null,find='',only=false;
async function boxes(){
  const e=document.getElementById('pcbox');if(!PC){PC=await BTB.pc().catch(()=>null);setTimeout(()=>PC=null,12e4)}if(!PC?.length||!e)return;const all=PC.flatMap(b=>b.mons.map(m=>({...m,box:b.name})));
  e.innerHTML=`<h3 style="margin-top:34px">Your PC</h3><div class="calc"><label>Search<input id="pq" type="search" autocomplete="off" placeholder="Name, nickname, type or box" value="${esc(find)}"></label><label class="tick" style="max-width:none;flex:none"><input type="checkbox" id="ps"${only?' checked':''}><span>Shinies only</span></label></div><p id="pn" role="status"></p><div id="pl" class="pcs"></div>`;
  const draw=()=>{find=document.getElementById('pq').value;only=document.getElementById('ps').checked;const q=find.trim().toLowerCase(),L=all.filter(m=>(!only||m.shiny)&&(!q||[dex[m.id]?.name||m.id,m.nick||'',m.box,...(dex[m.id]?.t||[])].some(t=>t.toLowerCase().includes(q)))).sort((a,b)=>(b.shiny?1:0)-(a.shiny?1:0)||b.level-a.level);
    document.getElementById('pn').textContent=`${L.length.toLocaleString('en-US')} Pokémon${L.length>120?', showing the first 120':''}`;document.getElementById('pl').innerHTML=L.slice(0,120).map(m=>`<a href="pokedex#${esc(m.id)}"${m.shiny?' class="shiny"':''}><b>${esc(m.nick||dex[m.id]?.name||cap(m.id))}</b><small>${m.nick?esc(dex[m.id]?.name||cap(m.id))+' · ':''}Level ${m.level}${m.shiny?' · Shiny':''} · IVs ${m.iv}%<br>${esc(m.box)}</small></a>`).join('')};
  document.getElementById('pq').oninput=draw;document.getElementById('ps').onchange=draw;draw();
}
const c=location.hash.slice(1);if(c){history.replaceState(null,'',location.pathname);enter(c)}else if(BTB.signedIn())show();else door();
setInterval(()=>{if(!document.hidden&&BTB.signedIn()&&document.activeElement?.id!=='pq')show()},30000);
}
