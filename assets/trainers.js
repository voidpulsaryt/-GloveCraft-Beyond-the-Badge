// Trainers page: shows one series at a time, and works out your level cap from the ticks.
{
const $$=(s,r=document)=>[...r.querySelectorAll(s)],box=document.getElementById('tn'),A=$$('.climb');let now='bdsp';
try{const s=localStorage.getItem('btb-series');if(A.some(r=>r.dataset.series===s))now=s}catch{}
document.documentElement.classList.add('js');
const el=(t,x)=>{const n=document.createElement(t);n.textContent=x;return n};
function draw(){
  for(const r of A)r.classList.toggle('on',r.dataset.series===now);
  for(const b of $$('#ts button'))b.setAttribute('aria-pressed',b.dataset.s===now);
  const L=$$('li',A.find(r=>r.dataset.series===now)),i=L.findIndex(l=>!l.querySelector('input').checked),n=L[i];
  L.forEach(l=>l.classList.toggle('next',l===n));box.hidden=false;
  box.replaceChildren(el('h3',n?`Your level cap is ${n.querySelector('i').dataset.cap}`:'You finished this series'),el('p',n?`Next up: ${n.querySelector('b').textContent}, ${n.querySelector('small').textContent.toLowerCase()}. Where to look: ${n.querySelector('span:not(label span)').textContent}.`:'Your cap is 100. Visit the Trainer Association to start another one, or for Freeroam.'));
}
document.getElementById('ts').onclick=e=>{const b=e.target.closest('button');if(!b)return;now=b.dataset.s;try{localStorage.setItem('btb-series',now)}catch{}draw()};
document.addEventListener('change',e=>{if(e.target.dataset?.tick)setTimeout(draw)});addEventListener('btb',()=>setTimeout(draw));draw();
}
