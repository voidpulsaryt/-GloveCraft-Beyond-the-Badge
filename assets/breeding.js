// Breeding checker: can these two breed, what hatches, how long it takes and what it can inherit.
{
const $=i=>document.getElementById(i),{esc}=BTB;
const G={amorphous:'Amorphous',bug:'Bug',ditto:'Ditto',dragon:'Dragon',fairy:'Fairy',field:'Field',flying:'Flying',grass:'Grass',human_like:'Human-Like',mineral:'Mineral',monster:'Monster',undiscovered:'Undiscovered',water_1:'Water 1',water_2:'Water 2',water_3:'Water 3'};
const TWIN={nidoranf:'nidoranm',nidoranm:'nidoranf',volbeat:'illumise',illumise:'volbeat'};
let D=[],by={},B={},V={m:{},l:{}},all=false;
const link=i=>`<a href="pokedex#${esc(i)}">${esc(by[i].name)}</a>`,groups=i=>B[i].g.map(x=>G[x]||x).join(' and ');
const mins=c=>{const m=c/2;return m>=60?`${Math.floor(m/60)} h ${m%60?Math.round(m%60)+' min':''}`.trim():`${Number.isInteger(m)?m:m.toFixed(1)} min`};
const never=i=>B[i].g.includes('undiscovered');
const grown=i=>{const s=[i];while(s.length){const k=s.pop();if(k!==i&&!never(k))return k;for(const e of by[k]?.ev||[])if(by[e[0]]&&s.length<40)s.push(e[0])}return null};
// [ok, reason, [[mother, father], ...]]
function pair(a,b){
  for(const i of new Set([a,b]))if(never(i)){const g=grown(i);return[0,g?`${link(i)} is too young. Evolve it into ${link(g)} first.`:`${link(i)} never breeds.`]}
  if(a==='ditto'&&b==='ditto')return[0,'Two Ditto can’t make an egg here.'];
  if(b==='ditto')return[1,'Ditto breeds with almost anything, and its gender doesn’t matter.',[[a,b]]];
  if(a==='ditto')return[1,'Ditto breeds with almost anything, and its gender doesn’t matter.',[[b,a]]];
  const same=B[a].g.filter(x=>B[b].g.includes(x)),f=B[a].f,h=B[b].f;
  if(!same.length)return[0,`They have no egg group in common. ${link(a)} is ${groups(a)}, and ${link(b)} is ${groups(b)}.`];
  if(f<0||h<0)return[0,`${link(f<0?a:b)} has no gender, so it only breeds with Ditto.`];
  const M=[];if(f>0&&h<100)M.push([a,b]);if(a!==b&&h>0&&f<100)M.push([b,a]);
  if(!M.length)return[0,f>=100?'They’re both always female. Try Ditto.':'They’re both always male. Try Ditto.'];
  return[1,`They share the ${same.map(x=>G[x]).join(' and ')} group${same.length>1?'s':''}. You need one of each gender.`,M];
}
const kids=m=>{const b=B[m].b;return TWIN[b]?[b,TWIN[b]]:[b]};
const level=(i,k)=>(V.l[i]||[]).find(x=>x[1]===k)?.[0];
function moves(kid,ps){
  const E=B[kid].e.filter(k=>V.m[k]);if(!E.length)return'<p>It has no egg moves.</p>';
  const R=E.map(k=>[k,ps.map(p=>[p,level(p,k)]).filter(x=>x[1]!=null)]).sort((a,b)=>b[1].length-a[1].length),yes=R.filter(r=>r[1].length),no=R.filter(r=>!r[1].length);
  return(yes.length?`<ul class="em">${yes.map(([k,w])=>`<li><b>${esc(V.m[k][0])}</b> <small>${w.map(([p,l])=>`${esc(by[p].name)} learns it ${l<=1?'from the start':'at level '+l}`).join(', ')}</small></li>`).join('')}</ul>`:'')+(no.length?`<p><small>${yes.length?'Also possible, if':'Possible, if'} a parent knows it another way: ${no.map(([k])=>esc(V.m[k][0])).join(', ')}.</small></p>`:'');
}
function draw(){
  const a=find($('ba').value),b=find($('bb').value),o=$('bo');
  const q=new URLSearchParams;if(a)q.set('a',a);if(b)q.set('b',b);history.replaceState(null,'',location.pathname+(q+''?'?'+q:'')+location.hash);
  if(a&&b){
    const[ok,why,M]=pair(a,b);let h=`<h3 class="${ok?'yes':'no'}">${ok?'Yes, they can breed':'No egg from these two'}</h3><p>${why}</p>`;
    if(ok){
      const seen={};for(const[m,f]of M){const k=kids(m).join();(seen[k]||={k:kids(m),m:[]}).m.push([m,f])}
      const S=Object.values(seen);
      h+=`<div class="eggs">${S.map(({k,m})=>`<div><i class="egg" aria-hidden="true"></i><h4>${k.map(link).join(' or ')}</h4><p>${m[0][1]==='ditto'?'Any '+esc(by[m[0][0]].name)+' with a Ditto':m.length>1||m[0][0]===m[0][1]?'Either one can be the mother':`When ${esc(by[m[0][0]].name)} is the mother`}</p><dl><dt>Hatches in</dt><dd>${mins(B[k[0]].c)}</dd><dt>If it’s kept warm</dt><dd>${mins(B[k[0]].c/2)}</dd><dt>Abilities</dt><dd>${[...B[k[0]].a,...B[k[0]].h.filter(x=>!B[k[0]].a.includes(x)).map(x=>x+' (hidden)')].map(esc).join(', ')}</dd>${B[k[0]].f<0?'':`<dt>Born female</dt><dd>${B[k[0]].f}%</dd>`}</dl><details><summary>Egg moves</summary>${moves(k[0],[...new Set(m.flat())].filter(x=>x!=='ditto'))}</details></div>`).join('')}</div><p style="margin-top:18px"><button class="quiet" data-copy="${esc(location.origin+location.pathname+'?a='+a+'&b='+b)}">Copy link to this pair</button></p>`;
    }
    o.innerHTML=h;
  }else o.innerHTML='<p>Pick two Pokémon to see what would hatch. Or pick one to see all its partners below.</p>';
  partners(a||b);
}
function partners(i){
  const o=$('bp');if(!i){o.innerHTML='';return}
  const L=D.filter(p=>p.id!=='ditto'&&pair(i,p.id)[0]);
  if(i!=='ditto'&&!L.length&&!pair(i,'ditto')[0]){o.innerHTML='';return}
  const have=L.filter(p=>BTB.caught.has(p.id)),R=[...have,...L.filter(p=>!BTB.caught.has(p.id))],S=all?R:R.slice(0,24);
  const btn=p=>`<button class="mini" data-mate="${esc(p.id)}">${esc(p.name)}${BTB.caught.has(p.id)?' · caught':''}</button>`;
  o.innerHTML=`<h3>Who ${esc(by[i].name)} can breed with</h3><p>${i==='ditto'?'':'Ditto always works. '}${L.length?`${L.length.toLocaleString('en-US')} ${i==='ditto'?'Pokémon work':'other Pokémon and its own kind can work'}${have.length?`, and you’ve caught ${have.length} of them`:''}.`:'Nothing else does.'}</p><div class="mates">${i==='ditto'?'':btn(by.ditto)}${S.map(btn).join('')}</div>${R.length>S.length?`<p><button id="bm" class="quiet">Show all ${R.length.toLocaleString('en-US')}</button></p>`:''}`;
  o.dataset.of=i;if($('bm'))$('bm').onclick=()=>{all=true;partners(i)};
}
// Goes through your party and PC, and finds babies you don't have yet
async function ideas(){
  const o=$('bi');if(!BTB.signedIn()){o.innerHTML='<p><a href="me">Sign in with the game</a>, and this looks through your party and PC for eggs that would fill gaps in your Pokédex.</p>';return}
  let me,pc;try{[me,pc]=await Promise.all([BTB.me(),BTB.pc().catch(()=>[])])}catch{o.innerHTML='<p>The server isn’t answering right now, so your Pokémon can’t be checked.</p>';return}if(!me?.profile){o.innerHTML='<p>Join the server once, and this fills in.</p>';return}
  const mine=[...(me.profile.team||[]).map(m=>({...m,g:(m.gender||'')[0]==='g'?'':(m.gender||'')[0],box:'your party'})),...pc.flatMap(b=>b.mons.map(m=>({...m,box:b.name})))].filter(m=>B[m.id]),have=new Set([...(me.profile.caught||[]),...mine.map(m=>m.id)]);
  const sex=m=>{const f=B[m.id].f;return f<0?'':f===0?'m':f===100?'f':m.g||'?'},dit=mine.find(m=>m.id==='ditto'),best=[...mine].sort((a,b)=>b.iv-a.iv),R=new Map();
  for(const m of best){if(m.id==='ditto'||never(m.id))continue;for(const k of kids(m.id)){if(have.has(k)||R.get(k)?.sure)continue;const g=sex(m);let p=null,sure=true;if(g==='f'||g==='?'){p=best.find(x=>x!==m&&x.id!=='ditto'&&!never(x.id)&&'m?'.includes(sex(x)||'-')&&B[x.id].g.some(q=>B[m.id].g.includes(q)));sure=!!p&&g==='f'&&sex(p)==='m'}if((!p||!sure)&&dit){p=dit;sure=true}if(p&&(!R.has(k)||sure))R.set(k,{m,p,sure})}}
  const L=[...R].sort((a,b)=>b[1].sure-a[1].sure||by[a[0]].name.localeCompare(by[b[0]].name)),nm=m=>`${esc(m.nick?`${m.nick} the ${by[m.id].name}`:by[m.id].name)} (${esc(m.box)})`;
  o.innerHTML=L.length?`<p>You could hatch <b>${L.length}</b> kind${L.length===1?'':'s'} you don’t have yet.</p><ul class="ideas">${L.slice(0,30).map(([k,r])=>`<li><b>${link(k)}</b>${nm(r.m)} with ${nm(r.p)}<small>${mins(B[k].c)} to hatch${r.sure?'':'. Check that you have one of each gender'}</small></li>`).join('')}</ul>${L.length>30?`<p>And ${L.length-30} more.</p>`:''}`:`<p>${mine.length?`No new babies from what you have${dit?'':'. A Ditto would open up a lot more, because it breeds with almost anything'}.`:'Your party and PC are empty.'}</p>`;
}
const find=v=>{v=v.trim().toLowerCase();return v?D.find(p=>p.name.toLowerCase()===v||p.id===v)?.id:null};
Promise.all(['pokedex','breed','moves'].map(f=>fetch(`data/${f}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}))).then(([d,b,m])=>{
  D=d;B=b;V=m;d.forEach(p=>by[p.id]=p);$('names').innerHTML=d.map(p=>`<option value="${esc(p.name)}">`).join('');
  const q=new URLSearchParams(location.search);for(const[k,i]of[['a','ba'],['b','bb']]){const p=by[q.get(k)];if(p)$(i).value=p.name}
  draw();ideas();
}).catch(()=>{$('bo').innerHTML='<p>The breeding data didn’t load. Refresh the page to try again.</p>'});
for(const i of['ba','bb'])$(i).addEventListener('input',()=>{all=false;if(D.length)draw()});
$('bs').onclick=()=>{$('ba').value=$('bb').value='';draw();$('ba').focus()};
$('bp').addEventListener('click',e=>{const b=e.target.closest('[data-mate]');if(!b)return;const i=$('bp').dataset.of;$('ba').value=by[i].name;$('bb').value=by[b.dataset.mate].name;draw();$('check').scrollIntoView()});
addEventListener('btb',()=>D.length&&partners(find($('ba').value)||find($('bb').value)));
}
