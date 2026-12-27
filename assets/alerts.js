// Shiny alerts: tells you when a wild shiny appears while the site is open in any tab.
{
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}},{esc}=BTB;
let on=get('btb-alert')==='1',timer=0;const known=()=>{try{return new Set(JSON.parse(get('btb-alert-seen')||'[]'))}catch{return new Set}};
const paint=()=>document.querySelectorAll('[data-alert]').forEach(b=>{b.setAttribute('aria-pressed',on);b.textContent=on?'Shiny alerts are on':'Turn on shiny alerts'});
function toast(s){
  let o=document.getElementById('toasts');if(!o){o=document.createElement('div');o.id='toasts';o.setAttribute('role','status');document.body.append(o)}
  const e=document.createElement('div');e.innerHTML=`<i class="spark" aria-hidden="true"></i><span><b>A shiny ${esc(s.name)} appeared!</b><small>Level ${s.level}, ${esc(s.area)}</small></span>${s.x!==undefined?`<a class="btn mini" href="map?w=${esc(s.world)}&x=${s.x}&z=${s.z}">Map</a>`:''}<button class="mini" aria-label="Close">Close</button>`;e.querySelector('button').onclick=()=>e.remove();o.append(e);setTimeout(()=>e.remove(),6e4);
  if(document.hidden&&'Notification'in window&&Notification.permission==='granted')try{const q=new Notification(`Shiny ${s.name}!`,{body:`Level ${s.level}, ${s.area}`,icon:'img/icon.png',tag:s.key});q.onclick=()=>{focus();if(s.x!==undefined)location.href=`map?w=${s.world}&x=${s.x}&z=${s.z}`;q.close()}}catch{}
}
async function look(quiet){if(!on)return;let d;try{d=await BTB.live()}catch{return}const K=known(),L=(d.shinySpawns||[]).filter(s=>s.state==='here');for(const s of L)if(!K.has(s.key)){K.add(s.key);if(!quiet)toast(s)}put('btb-alert-seen',JSON.stringify([...K].slice(-60)))}
function go(quiet){clearInterval(timer);if(on){look(quiet);timer=setInterval(look,20000)}}
document.addEventListener('click',async e=>{if(!e.target.closest('[data-alert]'))return;on=!on;put('btb-alert',on?'1':null);paint();if(on&&'Notification'in window&&Notification.permission==='default')try{await Notification.requestPermission()}catch{}go(true)});
paint();go(false);
}
