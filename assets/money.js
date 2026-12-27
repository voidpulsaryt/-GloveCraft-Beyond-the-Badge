// Coin converter and town cost calculator.
{
const C=['copper','iron','gold','emerald','diamond','netherite'],$=i=>document.getElementById(i);
const say=v=>{if(v<=0)return'nothing';const o=[];for(let i=5;i>=0;i--){const u=10**i,n=Math.floor(v/u);if(n){o.push(`${n.toLocaleString('en-US')} ${C[i]}`);v-=n*u}}return o.join(', ')};
const num=(i,a,b)=>Math.min(b,Math.max(a,Math.floor(Number($(i).value)||0)));
const conv=()=>{const v=num('ca',0,1e9)*10**C.indexOf($('cu').value),u=10**C.indexOf($('ct').value);$('co').textContent=v?`${(v/u).toLocaleString('en-US',{maximumFractionDigits:5})} ${$('ct').value}`:'0';$('cs').textContent=v?`Fewest coins: ${say(v)}.`:''};
const L=[[1,'Settlement',0,0],[2,'Hamlet',2,1],[6,'Village',6,1],[10,'Town',12,2],[14,'Large Town',18,2],[20,'City',26,3],[24,'Large City',34,3],[28,'Metropolis',44,4]];
const town=()=>{const r=num('tr',1,500),c=num('tc',1,3000),l=L.filter(x=>r>=x[0]).pop(),free=8+4*(r-1)+l[2],over=Math.max(0,c-free),day=50+10*c;
  $('to').innerHTML=[['Town level',l[1]],['Chunks you can claim',free.toLocaleString('en-US')],['Upkeep each day',say(day)],['Upkeep each week',say(day*7)],['Each resident’s share a day',say(Math.ceil(day/r))],['To found it and claim that much',say(1000+100*(c-1)+200*Math.min(64,over))]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('tn').textContent=over>64?`That’s ${over-64} more chunks than the town can hold, even after buying 64 extra. Invite more residents.`:over?`Includes ${over} extra chunk${over>1?'s':''} of allowance at 2 gold each.`:''};
const use=(ids,f)=>{if(!$(ids[0]))return;ids.forEach(i=>$(i).addEventListener('input',f));f()};
use(['ca','cu','ct'],conv);use(['tr','tc'],town);
}
