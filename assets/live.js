// Leaderboards, towns and recent catches, from the game.
{
const {esc}=BTB,$=i=>document.getElementById(i),LV=[[1,'Settlement'],[2,'Hamlet'],[6,'Village'],[10,'Town'],[14,'Large Town'],[20,'City'],[24,'Large City'],[28,'Metropolis']];let names=null;
const board=(t,L,f)=>`<div><h3>${t}</h3>${L?.length?`<ol class="board">${L.map(([a,v])=>`<li><b>${esc(a)}</b><span>${f(v)}</span></li>`).join('')}</ol>`:'<p>Nobody yet. Be the first.</p>'}</div>`,n=v=>v.toLocaleString('en-US');
async function draw(){
  let d;try{d=await BTB.live()}catch{for(const i of['boards','towns','catches'])if($(i))$(i).innerHTML='<p>The server isn’t sharing this right now. It comes back when the server is online.</p>';return}
  if(!names)names=await fetch('data/search.json').then(r=>r.json()).then(L=>Object.fromEntries(L.filter(x=>x[1]==='Pokémon').map(x=>[x[2].split('#')[1],x[0]]))).catch(()=>({}));
  if($('boards'))$('boards').innerHTML=board('Most caught',d.top?.caught,v=>n(v))+board('Most quests',d.top?.quests,v=>n(v))+board('Most shinies',d.top?.shinies,v=>n(v))+board('Most time played',d.top?.minutes,v=>v<60?`${v} min`:`${n(Math.floor(v/60))} h`);
  if($('towns'))$('towns').innerHTML=d.towns?.length?`<table class="stack"><thead><tr><th>Town</th><th>Mayor</th><th class="num">Residents</th><th class="num">Chunks</th><th>Nation</th><th>Joining</th></tr></thead><tbody>${d.towns.map(t=>`<tr><td data-l="Town"><b><i class="dot" style="background:#${t.colour.toString(16).padStart(6,'0')}"></i>${esc(t.name)}</b><br><small>${LV.filter(x=>t.residents>=x[0]).pop()?.[1]||''}</small></td><td data-l="Mayor">${esc(t.mayor)}</td><td data-l="Residents" class="num">${n(t.residents)}</td><td data-l="Chunks" class="num">${n(t.chunks)}</td><td data-l="Nation">${esc(t.nation||'None')}</td><td data-l="Joining">${t.open?`<code>/town join ${esc(t.name)}</code>`:'Ask for an invite'}</td></tr>`).join('')}</tbody></table>`:'<p>No towns yet. The first one costs 10 gold coins. <a href="towns">Here’s how</a>.</p>';
  if($('catches'))$('catches').innerHTML=d.catches?.length?`<ul class="feed">${d.catches.slice(0,+$('catches').dataset.n||25).map(c=>`<li><b>${esc(c.who)}</b> caught a ${c.shiny?'<em>shiny</em> ':''}<a href="pokedex#${esc(c.id)}">${esc(names[c.id]||c.id)}</a> at level ${c.level}<small>${BTB.ago(c.time)}</small></li>`).join('')}</ul>`:'<p>No shiny or legendary catches yet. Yours could be the first.</p>';
}
draw();setInterval(()=>document.hidden||draw(),30000);
}
