// The live map. relief.js draws the land; this file moves the camera and puts names, players and marks on top.
{
const $=i=>document.getElementById(i),c=$('mapc'),x=c.getContext('2d'),{esc}=BTB,P=new URLSearchParams(location.search),still=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=()=>innerWidth<=820;
const NAME={overworld:'Overworld',the_end:'The End',the_nether:'The Nether'},plain=v=>String(v).replace('minecraft:','').replace(/[^a-z0-9_]/g,'_'),num=v=>v!==null&&v!==''&&isFinite(v)?+v:null,say=t=>$('mn').textContent=t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let land=$('mapg');land.style.visibility='hidden';let R=null;
// No WebGL 2, or a driver that can't run it: draw the same map with the processor instead
const swap=()=>{const n=land.cloneNode(false);n.width=n.height=1;land.replaceWith(n);land=n;R=ReliefSoft(land);if(P.has('debug'))say('Simple renderer')};
try{if(!P.has('simple'))R=Relief(land)}catch(e){console.warn('WebGL map off:',e.message)}if(!R)swap();
let M=null,w=plain(P.get('w')||'overworld'),cx=0,cz=0,s=1.5,yaw=0,tilt=0,y0=64,W=0,H=0,me=null,ready=false,follow=null,glide=null,want={yaw:0,tilt:0},sun={clock:6000,weather:'clear'},day=1,wet=0,SH=[],F=new Map(),open=null,busy=false,stale=true,quality=1,last=0;
const LEAN=.92,on=i=>$(i).checked,mineId=()=>me?.profile?.uuid,face=(id,n)=>'https://mc-heads.net/avatar/'+encodeURIComponent(id)+'/'+n;

// ---- tiles. Version 1 of the mod sends flat pictures, version 2 sends color and height.
const LV=()=>{const L=M?.worlds[w];return!L?[]:M.v>=2?L.l.map((l,i)=>({T:4**i,list:l,url:(t,k,v)=>`api/tile?w=${w}&l=${i}&k=${k}&t=${t}&v=${v}`})):[{T:1,list:L.tiles,url:(t,k,v)=>`api/tile?w=${w}&t=${t}&far=0&v=${v}`},{T:8,list:L.far,url:(t,k,v)=>`api/tile?w=${w}&t=${t}&far=1&v=${v}`}]};
const Z=new Map(),BZ=new Map(),flat=()=>!(M?.v>=2),floor=()=>M?.worlds[w]?.min??-64;let loading=0;
const pull=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'})};
const reader=document.createElement('canvas').getContext('2d',{willReadFrequently:true});reader.canvas.width=reader.canvas.height=512;
const pixels=b=>{reader.clearRect(0,0,512,512);reader.drawImage(b,0,0);return reader.getImageData(0,0,512,512).data};
function tile(l,i,t){
  const id=w+'|'+i+'|'+t,v=l.list[t];let o=Z.get(id);if(!v)return null;if(!o){o={};Z.set(id,o)}o.used=performance.now();
  if(o.v!==v&&o.want!==v&&loading<8){o.want=v;loading++;Promise.all([pull(l.url(t,'c',v)),flat()?null:pull(l.url(t,'d',v))]).then(([a,d])=>{
    if(R){if(o.c){R.drop(o.c);if(o.d!==R.blank())R.drop(o.d)}o.c=R.picture(a);o.d=d?R.data(d):R.blank()}else o.pic=a;
    if(d){const q=pixels(d),h=o.h||new Int16Array(262144);let lo=9999,hi=-9999;for(let k=0,j=0;k<262144;k++,j+=4){const y=q[j]|(q[j+1]&7)<<8;h[k]=q[j]||q[j+1]||q[j+2]?y:-1;if(h[k]>=0){if(y<lo)lo=y;if(y>hi)hi=y}}o.h=h;o.lo=lo;o.hi=hi;d.close()}
    if(R)a.close();o.v=v;stale=true;go();
  }).catch(()=>{setTimeout(()=>o.want=null,5000)}).finally(()=>{loading--;stale=true;go()})}
  return o.v?o:null;
}
function trim(){const cap=phone()?44:90;if(Z.size<=cap)return;const L=[...Z].filter(e=>e[1].v).sort((a,b)=>a[1].used-b[1].used);for(const[k,o]of L.slice(0,Z.size-cap)){if(performance.now()-o.used<4000)break;if(R&&o.c){R.drop(o.c);if(o.d!==R.blank())R.drop(o.d)}Z.delete(k)}}
// Height of the land, from the finest tile that has loaded. Null where nothing is known.
function high(X,Y){for(let i=0;i<3;i++){const T=4**i,S=512*T,a=Math.floor(X/S),b=Math.floor(Y/S),o=Z.get(w+'|'+i+'|'+a+'.'+b);if(!o?.h)continue;const h=o.h[Math.floor((Y-b*S)/T)*512+Math.floor((X-a*S)/T)];if(h>=0)return h}return null}
const hue=n=>{const h=(n*137.5)%360;return`hsl(${h} 62% 58%)`};
const TONE={ocean:'#2f6fd0','frozen ocean':'#9cc8f0','warm ocean':'#35b5d8',river:'#4a8be0',plains:'#9ac65a',forest:'#3f9b46','dark forest':'#24623a',desert:'#ecd27e',beach:'#f3e2a8',jungle:'#1fb35e',savanna:'#c7b24a',taiga:'#3f8f7a',swamp:'#6b7f3c',badlands:'#d9743a','snowy plains':'#eef6ff','cherry grove':'#f3a6cf',meadow:'#7ddc8a','windswept hills':'#8d9a93','mountain peaks':'#d7dbe6',grove:'#a9d6d0'};
function biomes(a,b){const id=w+'|'+a+'.'+b,v=M?.worlds[w]?.b?.[a+'.'+b];if(!v)return null;let o=BZ.get(id);if(!o){o={};BZ.set(id,o)}if(o.v!==v&&o.want!==v){o.want=v;pull(`api/tile?w=${w}&l=b&t=${a}.${b}&v=${v}`).then(p=>{const q=pixels(p),n=new Uint16Array(262144),k=document.createElement('canvas');k.width=k.height=512;const g=k.getContext('2d'),im=g.createImageData(512,512),C=[];for(let i=0;i<262144;i++){const e=n[i]=q[i*4+1]<<8|q[i*4+2];if(!e)continue;if(!C[e]){const[,name]=M.biomes[e-1]||['','?'];reader.fillStyle='#888';reader.fillStyle=TONE[name.toLowerCase()]||hue(e);reader.fillRect(0,0,1,1);C[e]=reader.getImageData(0,0,1,1).data}im.data.set(C[e],i*4)}g.putImageData(im,0,0);o.n=n;o.pic=k;if(R){if(o.c)R.drop(o.c);o.c=R.picture(k)}o.v=v;stale=true;go()}).catch(()=>setTimeout(()=>o.want=null,5000))}return o.v?o:null}
const biome=(X,Y)=>{const o=biomes(Math.floor(X/4096),Math.floor(Y/4096));if(!o)return null;const e=o.n[(Math.floor(Y/8)&511)*512+(Math.floor(X/8)&511)];return e?M.biomes[e-1]:null};

// ---- camera. Tilted views lean back around the point in the middle of the screen.
const stretch=()=>s<1?1+(1-Math.max(s,.1))*1.4:1;
const at=(X,Y,h=y0)=>{const a=X-cx,b=Y-cz,f=-a*Math.sin(yaw)+b*Math.cos(yaw);return[W/2+(a*Math.cos(yaw)+b*Math.sin(yaw))*s,H/2+(f*Math.cos(tilt)-(h-y0)*stretch()*Math.sin(tilt))*s]};
const spot=(X,Y)=>{const h=tilt>.02?high(X,Y):null;return at(X,Y,h===null?y0:h+1)};
const ground=(px,py)=>{const a=(px-W/2)/s,b=(py-H/2)/s/Math.cos(tilt);return[cx+a*Math.cos(yaw)-b*Math.sin(yaw),cz+a*Math.sin(yaw)+b*Math.cos(yaw)]};
function under(px,py){const g=ground(px,py);if(tilt<.02)return g;const t=Math.tan(tilt)*stretch();for(let h=y0+260;h>y0-160;h-=.5){const k=(h-y0)*t,X=g[0]-Math.sin(yaw)*k,Y=g[1]+Math.cos(yaw)*k,q=high(X,Y);if(q!==null&&q+1>=h)return[X,Y]}return g}
const go=()=>{if(!busy){busy=true;requestAnimationFrame(draw)}};

// ---- names and marks
let LB=[];const label=(t,X,Y,col,p=1)=>LB.push([t,X,Y,col,p]);
function names2(){const put=[];LB.sort((a,b)=>b[4]-a[4]);x.font='400 21px "Jersey 10",sans-serif';for(const[t,X,Y,col]of LB){if(X<-150||Y<-40||X>W+150||Y>H+40)continue;const h=x.measureText(t).width/2+9;for(const d of[0,-27,27]){const r=[X-h,Y+d-13,X+h,Y+d+13];if(put.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]))continue;put.push(r);paint(t,X,Y+d,col);break}}LB=[]}
function paint(t,X,Y,col){x.font='400 21px "Jersey 10",sans-serif';const q=Math.round(x.measureText(t).width);X=Math.round(X);Y=Math.round(Y);x.fillStyle='#0f0820dd';x.fillRect(X-(q>>1)-8,Y-13,q+16,26);x.fillStyle='#a8681a';x.fillRect(X-(q>>1)-8,Y+13,q+16,2);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(t,X,Y+1)}
const GLYPH={shiny:['..ww..','..yy..','wyyyyw','wyyyyw','..yy..','..ww..'],spawn:['.gggg.','gvvvvg','gvVVvg','gvVVvg','gvVVvg','gvVVvg'],warp:['..tt..','.twwt.','twwwwt','twwwwt','.twwt.','..tt..'],home:['..rr..','.rrrr.','rrrrrr','.wwww.','.wnnw.','.wnnw.'],place:['g.gg.g','gggggg','.GGGG.','.GnnG.','.GnnG.','GGnnGG'],village:['...g..','..ggg.','.ggggg','.wwwww','.wnwtw','.wnwww']},COL={y:'#ffe9b0',g:'#ffc24b',G:'#b9b2d6',v:'#8f63ee',V:'#5a2eb3',t:'#35d3bd',w:'#f6f1ff',r:'#e8574a',n:'#5f3a1e'};
let HIT=[];
function mark(kind,X,Y,t,col,p,tap){X=Math.round(X);Y=Math.round(Y);if(X<-60||Y<-60||X>W+60||Y>H+60)return;if(tilt>.02){x.fillStyle='#0f0820';x.fillRect(X-2,Y-14,4,14);Y-=30}x.fillStyle='#0f082066';x.fillRect(X-13,Y-11,30,32);x.fillStyle='#0f0820';x.fillRect(X-15,Y-15,30,30);x.fillStyle='#a8681a';x.fillRect(X-15,Y+15,30,3);GLYPH[kind].forEach((r,b)=>[...r].forEach((k,a)=>{if(COL[k]){x.fillStyle=COL[k];x.fillRect(X-12+a*4,Y-12+b*4,4,4)}}));if(t)label(t,X,Y-29,col,p);if(tap)HIT.push([X,Y,17,tap])}

