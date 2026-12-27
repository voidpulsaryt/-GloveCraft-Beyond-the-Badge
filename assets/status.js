// Live server status. The address comes from tools/build.py. Set SHOW_NAMES to false to hide who is online.
{
const SHOW_NAMES=true,IP=document.body.dataset.ip,pill=document.getElementById('stat'),box=document.getElementById('status');
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;return r.json()};
const ask=()=>get('https://api.mcstatus.io/v2/status/java/'+IP).then(d=>({on:d.online,n:d.players?.online,max:d.players?.max,who:(d.players?.list||[]).map(p=>p.name_clean),v:d.version?.name_clean}))
  .catch(()=>get('https://api.mcsrvstat.us/3/'+IP).then(d=>({on:d.online,n:d.players?.online,max:d.players?.max,who:(d.players?.list||[]).map(p=>p.name),v:d.version})));
const el=(t,s,c)=>{const e=document.createElement(t);e.textContent=s;if(c)e.className=c;return e};
const show=(state,text)=>{pill.dataset.s=state;pill.lastElementChild.textContent=text};
async function tick(){
  let d;try{d=await ask()}catch{show('no','Status unknown');if(box)box.replaceChildren(el('h2','Can’t check the server right now'),el('p','The status service didn’t answer. Try joining anyway.'));return}
  const n=Number(d.n)||0;
  show(d.on?'on':'off',d.on?`${n} online`:'Offline');
  if(!box)return;
  if(!d.on){box.replaceChildren(el('h2','The server is offline'),el('p','It may be restarting. This page checks again every minute.'));return}
  const u=el('div','','cap'),f=el('span','');f.style.width=Math.min(100,100*n/(Number(d.max)||1))+'%';u.append(f);
  const out=[el('h2',n?`${n} ${n===1?'trainer is':'trainers are'} online`:'The server is online'),u,el('p',`${n} of ${Number(d.max)||0} places taken${d.v?`, Minecraft ${d.v}`:''}.${n?'':' Be the first one on today.'}`)];
  const names=d.who.filter(x=>x&&!/anonymous/i.test(x));
  if(SHOW_NAMES&&names.length){const l=el('ul','','who');names.slice(0,40).forEach(x=>l.append(el('li',x)));out.push(l)}
  box.replaceChildren(...out);
}
tick();setInterval(()=>document.hidden||tick(),60000);document.addEventListener('visibilitychange',()=>document.hidden||tick());
}
