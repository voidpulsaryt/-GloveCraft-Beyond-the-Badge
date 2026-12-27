// Shared by every page: menu, search, tick boxes and saved progress.
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[])}catch{return new Set}};
const BTB=window.BTB={caught:read('btb-caught'),hunt:read('btb-hunt'),done:read('btb-done'),esc,
  save(k){try{localStorage.setItem('btb-'+k,JSON.stringify([...BTB[k]]))}catch{}dispatchEvent(new CustomEvent('btb',{detail:k}))},
  flip(k,id,on){(on??!BTB[k].has(id))?BTB[k].add(id):BTB[k].delete(id);BTB.save(k)},
  load(o){for(const k of['caught','hunt','done']){BTB[k]=new Set((Array.isArray(o[k])?o[k]:[]).filter(x=>typeof x==='string').slice(0,5000));BTB.save(k)}},
  one(v){const n=100/v;if(n<1.5)return'most spawns there';const d=10**Math.max(0,Math.floor(Math.log10(n))-1);return'1 in '+(Math.round(n/d)*d).toLocaleString('en-US')},
  copy(b,t,say='Copied'){const was=b.textContent;navigator.clipboard.writeText(t).then(()=>{b.textContent=say;setTimeout(()=>b.textContent=was,1800)},()=>{b.textContent='Copying is blocked here'})}};
// tick boxes: <input type="checkbox" data-tick="place:gate-ruin">
const paint=()=>{$$('[data-tick]').forEach(i=>i.checked=BTB.done.has(i.dataset.tick));$$('[data-count]').forEach(e=>{const p=e.dataset.count;e.textContent=[...BTB.done].filter(x=>x.startsWith(p)).length})};
document.addEventListener('change',e=>{const t=e.target.dataset?.tick;if(t)BTB.flip('done',t,e.target.checked)});
addEventListener('btb',paint);paint();
addEventListener('storage',e=>{const k=(e.key||'').replace('btb-','');if(k in BTB&&BTB[k] instanceof Set){BTB[k]=read(e.key);dispatchEvent(new CustomEvent('btb',{detail:k}))}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(b)BTB.copy(b,b.dataset.copy)});
// open a closed section when a link points inside it
const reveal=()=>{let i='';try{i=decodeURIComponent(location.hash.slice(1))}catch{}const t=i&&document.getElementById(i);if(!t)return;let d=t.closest('details'),n=0;while(d){if(!d.open){d.open=true;n++}d=d.parentElement.closest('details')}if(n)t.scrollIntoView()};
addEventListener('hashchange',reveal);reveal();
// badge gems, on the home page and in the badge case
const badge=$('#badge');let old=null;
const gems=()=>{if(!badge)return;const L=$$('[data-n]',badge);L.forEach(g=>{const on=BTB.done.has('seal:'+g.dataset.n);g.classList.toggle('lit',on);$('.ring',g)?.remove();if(on&&old&&!old.has(g.dataset.n)){const r=document.createElementNS('http://www.w3.org/2000/svg','circle');r.setAttribute('r','10');r.setAttribute('class','ring');g.append(r)}});old=new Set(L.filter(g=>g.classList.contains('lit')).map(g=>g.dataset.n));badge.classList.toggle('whole',old.size===8)};
addEventListener('btb',gems);gems();
// bars fill and structures build themselves the first time they scroll into view
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const T=[...$$('.odds,.jr').map(e=>[e,'grow']),...$$('.pl>img,.shot img').map(e=>[e.parentElement,'build',e])],M=new Map();
  const io=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){const[t,c]=M.get(e.target);t.classList.remove(c);io.unobserve(e.target)}},{threshold:.05,rootMargin:'0px 0px -8% 0px'});
  for(const[watch,c,t]of T){(t||watch).classList.add(c);M.set(watch,[t||watch,c]);io.observe(watch)}
  document.documentElement.classList.add('js');
}
// phones: long tables start short
if(matchMedia('(max-width:600px)').matches)for(const t of $$('main table')){const R=[...t.tBodies[0].rows];if(R.length<15)continue;R.slice(10).forEach(r=>r.hidden=true);const b=document.createElement('button');b.className='quiet more';b.textContent=`Show all ${R.length}`;b.onclick=()=>{R.forEach(r=>r.hidden=false);b.remove()};t.parentElement.after(b)}
// menu
const m=$('#menu'),mb=$('#menub'),shut=()=>{m.hidden=true;mb.setAttribute('aria-expanded','false')};
mb.onclick=()=>{m.hidden=!m.hidden;mb.setAttribute('aria-expanded',String(!m.hidden))};
document.addEventListener('click',e=>{if(!m.hidden&&!e.target.closest('header'))shut()});
m.addEventListener('click',e=>{if(e.target.closest('a'))shut()});
// search
const dlg=$('#find'),box=$('#fq'),out=$('#fr');let I=null,wait=null;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'');
const get=()=>wait||=fetch('data/search.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{I=d.map(x=>({t:x[0],k:x[1],u:x[2],s:x[3]||'',a:norm(x[0]),b:norm(x[0]+' '+x[1]+' '+(x[3]||'')+' '+(x[4]||''))}))}).catch(()=>{wait=null;out.innerHTML='<p>Search didn’t load. Check your connection and try again.</p>'});
const run=()=>{
  if(!I)return;const q=norm(box.value).trim().replace(/^\//,'');
  if(!q){out.innerHTML='<p>Try <b>shiny</b>, <b>claim land</b>, <b>Dratini</b>, <b>elytra</b> or <b>vault</b>.</p>';return}
  const w=q.split(/\s+/).filter(x=>!/^(how|do|i|to|the|a|an|is|where|can|my|what|of|get|find)$/.test(x));if(!w.length)w.push(q);
  const R=I.map(x=>{if(!w.every(v=>x.b.includes(v)))return null;let s=0;if(x.a===q)s+=100;if(x.a.startsWith(q))s+=40;for(const v of w)s+=x.a.split(' ').includes(v)?22:x.a.includes(v)?10:2;if(x.k==='Answer')s+=9;if(x.k==='Page')s+=8;if(x.k==='Mod')s-=6;return[s,x]}).filter(Boolean).sort((a,b)=>b[0]-a[0]).slice(0,30);
  out.innerHTML=R.length?R.map(([,x])=>`<a href="${esc(x.u)}"><small>${esc(x.k)}</small><b>${esc(x.t)}</b>${x.s?`<span>${esc(x.s)}</span>`:''}</a>`).join(''):`<p>Nothing matches “${esc(box.value)}”. Try one word, or ask on Discord.</p>`;
};
const openFind=v=>{shut();if(!dlg.open)dlg.showModal();if(typeof v==='string')box.value=v;box.focus();get().then(run)};
BTB.find=openFind;
$('#findb').onclick=()=>openFind();
$$('[data-find]').forEach(b=>b.onclick=()=>openFind(b.dataset.find));
box.addEventListener('input',run);
out.addEventListener('click',e=>{if(e.target.closest('a'))dlg.close()});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
box.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();const a=$('a',out);if(a)a.click()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut();if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!$('dialog[open]')){e.preventDefault();openFind()}});
}