function draw(now){
  busy=false;const dt=Math.min(100,now-last||16);last=now;let moving=false;const k=1-Math.pow(.0025,dt/1000*1.6);
  if(!ready)return;
  for(const[a,b]of[['yaw',yaw],['tilt',tilt]]){let d=want[a]-b;if(Math.abs(d)<.0015||still)d=still?d:d,a==='yaw'?yaw=want.yaw:tilt=want.tilt;else{a==='yaw'?yaw+=d*k:tilt+=d*k;moving=true}}
  if(glide){cx+=(glide[0]-cx)*k;cz+=(glide[1]-cz)*k;if(glide[2])s*=Math.pow(glide[2]/s,k);if(Math.hypot(glide[0]-cx,glide[1]-cz)*s<.6&&(!glide[2]||Math.abs(s/glide[2]-1)<.004)){[cx,cz]=glide;if(glide[2])s=glide[2];glide=null}moving=true}
  const f=follow&&F.get(follow);if(f&&f.world===w&&!D.size){const a=f.ax-cx,b=f.az-cz;cx+=a*k;cz+=b*k;if(Math.hypot(a,b)*s>.5)moving=true}
  const h0=high(cx,cz);if(h0!==null){const d=h0-y0;if(Math.abs(d)>.05&&tilt>.01){y0+=d*k*.6;moving=true}else if(tilt<=.01)y0=h0}
  const L=LV();if(L.length){R?relief(L,now):plainMap(L)}
  over(now);trim();
  $('needle').style.rotate=-yaw+'rad';
  if(moving||F2)go();else if(R&&!R.soft&&!still&&!flat()&&s>2&&!document.hidden)setTimeout(go,phone()?110:60);
}
let F2=false,box=null;
function relief(L,now){
  const px=Math.min(devicePixelRatio||1,phone()?1.5:2)*quality,cw=Math.round(W*px),ch=Math.round(H*px);if(land.width!==cw||land.height!==ch){land.width=cw;land.height=ch}
  const lean=Math.tan(tilt)*stretch(),need=v=>v*s;let top=0;for(let i=L.length-1;i>0;i--)if(L[i].T*s<=(L[i].T===8?1.3:1.75)&&L[i-1].T*s<.45){top=i;break}
  const T=L[top].T,g=T*(T*s<.75?2:1);
  // the box of land that could be on screen, plus some for shadows and for hills that lean into view
  const cos=Math.cos(tilt),pts=[[0,0],[W,0],[0,H],[W,H]].map(p=>ground(...p)),pad=24*g+(flat()?0:90*lean);let a0=Math.min(...pts.map(p=>p[0]))-pad,a1=Math.max(...pts.map(p=>p[0]))+pad,b0=Math.min(...pts.map(p=>p[1]))-pad,b1=Math.max(...pts.map(p=>p[1]))+pad;
  let G=g;while((a1-a0)/G>R.max-4||(b1-b0)/G>R.max-4||(a1-a0)/G*((b1-b0)/G)>(R.area||(phone()?3.2e6:9e6)))G*=2;
  const q=box&&!stale&&box.g===G&&box.w0===w&&box.top===top&&a0>=box.ox&&b0>=box.oz&&a1<=box.ox+box.w*G&&b1<=box.oz+box.h*G;
  if(!q){
    const more=G*24;const ox=Math.floor((a0-more)/G)*G,oz=Math.floor((b0-more)/G)*G,gw=Math.min(R.max,Math.ceil((a1-ox+more)/G)),gh=Math.min(R.max,Math.ceil((b1-oz+more)/G));
    const tiles=[],wash=[];let lo=9999,hi=-9999;for(let i=L.length-1;i>=top;i--){const S=512*L[i].T;for(let a=Math.floor(ox/S);a*S<ox+gw*G;a++)for(let b=Math.floor(oz/S);b*S<oz+gh*G;b++){const o=tile(L[i],i,a+'.'+b);if(!o)continue;tiles.push({c:o.c,d:o.d,x:a*S,z:b*S,w:S});if(i===top||hi<0){lo=Math.min(lo,o.lo??0);hi=Math.max(hi,o.hi??0)}}}
    if(on('mb')&&M.biomes)for(let a=Math.floor(ox/4096);a*4096<ox+gw*G;a++)for(let b=Math.floor(oz/4096);b*4096<oz+gh*G;b++){const o=biomes(a,b);if(o)wash.push({c:o.c,x:a*4096,z:b*4096,w:4096,a:.42})}
    R.lay(ox,oz,gw,gh,G,tiles,wash,towns(G));box={ox,oz,w:gw,h:gh,g:G,w0:w,top,lo:hi<0?0:lo,hi:hi<0?1:hi};stale=false;
  }
  // the sun follows the server's clock. It never sinks so low that the land can't be read.
  const real=$('mlight').value,t=real==='day'?5200:real==='night'?18000:sun.clock,night=t>=13000&&t<23000,p=night?(t-13000)/10000:((t+1000)%24000)/14000,el=Math.max(.36,Math.sin(Math.PI*p)*1.02),az=Math.PI*(p-.5)*.8,wantDay=w!=='overworld'?1:real==='day'?1:t<12000?1:t<13600?1-(t-12000)/1600:t<22400?0:Math.min(1,(t-22400)/1500);
  day+=(wantDay-day)*.12;if(Math.abs(wantDay-day)>.01)F2=true;else{day=wantDay;F2=false}wet=real==='live'&&sun.weather!=='clear'&&w==='overworld'?1:0;const l=Math.cos(el),S3=[Math.sin(az)*l,Math.sin(el),0],back=Math.min(1,tilt/.6);S3[0]-=.18;/* the light falls from the top of a flat map, and over your shoulder once it's tilted */const fz=Math.cos(az)*l*.75+.12,sx=S3[0],zz=fz*(back*2-1);S3[0]=sx*Math.cos(yaw)-zz*Math.sin(yaw);S3[2]=sx*Math.sin(yaw)+zz*Math.cos(yaw);if(Math.hypot(S3[0],S3[2])<.05)S3[0]=.05;const n=Math.hypot(...S3);
  R.light({x:cx,z:cz,ox:box.ox,oz:box.oz,w:box.w,h:box.h,g:box.g,s,px,yaw,tilt:flat()?0:tilt,y:y0+(tilt>.02?1:0),ex:stretch(),hi:box.hi,lo:box.lo,time:still?0:now/1000%3600,day:Math.max(0,day),wet,sun:S3.map(v=>v/n),flat:flat(),sky:M.worlds[w].sky!==false});
}
// Without WebGL the map is still there, only flat.
function plainMap(L){const e=land.getContext('2d');if(!e)return;if(land.width!==W){land.width=W;land.height=H}e.fillStyle='#150d2a';e.fillRect(0,0,W,H);const top=s<.35&&L[1]?1:0;for(let i=L.length-1;i>=top;i--){const S=512*L[i].T;for(let a=Math.floor((cx-W/2/s)/S);(a*S-cx)*s<W/2;a++)for(let b=Math.floor((cz-H/2/s)/S);(b*S-cz)*s<H/2;b++){const o=tile(L[i],i,a+'.'+b);if(o){const[X,Y]=at(a*S,b*S);e.drawImage(o.pic,X,Y,S*s+1,S*s+1)}}}}
const rgb=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];
// Towns are painted onto the ground itself, so they follow the hills when you tilt.
function towns(G){if(!on('mt'))return[];const fill=[],line=[],k=Math.max(G,Math.ceil(3.4/s));for(const t of M.towns){const e=Object.entries(t.chunks).find(q=>plain(q[0])===w);if(!e)continue;const C=e[1],col=rgb(t.colour),S=new Set();for(let i=0;i<C.length;i+=2)S.add(C[i]+','+C[i+1]);for(let i=0;i<C.length;i+=2){const a=C[i],b=C[i+1],X=a*16,Y=b*16;fill.push([X,Y,16,16,...col,.32,false]);if(!S.has(a+','+(b-1)))line.push([X,Y,16,k,...col,1,true]);if(!S.has(a+','+(b+1)))line.push([X,Y+16-k,16,k,...col,1,true]);if(!S.has((a-1)+','+b))line.push([X,Y,k,16,...col,1,true]);if(!S.has((a+1)+','+b))line.push([X+16-k,Y,k,16,...col,1,true])}}return[...fill,...line]}

