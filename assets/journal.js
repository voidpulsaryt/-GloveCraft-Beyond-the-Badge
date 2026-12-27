// Badge case: progress kept in this browser, with a code to move it to another one.
{
const $=i=>document.getElementById(i),T=JSON.parse($('totals').textContent);
const n=p=>[...BTB.done].filter(x=>x.startsWith(p)).length;
const RANK=['Cracked Badge','First Light','Pyramid Walker','Seal Breaker','Halfway Home','War Ender','King Waker','Sentry’s Friend','Beyond the Badge'];
function draw(){
  const s=Math.min(8,n('seal:'));
  $('rank').textContent=RANK[s];$('ranks').textContent=s===8?'All eight Seals are lit. The Gate is open.':`${s} of 8 Seals lit. ${8-s} to go.`;
  for(const[k,v]of Object.entries({dex:BTB.caught.size,'place:':n('place:'),'boss:':n('boss:'),'q:':n('q:')})){const r=document.querySelector(`[data-bar="${k}"]`),t=T[k],c=Math.min(v,t);r.querySelector('b').textContent=`${c.toLocaleString('en-US')} of ${t.toLocaleString('en-US')}`;r.querySelector('s').style.width=100*c/t+'%'}
}
addEventListener('btb',draw);draw();
const pack=()=>btoa(unescape(encodeURIComponent(JSON.stringify({caught:[...BTB.caught],hunt:[...BTB.hunt],done:[...BTB.done]}))));
$('out').onclick=e=>BTB.copy(e.currentTarget,pack(),'Code copied');
$('in').addEventListener('submit',e=>{e.preventDefault();try{const o=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));if(!o||typeof o!=='object'||!Array.isArray(o.done))throw 0;if((BTB.caught.size||BTB.done.size)&&!confirm('Replace the progress saved in this browser?'))return;BTB.load(o);$('msg').textContent='Progress loaded.';$('code').value=''}catch{$('msg').textContent='That code isn’t complete. Copy it again and paste all of it.'}});
}
