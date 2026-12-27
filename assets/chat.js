// Public chat from the game. Only signed-in players can read or write here.
{
const box=document.getElementById('chat'),{esc}=BTB;
if(box){
const WHY={wait:'That was quick. Wait a few seconds, then send it again.',muted:'You’re muted on the server, so you can’t write here either.',banned:'You can’t write here right now.',hidden:'You’re hidden from the site. Type /site show in game first.',off:'Writing from the site is turned off right now.',empty:'Write something first.',signin:'Sign in again to write.'};
let L=[],last=0,you='',send=true,state='',first=true,fails=0;
const seen=()=>!document.hidden&&box.offsetParent!==null,hue=n=>{let h=7;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 85% 78%)`};
const time=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
function shell(){
  box.innerHTML=`<div class="said" role="log" aria-label="Chat" tabindex="0"></div><button class="mini newer" hidden>New messages</button><form class="say"><input maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Message" placeholder="Say something in game"><button>Send</button></form><p class="saynote" role="status"></p>`;
  const f=box.querySelector('form'),i=f.querySelector('input'),b=f.querySelector('button');
  f.onsubmit=async e=>{e.preventDefault();const text=i.value.trim();if(!text||b.disabled)return;b.disabled=true;note('');try{const r=await BTB.chat('say',{text}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'');i.value='';stick=true;await look()}catch(x){note(WHY[x.message]||'That didn’t send. The server may be offline.')}setTimeout(()=>{b.disabled=false},1500);i.focus()};
  const s=box.querySelector('.said'),n=box.querySelector('.newer');s.onscroll=()=>{stick=s.scrollHeight-s.scrollTop-s.clientHeight<40;if(stick)n.hidden=true};n.onclick=()=>{stick=true;s.scrollTop=s.scrollHeight;n.hidden=true};
}
let stick=true;const note=t=>{const n=box.querySelector('.saynote');if(n)n.textContent=t};
function show(s,h){if(state===s)return;state=s;box.innerHTML=h;L=[];last=0}
function draw(more){
  const s=box.querySelector('.said');let day='';
  s.innerHTML=L.map(l=>{const d=new Date(l.time).toDateString(),q=d!==day&&day?`<p class="day">${esc(new Date(l.time).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}))}</p>`:'';day=d;const me=you&&new RegExp('(^|\\W)'+you.replace(/\W/g,'')+'(\\W|$)','i').test(l.text)&&l.who!==you;return`${q}<p class="${l.who===you?'own':me?'ping':''}"><b style="color:${hue(l.who)}"><a href="player?n=${encodeURIComponent(l.who)}">${esc(l.who)}</a></b>${l.site?'<i title="Sent from the website">Site</i>':''}<time>${time(l.time)}</time><span>${esc(l.text)}</span></p>`}).join('')||'<p class="quiet">Nobody has said anything since the last restart.</p>';
  if(stick)s.scrollTop=s.scrollHeight;else if(more)box.querySelector('.newer').hidden=false;
  const f=box.querySelector('form');f.hidden=!send;if(!send)note('Writing from the site is turned off right now.');
}
async function look(){
  if(!BTB.signedIn())return show('out','<div class="signcard"><h3>Sign in to read the chat</h3><p>Type <code>/site</code> in game and press the link. Only players of this server can see its chat.</p><p><a class="btn" href="me">Sign in</a></p></div>');
  let r,d;try{r=await BTB.chat('chat?since='+last);d=await r.json()}catch{r=null}
  if(r?.status===401)return show('out2','<div class="signcard"><h3>Your sign-in has ended</h3><p>Type <code>/site</code> in game to sign in again.</p><p><a class="btn" href="me">Sign in</a></p></div>');
  if(!r?.ok){if(state==='on'&&r?.status!==404&&++fails<4)return;return r?.status===404?show('off','<p>Chat isn’t on yet. It starts once the server has the newest Badge Link.</p>'):show('down','<p>The server isn’t answering right now. This comes back by itself.</p>')}
  fails=0;if(state!=='on'){state='on';shell();first=true}
  const keep=new Set(d.kept),was=L.length;L=L.filter(l=>keep.has(l.n));const add=d.lines.filter(l=>l.n>last);L.push(...add);if(L.length)last=Math.max(last,L[L.length-1].n);
  if(add.length||L.length!==was||first||you!==d.you||send!==d.send){you=d.you;send=d.send;draw(add.length>0&&!first);first=false}
}
let busy=false;const beat=async()=>{if(busy||!seen())return;busy=true;try{await look()}finally{busy=false}};
beat();setInterval(beat,3500);document.addEventListener('visibilitychange',beat);document.addEventListener('click',()=>setTimeout(beat,60));
}}