function over(now){
  x.clearRect(0,0,W,H);HIT=[];if(!M)return;
  if(on('mt'))for(const t of M.towns){const e=Object.entries(t.chunks).find(q=>plain(q[0])===w);if(!e)continue;const C=e[1],k=C.length/2;let mx=0,mz=0;for(let i=0;i<C.length;i+=2){mx+=C[i];mz+=C[i+1]}const[X,Y]=spot((mx/k+.5)*16,(mz/k+.5)*16);label(t.name,X,Y,'#'+t.colour.toString(16).padStart(6,'0')==='#000000'?'#fff':'#fff',3)}
  if(on('mpl')&&s>.12)for(const p of M.places||[])if(p.world===w){const[X,Y]=spot(p.x,p.z);mark(p.kind==='village'?'village':'place',X,Y,s>.6?p.name:'','#e4dcff',1,()=>card(p.x,p.z,p))}
  if(on('mwp')){if(w==='overworld')mark('spawn',...spot(...M.spawn),'Spawn','#ffc24b',2);for(const p of M.warps)if(plain(p.world)===w)mark('warp',...spot(p.x,p.z),p.name,'#8df0df')}
  if(on('mh'))for(const h of me?.profile?.homes||[])if(plain(h.world)===w)mark('home',...spot(h.x,h.z),h.name,'#ffc3dd');
  if(on('msh'))for(const h of SH){if(h.world!==w||h.x===undefined)continue;const[X,Y]=spot(h.x,h.z),r=Math.max(20,90*s),v=r*Math.cos(tilt);if(X<-r||Y<-r||X>W+r||Y>H+r)continue;x.fillStyle='#ffc24b1f';x.beginPath();x.ellipse(X,Y,r,v,0,0,7);x.fill();x.strokeStyle='#0f0820';x.lineWidth=6;x.stroke();x.strokeStyle='#ffc24b';x.lineWidth=3;x.setLineDash([12,8]);x.stroke();x.setLineDash([]);x.lineWidth=1;mark('shiny',X,Y,'Shiny '+h.name,'#ffc24b',5)}
  const mine=mineId();if(on('mp')){const all=[...F.values()];if(me?.spot&&me.online&&!F.has(mine))all.push(self());for(const f of all){if(f.world!==w)continue;const dx=f.x-f.ax,dz=f.z-f.az;if(!still&&Math.abs(dx)+Math.abs(dz)>.3){f.ax+=dx*.05;f.az+=dz*.05;go()}else{f.ax=f.x;f.az=f.z}
    if(on('mtr')&&f.trail?.length>1){x.lineCap=x.lineJoin='round';let b=spot(f.ax,f.az);for(let i=f.trail.length-1;i>=0;i--){const a=spot(...f.trail[i]);x.globalAlpha=.75*(i+1)/f.trail.length;x.strokeStyle='#0f0820';x.lineWidth=6;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();x.strokeStyle=f.id===mine?'#4fe0c9':'#ffc24b';x.lineWidth=3;x.stroke();b=a}x.globalAlpha=1;x.lineWidth=1}
    let[X,Y]=(tilt>.02?at(f.ax,f.az,Math.max(high(f.ax,f.az)??y0,f.y===undefined?0:f.y-floor())):spot(f.ax,f.az)).map(Math.round),you=f.id===mine;if(X<-60||Y<-60||X>W+60||Y>H+60)continue;
    if(f.yaw!==undefined){const a=(f.yaw+90)*Math.PI/180+yaw*-1;x.save();x.translate(X,Y);x.rotate(a);x.fillStyle='#0f0820';x.beginPath();x.moveTo(37,0);x.lineTo(20,-13);x.lineTo(20,13);x.fill();x.fillStyle=you?'#4fe0c9':'#ffc24b';x.beginPath();x.moveTo(32,0);x.lineTo(21,-8);x.lineTo(21,8);x.fill();x.restore()}
    x.fillStyle='#0f0820';x.fillRect(X-19,Y-19,38,38);x.fillStyle=follow===f.id?'#fff':you?'#4fe0c9':'#ffc24b';x.fillRect(X-16,Y-16,32,32);x.fillStyle='#3a2873';x.fillRect(X-12,Y-12,24,24);if(f.img?.complete&&f.img.naturalWidth){x.imageSmoothingEnabled=false;x.drawImage(f.img,X-12,Y-12,24,24)}
    label(you?'You':f.name,X,Y+38,you?'#7deedb':'#fff',you?9:follow===f.id?8:4);if(f.max){x.fillStyle='#0f0820';x.fillRect(X-19,Y+17,38,7);x.fillStyle='#e8574a';x.fillRect(X-17,Y+19,Math.round(34*Math.min(1,f.hp/f.max)),3)}if(!you||F.has(f.id))HIT.push([X,Y,20,()=>chase(f.id)])}}
  if(open){const[X,Y]=spot(open[0],open[1]);x.strokeStyle='#0f0820';x.lineWidth=6;x.strokeRect(X-9,Y-9,18,18);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(X-9,Y-9,18,18);x.lineWidth=1}
  names2();const n=[5,10,25,50,100,250,500,1000,2500].findLast(v=>v*s<130)||5;$('scale').style.width=n*s+'px';$('scalet').textContent=n.toLocaleString('en-US')+' blocks';
}
let ghost=null;const self=()=>{const p=me.spot;ghost||={id:me.profile.uuid,ax:p.x,az:p.z,name:me.profile.name,img:Object.assign(new Image(),{onload:go,src:face(me.profile.uuid,24)})};return Object.assign(ghost,p)};

