// The live map: one canvas, tiles and positions from the Badge Link mod.
{
const $=i=>document.getElementById(i),c=$('mapc'),x=c.getContext('2d'),{esc}=BTB,T=new Map(),F=new Map(),P=new URLSearchParams(location.search),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAME={overworld:'Overworld',the_end:'The End',the_nether:'The Nether'},plain=v=>String(v).replace('minecraft:','').replace(/[^a-z0-9_]/g,'_'),num=v=>v!==null&&v!==''&&isFinite(v)?+v:null;
let M=null,w=plain(P.get('w')||'overworld'),cx=0,cz=0,s=1,W=0,H=0,me=null,busy=false,ready=false,follow=null,glide=null,dark=0;
const go=()=>{if(!busy){busy=true;requestAnimationFrame(draw)}},say=t=>$('mn').textContent=t,sx=v=>W/2+(v-cx)*s,sz=v=>H/2+(v-cz)*s;
const face=(id,n)=>'https://mc-heads.net/avatar/'+encodeURIComponent(id)+'/'+n;
function tile(k,far,v){ // keeps showing the old picture until the new one has loaded
  const id=w+far+k,o=T.get(id)||{};if(o.v!==v&&o.want!==v){o.want=v;const i=new Image();i.onload=()=>{o.v=v;o.i=i;go()};i.onerror=()=>{o.want=null};i.src=`api/tile?w=${w}&t=${k}&far=${far?1:0}&v=${v}`;T.set(id,o);if(T.size>300)T.delete(T.keys().next().value)}return o.i;
}
let LB=[];const label=(t,X,Y,col,p=1)=>LB.push([t,X,Y,col,p]);
// Draws the names last. Important ones go first, and a name that would cover another one moves or waits until you zoom in.
function names2(){const put=[];LB.sort((a,b)=>b[4]-a[4]);x.font='400 21px "Jersey 10",sans-serif';for(const[t,X,Y,col]of LB){const h=x.measureText(t).width/2+9;for(const d of[0,-27,27]){const r=[X-h,Y+d-13,X+h,Y+d+13];if(put.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]))continue;put.push(r);paint(t,X,Y+d,col);break}}LB=[]}
function paint(t,X,Y,col){x.font='400 21px "Jersey 10",sans-serif';const q=Math.round(x.measureText(t).width);X=Math.round(X);Y=Math.round(Y);x.fillStyle='#0f0820e6';x.fillRect(X-(q>>1)-8,Y-13,q+16,26);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(t,X,Y+1)}
let SH=[];const GLYPH={shiny:['..ww..','..yy..','wyyyyw','wyyyyw','..yy..','..ww..'],spawn:['.gggg.','gvvvvg','gvVVvg','gvVVvg','gvVVvg','gvVVvg'],warp:['..tt..','.twwt.','twwwwt','twwwwt','.twwt.','..tt..'],home:['..rr..','.rrrr.','rrrrrr','.wwww.','.wnnw.','.wnnw.']},COL={y:'#ffe9b0',g:'#ffc24b',v:'#8f63ee',V:'#5a2eb3',t:'#35d3bd',w:'#f6f1ff',r:'#e8574a',n:'#5f3a1e'};
function mark(kind,X,Y,t,col,p){X=Math.round(X);Y=Math.round(Y);if(X<-120||Y<-60||X>W+120||Y>H+60)return;x.fillStyle='#0f0820';x.fillRect(X-15,Y-15,30,30);x.fillStyle='#a8681a';x.fillRect(X-15,Y+15,30,3);GLYPH[kind].forEach((r,b)=>[...r].forEach((k,a)=>{if(COL[k]){x.fillStyle=COL[k];x.fillRect(X-12+a*4,Y-12+b*4,4,4)}}));label(t,X,Y-29,col,p)}
function draw(){
  busy=false;if(glide){const k=.18;cx+=(glide[0]-cx)*k;cz+=(glide[1]-cz)*k;if(Math.hypot(glide[0]-cx,glide[1]-cz)*s<.6){[cx,cz]=glide;glide=null}else go()}
  x.fillStyle='#150d2a';x.fillRect(0,0,W,H);x.strokeStyle='#ffffff0c';const g=64*Math.max(1,2**Math.ceil(Math.log2(.8/s)));x.beginPath();for(let a=Math.floor((cx-W/2/s)/g)*g;sx(a)<W;a+=g){x.moveTo(sx(a),0);x.lineTo(sx(a),H)}for(let a=Math.floor((cz-H/2/s)/g)*g;sz(a)<H;a+=g){x.moveTo(0,sz(a));x.lineTo(W,sz(a))}x.stroke();
  const L=M?.worlds[w];if(!L)return;const far=s<.3,z=far?4096:512,A=far?L.far:L.tiles;x.imageSmoothingEnabled=s*(far?8:1)<1;
  for(let a=Math.floor((cx-W/2/s)/z);sx(a*z)<W;a++)for(let b=Math.floor((cz-H/2/s)/z);sz(b*z)<H;b++){const v=A[a+'.'+b];if(!v)continue;const t=tile(a+'.'+b,far,v);if(t){const X=Math.floor(sx(a*z)),Y=Math.floor(sz(b*z));x.drawImage(t,X,Y,Math.ceil(sx((a+1)*z))-X,Math.ceil(sz((b+1)*z))-Y)}}
  if(dark){x.globalCompositeOperation='multiply';x.globalAlpha=dark;x.fillStyle='#0b0a3a';x.fillRect(0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  const names=[];
  if($('mt').checked)for(const t of M.towns){const e=Object.entries(t.chunks).find(q=>plain(q[0])===w);if(!e)continue;const C=e[1],col='#'+t.colour.toString(16).padStart(6,'0'),S=new Set();for(let i=0;i<C.length;i+=2)S.add(C[i]+','+C[i+1]);let mx=0,mz=0;const u=16*s;
    x.fillStyle=col+'3d';for(let i=0;i<C.length;i+=2){mx+=C[i];mz+=C[i+1];const X=Math.floor(sx(C[i]*16)),Y=Math.floor(sz(C[i+1]*16));x.fillRect(X,Y,Math.floor(sx(C[i]*16+16))-X,Math.floor(sz(C[i+1]*16+16))-Y)}
    x.beginPath();for(let i=0;i<C.length;i+=2){const a=C[i],b=C[i+1],X=sx(a*16),Y=sz(b*16);if(!S.has(a+','+(b-1))){x.moveTo(X,Y);x.lineTo(X+u,Y)}if(!S.has(a+','+(b+1))){x.moveTo(X,Y+u);x.lineTo(X+u,Y+u)}if(!S.has((a-1)+','+b)){x.moveTo(X,Y);x.lineTo(X,Y+u)}if(!S.has((a+1)+','+b)){x.moveTo(X+u,Y);x.lineTo(X+u,Y+u)}}
    x.lineCap='square';x.strokeStyle='#0f0820';x.lineWidth=7;x.stroke();x.strokeStyle=col;x.lineWidth=3;x.stroke();x.lineWidth=1;const k=C.length/2;names.push([t.name,sx((mx/k+.5)*16),sz((mz/k+.5)*16)])}
  if($('mwp').checked){if(w==='overworld')mark('spawn',sx(M.spawn[0]),sz(M.spawn[1]),'Spawn','#ffc24b',2);for(const p of M.warps)if(plain(p.world)===w)mark('warp',sx(p.x),sz(p.z),p.name,'#8df0df')}
  if($('mh').checked)for(const h of me?.profile?.homes||[])if(plain(h.world)===w)mark('home',sx(h.x),sz(h.z),h.name,'#ffc3dd');
  if($('msh').checked)for(const h of SH){if(h.world!==w||h.x===undefined)continue;const X=sx(h.x),Y=sz(h.z),r=Math.max(20,90*s);if(X<-r||Y<-r||X>W+r||Y>H+r)continue;x.fillStyle='#ffc24b2e';x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.strokeStyle='#0f0820';x.lineWidth=6;x.stroke();x.strokeStyle='#ffc24b';x.lineWidth=3;x.setLineDash([12,8]);x.stroke();x.setLineDash([]);x.lineWidth=1;mark('shiny',X,Y,'Shiny '+h.name,'#ffc24b',5)}
  names.forEach(n=>label(n[0],n[1],n[2],'#fff',3));
  let moving=false;const mine=me?.profile?.uuid;
  if($('mp').checked){const all=[...F.values()];if(me?.spot&&me.online&&!F.has(mine))all.push(self());for(const f of all){if(f.world!==w)continue;const dx=f.x-f.ax,dz=f.z-f.az;if(!still&&Math.abs(dx)+Math.abs(dz)>.3){f.ax+=dx*.05;f.az+=dz*.05;moving=true}else{f.ax=f.x;f.az=f.z}
    const X=Math.round(sx(f.ax)),Y=Math.round(sz(f.az)),you=f.id===mine;if(X<-60||Y<-60||X>W+60||Y>H+60)continue;
    x.fillStyle='#0f0820';x.fillRect(X-19,Y-19,38,38);x.fillStyle=follow===f.id?'#fff':you?'#4fe0c9':'#ffc24b';x.fillRect(X-16,Y-16,32,32);x.fillStyle='#3a2873';x.fillRect(X-12,Y-12,24,24);if(f.img?.complete&&f.img.naturalWidth){const q=x.imageSmoothingEnabled;x.imageSmoothingEnabled=false;x.drawImage(f.img,X-12,Y-12,24,24);x.imageSmoothingEnabled=q}
    label(you?'You':f.name,X,Y+38,you?'#7deedb':'#fff',you?9:follow===f.id?8:4);if(f.max){x.fillStyle='#0f0820';x.fillRect(X-19,Y+17,38,7);x.fillStyle='#e8574a';x.fillRect(X-17,Y+19,Math.round(34*Math.min(1,f.hp/f.max)),3)}}}
  names2();
  const f=follow&&F.get(follow);if(f&&f.world===w&&!D.size){cx+=(f.ax-cx)*.15;cz+=(f.az-cz)*.15;if(Math.hypot(f.ax-cx,f.az-cz)*s>.5)moving=true}
  if(moving)go();
}
let ghost=null;const self=()=>{const p=me.spot;ghost||={id:me.profile.uuid,ax:p.x,az:p.z,name:me.profile.name,img:Object.assign(new Image(),{onload:go,src:face(me.profile.uuid,24)})};return Object.assign(ghost,p)};
const pick=k=>{if(!M?.worlds[k])return false;w=k;[...$('mw').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===w));return true};
const fly=(a,b,k)=>{follow=null;if(k)s=Math.max(s,k);if(still)[cx,cz]=[a,b];else glide=[a,b];crew();go()};
const zoom=(k,X=W/2,Y=H/2)=>{glide=null;const a=cx+(X-W/2)/s,b=cz+(Y-H/2)/s;s=Math.min(8,Math.max(.03,s*k));if(!follow){cx=a-(X-W/2)/s;cz=b-(Y-H/2)/s}go()};
const D=new Map();let gap=0,went=0;
c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);D.set(e.pointerId,[e.offsetX,e.offsetY]);gap=went=0;glide=null});
c.addEventListener('pointermove',e=>{$('mxy').textContent=`X ${Math.round(cx+(e.offsetX-W/2)/s)}, Z ${Math.round(cz+(e.offsetY-H/2)/s)}`;const o=D.get(e.pointerId);if(!o)return;if(D.size===1){const a=e.offsetX-o[0],b=e.offsetY-o[1];went+=Math.abs(a)+Math.abs(b);if(went>6&&follow){follow=null;crew()}cx-=a/s;cz-=b/s;go()}D.set(e.pointerId,[e.offsetX,e.offsetY]);if(D.size===2){const[a,b]=[...D.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=d}});
c.addEventListener('pointerup',e=>{if(went<6){let hit=false;if($('mp').checked)for(const f of F.values())if(f.world===w&&Math.abs(sx(f.ax)-e.offsetX)<20&&Math.abs(sz(f.az)-e.offsetY)<20){chase(f.id);hit=true;break}if(!hit)town(e.offsetX,e.offsetY)}D.delete(e.pointerId);gap=0});c.addEventListener('pointercancel',e=>{D.delete(e.pointerId);gap=0});
c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.offsetX,e.offsetY)},{passive:false});
c.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();fly((glide?.[0]??cx)+m[0]*120/s,(glide?.[1]??cz)+m[1]*120/s)}if(e.key==='+'||e.key==='=')zoom(1.4);if(e.key==='-')zoom(1/1.4)});
$('zi').onclick=()=>zoom(1.6);$('zo').onclick=()=>zoom(1/1.6);for(const i of['mt','mp','mwp','mh','msh'])$(i).onchange=go;
$('mhide').onclick=()=>{const q=$('mside').classList.toggle('shut');$('mhide').textContent=q?'Open':'Hide';$('mhide').setAttribute('aria-expanded',!q)};if(innerWidth<700)$('mhide').click();
$('mw').onclick=e=>{const k=e.target.dataset.w;if(k&&pick(k)){follow=null;glide=null;[cx,cz]=k==='overworld'?M.spawn:[0,0];crew();go()}};
$('ms').onclick=()=>{if(M&&pick('overworld'))fly(...M.spawn,1)};
$('ml').onclick=e=>BTB.copy(e.currentTarget,`${location.origin}${location.pathname}?w=${w}&x=${Math.round(cx)}&z=${Math.round(cz)}&s=${+s.toFixed(2)}`,'Link copied');
$('mm').onclick=()=>{const p=me?.spot;if(p&&F.has(me.profile.uuid))chase(me.profile.uuid);else if(p&&pick(p.world))fly(p.x,p.z,1);else say(!BTB.signedIn()?'Sign in first. Type /site in game.':p?'You’re in a world the map doesn’t show.':'You’re not in the game right now.')};
$('mg').addEventListener('submit',e=>{e.preventDefault();say('');const q=$('mq').value.trim(),v=/^-?\d+\D+-?\d+(\D+-?\d+)?$/.test(q)&&q.match(/-?\d+/g);if(v)return fly(+v[0],+v[v.length-1],1);const l=q.toLowerCase(),f=l&&[...F.values()].find(p=>p.name.toLowerCase().startsWith(l));if(f)return chase(f.id);const t=l&&M?.towns.find(t=>t.name.toLowerCase().includes(l)),k=t&&Object.entries(t.chunks)[0];if(k&&pick(plain(k[0])))return fly(k[1][0]*16+8,k[1][1]*16+8,1);const p=l&&M?.warps.find(p=>p.name.toLowerCase().includes(l));if(p&&pick(plain(p.world)))return fly(p.x,p.z,1);say('Nothing by that name. Try a town, a player, a warp, or two numbers such as 120 -340.')});
function chase(id){const p=F.get(id);if(!p||!pick(p.world))return;follow=follow===id?null:id;glide=null;s=Math.max(s,1);say(follow?`Following ${p.name}. Drag the map to stop.`:'');crew();go()}
$('mo').onclick=e=>{const b=e.target.closest('[data-p]');if(b)chase(b.dataset.p)};
async function town(X,Y){const a=Math.floor((cx+(X-W/2)/s)/16),b=Math.floor((cz+(Y-H/2)/s)/16),t=$('mt').checked&&M?.towns.find(t=>Object.entries(t.chunks).some(([k,C])=>{if(plain(k)!==w)return false;for(let i=0;i<C.length;i+=2)if(C[i]===a&&C[i+1]===b)return true;return false}));if(!t){$('mt2').hidden=true;return}
  const d=await BTB.live().catch(()=>null),i=d?.towns?.find(k=>k.name===t.name);$('mt2').innerHTML=`<button class="mini" aria-label="Close">Close</button><h2>${esc(t.name)}</h2>${i?`<p>Mayor ${esc(i.mayor)}${i.nation?`, part of ${esc(i.nation)}`:''}</p><p>${i.residents} resident${i.residents===1?'':'s'}, ${i.chunks} chunks</p><p>${i.open?`Open to all: <code>/town join ${esc(t.name)}</code>`:'Ask the mayor for an invite'}</p>`:''}`;$('mt2').hidden=false;$('mt2').firstChild.onclick=()=>$('mt2').hidden=true}
