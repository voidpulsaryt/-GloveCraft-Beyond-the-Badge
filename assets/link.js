// Signs a player in with a code from the game, and keeps their caught Pokémon and quests up to date here.
{
const $=i=>document.getElementById(i);let key='';try{key=localStorage.getItem('btb-key')||''}catch{}
const names=()=>BTB.ids||=fetch('data/quest-ids.json').then(r=>{if(!r.ok)throw 0;return r.json()});
const put=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const badge=n=>{const b=$('acct');b.querySelector('span').textContent=n||'Sign in';b.title=n?'Your profile':'Sign in with the game'};
let who='';try{who=localStorage.getItem('btb-name')||''}catch{}badge(key&&who);
Object.assign(BTB,{
  names,signedIn:()=>!!key,
  async signIn(code){const r=await fetch('api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'offline');key=d.key;put('btb-key',key);put('btb-name',d.name);badge(d.name);return d.name},
  async signOut(){const k=key;key='';put('btb-key',null);put('btb-name',null);badge('');if(k)await fetch('api/logout',{headers:{Authorization:'Bearer '+k}}).catch(()=>{})},
  async me(){if(!key)return null;const r=await fetch('api/me',{headers:{Authorization:'Bearer '+key}}),d=await r.json().catch(()=>({}));if(r.status===401){key='';put('btb-key',null);put('btb-name',null);badge('');return null}if(!r.ok)throw Error(d.error||'offline');await sync(d.profile).catch(()=>{});return d},
  async pc(){const r=await fetch('api/pc',{headers:{Authorization:'Bearer '+key}});if(!r.ok)throw 0;return r.json()},
  chat:(path,body)=>fetch('api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined}),
  live:()=>fetch('api/live').then(r=>{if(!r.ok)throw 0;return r.json()}),
  ago(t){const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'just now':m<60?`${m} min ago`:m<1440?`${Math.round(m/60)} h ago`:`${Math.round(m/1440)} days ago`},
  coins(v){const C=['copper','iron','gold','emerald','diamond','netherite'],o=[];for(let i=5;i>=0;i--){const n=Math.floor(v/10**i);if(n){o.push(`${n.toLocaleString('en-US')} ${C[i]}`);v-=n*10**i}}return o.slice(0,3).join(', ')||'none'}
});
async function sync(p){
  if(!p)return;let a=false,b=false;for(const i of p.caught||[])if(!BTB.caught.has(i)){BTB.caught.add(i);a=true}
  const Q=await names();for(const i of p.quests||[])for(const t of Q[i]?.[2]||[])if(!BTB.done.has(t)){BTB.done.add(t);b=true}
  if(a)BTB.save('caught');if(b)BTB.save('done');
}
if(key&&!$('me')){let last=0;try{last=+sessionStorage.getItem('btb-sync')||0}catch{}if(Date.now()-last>6e4){try{sessionStorage.setItem('btb-sync',Date.now())}catch{}BTB.me().catch(()=>{})}}
}