// ---- moving around
const redo=()=>{stale=true;go()},pick=k=>{if(!M?.worlds[k])return false;if(w!==k){w=k;stale=true;y0=high(cx,cz)??(k==='the_nether'?70:128)}[...$('mw').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===w));$('mb').disabled=!M.worlds[w].b;return true};
const fly=(a,b,k)=>{follow=null;const z=k?Math.max(s,k):0;if(still){[cx,cz]=[a,b];if(z)s=z}else glide=[a,b,z];lists();go()};
const zoom=(k,X=W/2,Y=H/2)=>{glide=null;const a=ground(X,Y);s=clamp(s*k,.025,24);if(!follow){const b=ground(X,Y);cx+=a[0]-b[0];cz+=a[1]-b[1]}go()};
const lean=v=>{want.tilt=v;if(!v){const n=Math.round(yaw/(2*Math.PI))*2*Math.PI;want.yaw=n}$('m3').setAttribute('aria-pressed',v>0);if(v&&s<1.2)glide=[cx,cz,1.6];go()};
const D=new Map();let gap=0,twist=0,went=0,spin=false;
c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);D.set(e.pointerId,[e.offsetX,e.offsetY]);gap=went=0;twist=null;glide=null;spin=e.button===2||e.shiftKey});
c.addEventListener('contextmenu',e=>e.preventDefault());
c.addEventListener('pointermove',e=>{if(!D.size&&e.pointerType==='mouse'){hover=[e.offsetX,e.offsetY];soon()}const o=D.get(e.pointerId);if(!o)return;const X=e.offsetX,Y=e.offsetY;
  if(D.size===1){const a=X-o[0],b=Y-o[1];went+=Math.abs(a)+Math.abs(b);if(spin&&!flat()&&R){want.yaw=yaw=yaw-a*.006;want.tilt=tilt=clamp(tilt-b*.006,0,1.12);$('m3').setAttribute('aria-pressed',tilt>.02)}else{if(went>6&&follow){follow=null;lists()}const f=b/s/Math.cos(tilt);cx-=a/s*Math.cos(yaw)-f*Math.sin(yaw);cz-=a/s*Math.sin(yaw)+f*Math.cos(yaw)}go()}
  D.set(e.pointerId,[X,Y]);
  if(D.size===2){went=99;const[a,b]=[...D.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),t=Math.atan2(a[1]-b[1],a[0]-b[0]);if(gap){zoom(d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);if(want.tilt>.05&&twist!==null){let q=t-twist;q=Math.atan2(Math.sin(q),Math.cos(q));want.yaw=yaw=yaw-q}}gap=d;twist=t}});