$('msl').onclick=e=>{const h=SH.find(h=>h.key===e.target.closest('[data-k]')?.dataset.k);if(!h)return;if(h.x!==undefined&&pick(h.world))fly(h.x,h.z,1);else say(`It’s somewhere in ${h.area}. The exact spot isn’t shared.`)};
let shown='';function crew(){const L=[...F.values()].sort((a,b)=>a.name.localeCompare(b.name));$('mcount').textContent=L.length||'';const h=L.map(p=>`<button data-p="${esc(p.id)}" aria-pressed="${follow===p.id}"><img src="${face(p.id,32)}" alt="" onerror="this.style.visibility='hidden'"><span>${esc(p.name)}</span><u title="Health"><s style="width:${Math.min(100,100*p.hp/(p.max||20))}%"></s></u></button>`).join('')||'<p>Nobody’s on the map right now.</p>';if(h!==shown){shown=h;$('mo').innerHTML=h}}
const SKY=[[0,'#e88a5a','#f7d08a'],[1500,'#3f7fd0','#b4dcf6'],[11000,'#3f7fd0','#b4dcf6'],[12800,'#6a3d86','#f09a6a'],[14000,'#0d0a2e','#2c1a63'],[22000,'#0d0a2e','#2c1a63'],[23400,'#6a3d86','#f09a6a'],[24000,'#e88a5a','#f7d08a']];
function sky(d){const t=d.clock,h=Math.floor(t/1000+6)%24,m=Math.floor(t%1000*.06),i=SKY.findLastIndex(k=>t>=k[0]),n=t>=13000&&t<23000,p=n?(t-13000)/10000:((t+1000)%24000)/14000,e=$('sky').style;e.setProperty('--s1',SKY[i][1]);e.setProperty('--s2',SKY[i][2]);e.setProperty('--p',Math.min(1,Math.max(0,p)));e.setProperty('--up',Math.max(0,Math.sin(Math.PI*p)));$('mclock').textContent=`Day ${d.day.toLocaleString('en-US')}, ${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`;$('mweather').textContent={clear:n?'Clear night':'Clear skies',rain:'Raining',thunder:'Thunderstorm'}[d.weather]||'';dark=w!=='overworld'?0:n?.5:t>11800&&t<24000?.22:d.weather!=='clear'?.15:0}
async function who(){
  let d;try{const r=await fetch('api/players');if(!r.ok)return;d=await r.json()}catch{return}if(!Array.isArray(d.players))return;
  const S=new Set();for(const p of d.players){S.add(p.id);const o=F.get(p.id);if(o){if(o.world!==p.world||Math.hypot(o.x-p.x,o.z-p.z)>300){o.ax=p.x;o.az=p.z}Object.assign(o,p)}else{const i=new Image();i.onload=go;i.src=face(p.id,24);F.set(p.id,{...p,ax:p.x,az:p.z,img:i})}}
  for(const k of F.keys())if(!S.has(k)){F.delete(k);if(follow===k){follow=null;say('They left the map.')}}const f=F.get(follow);if(f&&f.world!==w)pick(f.world);if(d.clock!==undefined)sky(d);SH=d.shinies||[];$('msum').textContent=`${d.players.length} playing, ${SH.length} wild ${SH.length===1?'shiny':'shinies'}`;const q=SH.map(h=>`<button class="shy" data-k="${esc(h.key)}"><span>${esc(h.name)}</span><small>Level ${h.level}, ${esc(h.area)}</small></button>`).join('')||'<p>None right now.</p>';if($('msl').innerHTML!==q)$('msl').innerHTML=q;crew();go();
}
async function load(){
  try{const r=await fetch('api/map');if(!r.ok)throw r.status;M=await r.json();if(!Object.values(M.worlds).some(k=>Object.keys(k.tiles).length))say('No land is drawn yet. It fills in as players explore.')}
  catch(e){if(!M)say(e===404?'The map is turned off on the server.':'The map isn’t reachable right now. It comes back when the server is online.');return}
  if(!$('mw').children.length)$('mw').innerHTML=Object.keys(M.worlds).map(k=>`<button class="mini" data-w="${esc(k)}">${esc(NAME[k]||k.replace(/_/g,' '))}</button>`).join('');
  if(!ready){ready=true;if(!pick(w))pick(Object.keys(M.worlds)[0]);const a=num(P.get('x')),b=num(P.get('z')),z=num(P.get('s'));cx=a??M.spawn[0];cz=b??M.spawn[1];if(z)s=Math.min(8,Math.max(.03,z));else if(a!==null)s=1.5;if(P.get('q')){$('mq').value=P.get('q');$('mg').requestSubmit()}}go();
}
new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);go()}).observe(c);
const mine=async()=>{if(BTB.signedIn())me=await BTB.me().catch(()=>me);go()};load();who();mine();setInterval(()=>document.hidden||load(),12000);setInterval(()=>document.hidden||who(),3000);setInterval(()=>document.hidden||mine(),15000);document.fonts?.load('21px "Jersey 10"').then(go,()=>{});
}
