// Small square lights drifting out of the Gate.
for(const c of document.querySelectorAll('.motes')){
  const x=c.getContext('2d'),P=[],C=['#ffc24b','#8df0df','#b48cff','#ffe2a3'];let on=false,w,h,last=0;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)break;
  const size=()=>{w=c.width=c.clientWidth;h=c.height=c.clientHeight};size();addEventListener('resize',size);
  const born=y=>({x:Math.random()*w,y:y??h+8,s:Math.random()<.3?8:4,v:14+Math.random()*26,d:Math.random()*6,c:C[Math.random()*4|0]});
  for(let i=0;i<Math.min(46,w/22);i++)P.push(born(Math.random()*h));
  const go=t=>{if(!on)return;requestAnimationFrame(go);if(t-last<33)return;const dt=Math.min(.1,(t-last)/1e3);last=t;x.clearRect(0,0,w,h);
    P.forEach((p,i)=>{p.y-=p.v*dt;const a=Math.min(1,p.y/h*1.6)*(.45+.4*Math.sin(t/700+p.d));if(p.y<-8)P[i]=born();x.globalAlpha=Math.max(0,a);x.fillStyle=p.c;x.fillRect(Math.round((p.x+Math.sin(t/1400+p.d)*18)/4)*4,Math.round(p.y/4)*4,p.s,p.s)})};
  new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(t=>{last=t;go(t)})}else if(!v)on=false}).observe(c);
}