const lift=e=>{D.delete(e.pointerId);gap=0;twist=null};
c.addEventListener('pointerup',e=>{if(went<6&&!spin){const X=e.offsetX,Y=e.offsetY,h=[...HIT].reverse().find(h=>Math.abs(h[0]-X)<h[2]+4&&Math.abs(h[1]-Y)<h[2]+4);h?h[3]():card(...under(X,Y))}lift(e)});c.addEventListener('pointercancel',lift);
c.addEventListener('dblclick',e=>zoom(2,e.offsetX,e.offsetY));
c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.offsetX,e.offsetY)},{passive:false});
c.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();const a=m[0]*120/s,b=m[1]*120/s;fly((glide?.[0]??cx)+a*Math.cos(yaw)-b*Math.sin(yaw),(glide?.[1]??cz)+a*Math.sin(yaw)+b*Math.cos(yaw))}const k=e.key.toLowerCase();if(k==='+'||k==='=')zoom(1.4);if(k==='-')zoom(1/1.4);if(k==='t')$('m3').click();if((k==='q'||k==='e')&&tilt>.02){want.yaw+=k==='q'?-.4:.4;go()}if(k==='escape')shut()});
let hover=null,wait=0;const soon=()=>{if(!wait)wait=setTimeout(()=>{wait=0;if(!hover||!M)return;const[a,b]=under(...hover),h=high(a,b),n=M.biomes&&biome(a,b);$('mxy').textContent=`X ${Math.floor(a)}${h!==null?`, Y ${h+floor()}`:''}, Z ${Math.floor(b)}${n?' · '+n[1]:''}`},60)};
$('zi').onclick=()=>zoom(1.6);$('zo').onclick=()=>zoom(1/1.6);for(const i of['mt','mp','mwp','mh','msh','mpl','mtr','mb'])$(i).onchange=()=>{redo();try{localStorage.setItem('btb-layers',JSON.stringify(Object.fromEntries(['mt','mp','mwp','mh','msh','mpl','mtr','mb'].map(i=>[i,on(i)]))))}catch{}};
try{for(const[k,v]of Object.entries(JSON.parse(localStorage.getItem('btb-layers')||'{}')))if($(k))$(k).checked=v;$('mlight').value=localStorage.getItem('btb-light')||'live'}catch{}
$('mlight').onchange=()=>{try{localStorage.setItem('btb-light',$('mlight').value)}catch{}go()};
$('m3').onclick=()=>{if(!R||flat())return say(R?'3D needs Badge Link 2 on the server.':'Your browser can’t show the 3D view.');lean(want.tilt>.05?0:LEAN)};$('mcomp').onclick=()=>{want.yaw=Math.round(yaw/(2*Math.PI))*2*Math.PI;go()};
$('mfull').onclick=()=>{const a=document.querySelector('.atlas');if(document.fullscreenElement)document.exitFullscreen();else if(a.requestFullscreen)a.requestFullscreen().catch(()=>{});else say('Your browser doesn’t do full screen here.')};
$('mphoto').onclick=()=>{if(!R||!M)return;relief(LV(),performance.now());const k=document.createElement('canvas'),n=land.width/W;k.width=land.width;k.height=land.height;const g=k.getContext('2d');g.drawImage(land,0,0);g.scale(n,n);g.font='400 30px "Jersey 10",sans-serif';const t='Cobblemon: Beyond the Badge',q=g.measureText(t).width;g.fillStyle='#0f0820dd';g.fillRect(16,H-60,q+28,44);g.fillStyle='#ffc24b';g.textBaseline='middle';g.fillText(t,30,H-37);k.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='beyond-the-badge-map.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)})};
const tabs=[...document.querySelectorAll('#mtabs button')],side=$('mside');
function tab(n,force){const was=tabs.find(b=>b.getAttribute('aria-selected')==='true');const same=was?.dataset.tab===n&&!side.classList.contains('shut');side.classList.toggle('shut',same&&!force);tabs.forEach(b=>{const o=b.dataset.tab===n;b.setAttribute('aria-selected',o);$('t-'+b.dataset.tab).hidden=!o})}
tabs.forEach(b=>b.onclick=()=>tab(b.dataset.tab));if(phone())side.classList.add('shut');
$('mw').onclick=e=>{const k=e.target.dataset.w;if(k&&pick(k)){shut();follow=null;glide=null;const S=M.worlds[k],q=k==='overworld'?M.spawn:k==='the_nether'?M.spawn.map(v=>v/8):[0,0];[cx,cz]=q;lists();redo()}};
$('ms').onclick=()=>{if(M&&pick('overworld'))fly(...M.spawn,1.5)};
$('mm').onclick=()=>{const p=me?.spot;if(p&&F.has(mineId()))chase(mineId());else if(p&&pick(p.world))fly(p.x,p.z,1.5);else say(!BTB.signedIn()?'Sign in first. Type /site in game.':p?'You’re in a world the map doesn’t show.':'You’re not in the game right now.')};
const here=(a=cx,b=cz)=>`${location.origin}${location.pathname}?w=${w}&x=${Math.round(a)}&z=${Math.round(b)}&s=${+s.toFixed(2)}${tilt>.05?`&d=${+yaw.toFixed(2)}`:''}`;
$('mg').addEventListener('submit',e=>{e.preventDefault();say('');const q=$('mq').value.trim(),v=/^-?\d+\D+-?\d+(\D+-?\d+)?$/.test(q)&&q.match(/-?\d+/g);if(phone())side.classList.add('shut');$('mq').blur();if(v)return fly(+v[0],+v[v.length-1],1.5);const l=q.toLowerCase(),f=l&&[...F.values()].find(p=>p.name.toLowerCase().startsWith(l));if(f)return chase(f.id);const t=l&&M?.towns.find(t=>t.name.toLowerCase().includes(l));if(t)return toTown(t.name);const p=l&&[...(M?.warps||[]),...(M?.places||[])].find(p=>p.name.toLowerCase().replace('’',"'").includes(l));if(p&&pick(plain(p.world)))return fly(p.x,p.z,1.5);say('Nothing by that name. Try a town, player, place or two numbers such as 120 -340.')});
function toTown(n){const t=M.towns.find(t=>t.name===n),k=t&&Object.entries(t.chunks)[0];if(!k||!pick(plain(k[0])))return;let a=0,b=0;const C=k[1];for(let i=0;i<C.length;i+=2){a+=C[i];b+=C[i+1]}fly((a/C.length*2+.5)*16,(b/C.length*2+.5)*16,1.5)}
function chase(id){const p=F.get(id);if(!p||!pick(p.world))return;follow=follow===id?null:id;glide=null;if(s<1.5)s=1.5;say(follow?`Following ${p.name}. Drag the map to stop.`:'');if(phone())side.classList.add('shut');lists();go()}

// ---- the card you get when you tap the land
let dex=null;const dexGet=()=>dex||=fetch('data/pokedex.json').then(r=>r.json()).catch(()=>(dex=null,[]));const shut=()=>{open=null;$('mt2').hidden=true;go()};
let again=0;async function card(X,Y,place){
  const a=Math.floor(X),b=Math.floor(Y),h=high(a,b),n=M?.biomes?biome(a,b):null,A=a>>4,B=b>>4,t=M?.towns.find(t=>Object.entries(t.chunks).some(([k,C])=>{if(plain(k)!==w)return false;for(let i=0;i<C.length;i+=2)if(C[i]===A&&C[i+1]===B)return true;return false}));
  if(h===null&&!t&&!place)return shut();if(!n&&M?.worlds[w]?.b?.[Math.floor(a/4096)+'.'+Math.floor(b/4096)]&&again<14){again++;open=[a,b];go();return setTimeout(()=>open&&open[0]===a&&open[1]===b&&card(X,Y,place),180)}again=0;open=[a,b];const o=$('mt2'),tag=open;let near=[...F.values()].find(p=>p.world===w&&Math.hypot(p.x-a,p.z-b)<60);
  const head=place?.name||t?.name||n?.[1]||'This spot';
  o.innerHTML=`<button class="mini" id="mx" aria-label="Close">Close</button><h2>${esc(head)}</h2>${place?`<p>${place.who?`Found by <b>${esc(place.who)}</b>`:'Found'}${place.time?` on ${new Date(place.time).toLocaleDateString('en-US',{month:'long',day:'numeric'})}`:''}</p>`:''}<div id="mtown"></div><p class="xyz"><b>X</b> ${a}${h!==null?` <b>Y</b> ${h+floor()}`:''} <b>Z</b> ${b}${n&&head!==n[1]?`<br>${esc(n[1])}`:''}</p>${near?`<p>${esc(near.name)} is close by.</p>`:''}<div id="mlive"></div><p class="acts"><button class="mini" id="mcxy">Copy coordinates</button><button class="mini" id="mclk">Copy link</button></p>`;o.hidden=false;if(phone())side.classList.add('shut');
  $('mx').onclick=shut;$('mcxy').onclick=e=>BTB.copy(e.currentTarget,`${a}${h!==null?' '+(h+floor()+1):''} ${b}`,'Copied');$('mclk').onclick=e=>BTB.copy(e.currentTarget,here(a,b),'Copied');go();
  if(t){const d=await BTB.live().catch(()=>null),i=d?.towns?.find(k=>k.name===t.name);if(i&&open===tag)$('mtown').innerHTML=`<p><i class="dot" style="background:#${t.colour.toString(16).padStart(6,'0')}"></i>${head===t.name?'':`Part of <b>${esc(t.name)}</b>. `}Mayor ${esc(i.mayor)}${i.nation?`, ${esc(i.nation)}`:''}<br>${i.residents} resident${i.residents===1?'':'s'}, ${i.chunks} chunks</p><p>${i.open?`Open to all: <code>/town join ${esc(t.name)}</code>`:'Ask the mayor for an invite.'}</p>`}
  if(n){const sea=/Ocean|River/.test(n[1]),fit=q=>q[0]===n[1]&&!q[4]&&(sea?q[1]!=='Land'&&q[1]!=='Fishing'&&q[1]!=='On lava':q[1]==='Land');const L=(await dexGet()).map(p=>({p,c:Math.max(0,...p.w.filter(fit).map(q=>q[2]))})).filter(q=>q.c>0);if(open!==tag||!L.length)return;const power=q=>q.p.s.reduce((a,b)=>a+b,0),best=L.filter(q=>!q.p.k&&q.c>=.01).sort((a,b)=>power(b)-power(a)).slice(0,5),often=[...L].sort((a,b)=>b.c-a.c).slice(0,5),row=q=>`<li><a href="pokedex#${esc(q.p.id)}">${esc(q.p.name)}</a><span>${esc(BTB.one(q.c))}</span></li>`;$('mlive').innerHTML=`<h3>Seen here most</h3><ul>${often.map(row).join('')}</ul><h3>Best catches</h3><ul>${best.map(row).join('')}</ul>`}
}

// ---- lists beside the map
const fill=(id,h)=>{const o=$(id);if(o.dataset.was!==h){o.dataset.was=h;o.innerHTML=h}};
function lists(){
  const L=[...F.values()].sort((a,b)=>a.name.localeCompare(b.name));$('mcount').textContent=L.length||'';$('mscount').textContent=SH.length||'';
  fill('mo',L.map(p=>`<button data-p="${esc(p.id)}" aria-pressed="${follow===p.id}"><img src="${face(p.id,32)}" alt="" onerror="this.style.visibility='hidden'"><span>${esc(p.name)}</span><small>${esc(p.riding?'Riding: '+p.riding:p.world!==w?NAME[p.world]||p.world:'')}</small><u title="Health"><s style="width:${Math.min(100,100*p.hp/(p.max||20))}%"></s></u></button>`).join('')||'<p>Nobody’s on the map right now.</p>');
  fill('msl',SH.map(h=>`<button class="shy" data-k="${esc(h.key)}"><span>${esc(h.name)}</span><small>Level ${h.level}, ${esc(h.area)}</small></button>`).join('')||'<p>None right now. They show up here the moment one spawns.</p>');
  if(M){fill('mtl',M.towns.map(t=>`<button class="shy" data-t="${esc(t.name)}"><span><i class="dot" style="background:#${t.colour.toString(16).padStart(6,'0')}"></i>${esc(t.name)}</span><small>${t.residents} resident${t.residents===1?'':'s'}</small></button>`).join('')||'<p>No towns yet. <a href="towns">Start the first one.</a></p>');
    const S=M.places||[],K=[...new Set(S.filter(p=>p.kind!=='village').map(p=>p.name))];$('mfound').textContent=M.v>=2?`${K.length} of 10 kinds found so far. Walk into one to put it on the map.`:'';fill('mpll',S.map((p,i)=>[p,i]).filter(q=>q[0].kind!=='village').reverse().map(([p,i])=>`<button class="shy" data-i="${i}"><span>${esc(p.name)}</span><small>${p.who?'Found by '+esc(p.who):'Found'}</small></button>`).join('')||'<p>Nobody has found one of the forgotten places yet.</p>')}
}
$('mo').onclick=e=>{const b=e.target.closest('[data-p]');if(b)chase(b.dataset.p)};const hop=()=>{if(phone())side.classList.add('shut')};
$('msl').onclick=e=>{const h=SH.find(h=>h.key===e.target.closest('[data-k]')?.dataset.k);if(!h)return;if(h.x!==undefined&&pick(h.world)){hop();fly(h.x,h.z,1.5)}else say(`It’s somewhere in ${h.area}. The exact spot isn’t shared.`)};
$('mtl').onclick=e=>{const b=e.target.closest('[data-t]');if(b){hop();toTown(b.dataset.t)}};$('mpll').onclick=e=>{const b=e.target.closest('[data-i]'),p=b&&M.places[b.dataset.i];if(p&&pick(p.world)){hop();fly(p.x,p.z,1.5);card(p.x,p.z,p)}};
const SKY=[[0,'#e88a5a','#f7d08a'],[1500,'#3f7fd0','#b4dcf6'],[11000,'#3f7fd0','#b4dcf6'],[12800,'#6a3d86','#f09a6a'],[14000,'#0d0a2e','#2c1a63'],[22000,'#0d0a2e','#2c1a63'],[23400,'#6a3d86','#f09a6a'],[24000,'#e88a5a','#f7d08a']];
function sky(d){sun=d;const t=d.clock,h=Math.floor(t/1000+6)%24,m=Math.floor(t%1000*.06),i=SKY.findLastIndex(k=>t>=k[0]),n=t>=13000&&t<23000,p=n?(t-13000)/10000:((t+1000)%24000)/14000,e=$('sky').style;e.setProperty('--s1',SKY[i][1]);e.setProperty('--s2',SKY[i][2]);e.setProperty('--p',clamp(p,0,1));e.setProperty('--up',Math.max(0,Math.sin(Math.PI*p)));$('mclock').textContent=`Day ${d.day.toLocaleString('en-US')}, ${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`;$('mweather').textContent={clear:n?'Clear night':'Clear skies',rain:'Raining',thunder:'Thunderstorm'}[d.weather]||''}
async function who(){
  let d;try{const r=await fetch('api/players');if(!r.ok)return;d=await r.json()}catch{return}if(!Array.isArray(d.players))return;
  const S=new Set();for(const p of d.players){S.add(p.id);let o=F.get(p.id);if(o){const far=o.world!==p.world||Math.hypot(o.x-p.x,o.z-p.z)>300;if(far){o.ax=p.x;o.az=p.z;o.trail=[]}const e=o.trail[o.trail.length-1];if(!e||Math.hypot(e[0]-p.x,e[1]-p.z)>4)o.trail.push([p.x,p.z]);if(o.trail.length>60)o.trail.shift();delete o.riding;Object.assign(o,p)}else{const i=new Image();i.onload=go;i.src=face(p.id,24);F.set(p.id,{...p,ax:p.x,az:p.z,img:i,trail:[[p.x,p.z]]})}}
  for(const k of F.keys())if(!S.has(k)){F.delete(k);if(follow===k){follow=null;say('They left the map.')}}const f=F.get(follow);if(f&&f.world!==w)pick(f.world);if(d.clock!==undefined)sky(d);SH=d.shinies||[];lists();go();
}
let sig='';async function load(){
  try{const r=await fetch('api/map');if(!r.ok)throw r.status;M=await r.json()}
  catch(e){if(!M)say(e===404?'The map is turned off on the server.':'The map isn’t reachable right now. It comes back when the server is online.');return}
  if(!Object.values(M.worlds).some(k=>Object.keys(k.l?.[0]||k.tiles||{}).length))say('No land is drawn yet. It fills in as players explore.');$('mleft').textContent=M.left>50?`The server is still drawing older land. ${M.left.toLocaleString('en-US')} chunks to go.`:'';
  if(!$('mw').children.length)$('mw').innerHTML=Object.keys(M.worlds).sort((a,b)=>['overworld','the_nether','the_end'].indexOf(a)-['overworld','the_nether','the_end'].indexOf(b)).map(k=>`<button data-w="${esc(k)}">${esc(NAME[k]||k.replace(/_/g,' '))}</button>`).join('');
  document.querySelectorAll('.v2').forEach(e=>e.hidden=flat());
  if(!ready){if(!pick(w))pick(Object.keys(M.worlds)[0]);const a=num(P.get('x')),b=num(P.get('z')),z=num(P.get('s')),d=num(P.get('d'));cx=a??M.spawn[0];cz=b??M.spawn[1];if(z)s=clamp(z,.025,24);ready=true;if(d!==null&&!flat()&&R){want.yaw=yaw=d;lean(LEAN)}land.style.visibility='';lists();if(P.get('q')){$('mq').value=P.get('q');$('mg').requestSubmit()}}
  lists();const n=JSON.stringify([M.worlds[w],M.towns]);if(n!==sig){sig=n;stale=true}go();
}
let gone=0;land.addEventListener('webglcontextlost',e=>{e.preventDefault();gone=setTimeout(()=>{Z.clear();BZ.clear();box=null;swap();redo()},4000)});land.addEventListener('webglcontextrestored',()=>{clearTimeout(gone);Z.clear();BZ.clear();box=null;R.reset();redo()});
new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);go()}).observe(c);
// Slow phones get fewer dots while the map moves
let slow=0;const pace=t0=>requestAnimationFrame(t=>{if(busy&&t-t0>45){if(++slow>14&&quality>.55){quality-=.15;slow=0}}else if(slow>0)slow-=.5;pace(t)});requestAnimationFrame(pace);
const mine=async()=>{if(BTB.signedIn())me=await BTB.me().catch(()=>me);go()};load();who();mine();setInterval(()=>document.hidden||load(),12000);setInterval(()=>document.hidden||who(),3000);setInterval(()=>document.hidden||mine(),15000);document.addEventListener('visibilitychange',()=>document.hidden||go());document.fonts?.load('21px "Jersey 10"').then(go,()=>{});
}
