// The same relief map for browsers without WebGL 2, drawn by the processor. Same calls as relief.js, no fine grain and no moving water.
window.ReliefSoft=function(cv){
const cx=cv.getContext('2d');if(!cx)return null;
const rd=document.createElement('canvas').getContext('2d',{willReadFrequently:true});rd.canvas.width=rd.canvas.height=512;
const read=b=>{rd.clearRect(0,0,512,512);rd.drawImage(b,0,0);return{px:new Uint32Array(rd.getImageData(0,0,512,512).data.buffer)}},blank={px:null};
let W=0,H=0,C=new Uint32Array(0),D=new Uint32Array(0),L=new Uint32Array(0),B=new Uint32Array(0),Y=new Float32Array(0),U=new Uint8Array(0),old='',G=1;
const flat=document.createElement('canvas'),fc=flat.getContext('2d'),view=document.createElement('canvas'),vc=view.getContext('2d');let vi=null,vp=null,seen='',cost=0,HB=new Float32Array(0);
const cl=v=>v<0?0:v>255?255:v|0,lim=(v,a,b)=>v<a?a:v>b?b:v;
function shade(k){ // works out the light once, then both views only copy it
  const NB=[-1,1,-W,W,-W-1,-W+1,W-1,W+1],far=k.g>=4;const n=W*H,e=k.ex/k.g,[sx,sy,sz]=k.sun,al=Math.max(sy,.05),hl=Math.hypot(sx,sz)||1,dx=sx/hl,dz=sz/hl,rise=al/hl,warm=lim((al-.12)/.5,0,1),wet=k.wet;
  for(let i=0;i<n;i++)Y[i]=D[i]>>>24?(D[i]&255|(D[i]>>>8&7)<<8)*e:-1e4;
  // from far away single trees turn into needles, so the land is smoothed a little
  if(k.g>=2&&k.tilt>.012){if(HB.length<n)HB=new Float32Array(n);HB.set(Y.subarray(0,n));for(let z=1;z<H-1;z++)for(let x=1,i=z*W+1;x<W-1;x++,i++){const h=HB[i];if(h<-9e3)continue;let t=h*2,q=2;for(const j of NB){const v=HB[i+j*1];if(v>-9e3){t+=v;q++}}Y[i]=t/q}}
  const at=(i,f)=>{const h=Y[i];return h<-9e3?f:h};
  const sr=1.25+(1.02-1.25)*warm,sg=.72+(.95-.72)*warm,sb=.42+(.80-.42)*warm,day=k.day;
  for(let z=0,i=0;z<H;z++)for(let x=0;x<W;x++,i++){
    const c=C[i];if(!(c>>>24)){L[i]=B[i]=0;continue}let r=c&255,g=c>>>8&255,b=c>>>16&255;
    if(k.flat){const m=U[i]?1:day,q=.5+.5*m;L[i]=0xff000000|cl(b*(.78+.22*m))<<16|cl(g*q)<<8|cl(r*q);continue}
    const h=Y[i],d=D[i],kind=d>>>16&15,lamp=(d>>>20&15)/15,deep=d>>>11&31;
    const l=x?at(i-1,h):h,q=x<W-1?at(i+1,h):h,u=z?at(i-W,h):h,o=z<H-1?at(i+W,h):h,l4=x>3?at(i-4,h):h,q4=x<W-4?at(i+4,h):h,u4=z>3?at(i-4*W,h):h,o4=z<H-4?at(i+4*W,h):h;
    let nx=lim(l-q,-5,5)*.17+lim(l4-q4,-14,14)*.1125,nz=lim(u-o,-5,5)*.17+lim(u4-o4,-14,14)*.1125;const nl=1/Math.sqrt(nx*nx+1+nz*nz);
    const occ=lim(l-h,0,4)+lim(q-h,0,4)+lim(u-h,0,4)+lim(o-h,0,4)+.6*(lim(l4-h,0,9)+lim(q4-h,0,9)+lim(u4-h,0,9)+lim(o4-h,0,9)),ao=1/(1+occ*.045);
    let sh=1;if(k.sky){let t=.9,most=0;for(let j=0;j<15;j++){const X=x+.5+dx*t|0,Z=z+.5+dz*t|0;if(X<0||Z<0||X>=W||Z>=H)break;const m=(at(Z*W+X,-1e3)-h-.08-t*rise)*1.6/(1+t*.08);if(m>most){most=m;if(most>=1){most=1;break}}t+=j<5?1:1.7+j*.3}sh=1-most}
    if(deep){const p=Math.pow(Math.min(1,deep/24),.7),s=p*p*(3-2*p);r=(r*.92)*(1-s)+r*.34*s;g=(g*1.1+13)*(1-s)+(g*.44+5)*s;b=(b*1.06+10)*(1-s)+(b*.6+13)*s;const y=r*.3+g*.59+b*.11;r=y+(r-y)*.86;g=y+(g-y)*.86;b=y+(b-y)*.86}
    const lit=Math.max(0,(nx*sx+sy+nz*sz)*nl);let R,Q,P;
    if(kind===9){R=Q=P=1.05}else if(!k.sky){const v=.72+.42*Math.max(0,(-nx*.49+.78-nz*.39)*nl);R=.8*v;Q=.76*v;P=.82*v}
    else{const s=lit*sh*.8*(1-wet*.55),m=lit*(.55+.45*sh);R=(.47+sr*s)*day+(.40+.30*m)*(1-day);Q=(.52+sg*s)*day+(.45+.34*m)*(1-day);P=(.62+sb*s)*day+(.62+.44*m)*(1-day)}
    const gl=kind===9?0:Math.pow(lamp,1.6)*(k.sky?1.25-1.15*day:.68)*(k.g>2?.6:1)*255,rn=1+(((x*7349^z*9151)&15)-7.5)*(kind===1?.012:kind===3||kind===0?.006:.004);
    r=r*R*ao*rn+gl*1.25;g=g*Q*ao*rn+gl*.8;b=b*P*ao*rn+gl*.42;const y=r*.3+g*.59+b*.11,sa=(k.sky?.84+.29*day:1.13)-wet*.3;r=y+(r-y)*sa;g=y+(g-y)*sa;b=y+(b-y)*sa;
    if(U[i]){r=r*.28+(c&255)*.72;g=g*.28+(c>>>8&255)*.72;b=b*.28+(c>>>16&255)*.72}
    L[i]=0xff000000|cl(b)<<16|cl(g)<<8|cl(r);
    // the side you see when the map is tilted: earth under grass, otherwise a darker shade of the top
    let a1=far?.88:.76,br=r,bg=g,bb=b;if(kind===6&&!far){const w=k.sky?.55+.45*day:.8;br=140*w;bg=102*w;bb=71*w+(1-day)*22;a1=.95}B[i]=0xff000000|cl(bb*a1)<<16|cl(bg*a1)<<8|cl(br*a1);
  }
  flat.width=W;flat.height=H;fc.putImageData(new ImageData(new Uint8ClampedArray(L.buffer,0,n*4),W,H),0,0);
}
return{soft:true,rough:false,sharp:false,max:2400,area:2.2e6,picture:read,data:read,blank:()=>blank,drop(){},reset(){},
  lay(ox,oz,w,h,g,tiles,washes,rects){
    W=w;H=h;G=g;const n=w*h;if(C.length<n){C=new Uint32Array(n);D=new Uint32Array(n);L=new Uint32Array(n);B=new Uint32Array(n);Y=new Float32Array(n);U=new Uint8Array(n)}else{C.fill(0,0,n);D.fill(0,0,n);U.fill(0,0,n)}old='';
    const over=(X,Z,a,b,f)=>{const x0=Math.max(0,Math.ceil((X-ox)/g-.5)),x1=Math.min(w,Math.ceil((X+a-ox)/g-.5)),z0=Math.max(0,Math.ceil((Z-oz)/g-.5)),z1=Math.min(h,Math.ceil((Z+b-oz)/g-.5));for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)f(z*w+x,x,z)};
    for(const t of tiles){const q=512/t.w,c=t.c.px,d=t.d.px,two=q*g>=2;over(t.x,t.z,t.w,t.w,(i,x,z)=>{const j=((oz+(z+.5)*g-t.z)*q|0)*512+((ox+(x+.5)*g-t.x)*q|0),v=c[j];if(v>>>24>127){let o=v|0xff000000;if(two&&(j&511)<511&&j<261632){const a=c[j+1],b=c[j+512],e=c[j+513];if(a>>>24>127&&b>>>24>127&&e>>>24>127)o=0xff000000|((v&0xfcfcfc)>>>2)+((a&0xfcfcfc)>>>2)+((b&0xfcfcfc)>>>2)+((e&0xfcfcfc)>>>2)}C[i]=o;D[i]=d?d[j]|0xff000000:0xff000000}})}
    const blend=(i,r,b,l,a)=>{const v=C[i];if(!(v>>>24))return;C[i]=0xff000000|((v>>>16&255)*(1-a)+l*a)<<16|((v>>>8&255)*(1-a)+b*a)<<8|(v&255)*(1-a)+r*a};
    for(const t of washes){const q=512/t.w,c=t.c.px;over(t.x,t.z,t.w,t.w,(i,x,z)=>{const v=c[((oz+(z+.5)*g-t.z)*q|0)*512+((ox+(x+.5)*g-t.x)*q|0)];if(v>>>24)blend(i,v&255,v>>>8&255,v>>>16&255,t.a)})}
    for(const q of rects)over(q[0],q[1],q[2],q[3],i=>{blend(i,q[4]*255,q[5]*255,q[6]*255,q[7]);if(q[8])U[i]=1});
  },
  light(k){
    const key=[k.day.toFixed(1),k.wet,k.sky,k.flat,k.ex.toFixed(2),k.tilt>.012,...k.sun.map(v=>(v*8|0))].join();if(key!==old){old=key;seen='';shade(k)}
    const now=[k.x,k.z,k.s,k.yaw,k.tilt,k.y,cv.width,cv.height].join();if(now===seen&&!(this.rough&&this.sharp))return;seen=now;const best=this.sharp;this.sharp=false;this.rough=false;
    const S=k.s*k.px,w=cv.width,h=cv.height;cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#1a1034';cx.fillRect(0,0,w,h);const c=Math.cos(k.yaw),s=Math.sin(k.yaw),qx=(k.x-k.ox)/k.g,qz=(k.z-k.oz)/k.g;
    if(k.tilt<=.012){const m=S*k.g;cx.imageSmoothingEnabled=m<1;cx.setTransform(c*m,-s*m,s*m,c*m,w/2-(qx*c+qz*s)*m,h/2-(-qx*s+qz*c)*m);cx.drawImage(flat,0,0);cx.setTransform(1,0,0,1,0,0);return}
    // tilted: every column of the screen walks across the land from near to far and only paints what isn't hidden yet
    const fast=!best&&cost>30,sc=fast?Math.max(.4,Math.min(.75,Math.sqrt(24/cost))):1,t0=performance.now(),vw=Math.max(1,Math.round(w*sc)),vh=Math.max(1,Math.round(h*sc)),m=S*sc*k.g;if(view.width!==vw||view.height!==vh||!vi){view.width=vw;view.height=vh;vi=vc.createImageData(vw,vh);vp=new Uint32Array(vi.data.buffer)}vp.fill(0);
    const ct=Math.cos(k.tilt),st=Math.sin(k.tilt),e=k.ex/k.g,y0=k.y*e,hi=(k.hi+1)*e,lo=(k.lo-4)*e,tn=st/ct,df=Math.max(.5,Math.min(3,.9/(m*ct))),far=-vh/2/(m*ct)+(lo-y0)*tn-1,nearF=vh/2/(m*ct)+(hi-y0)*tn+1,tread=df*ct*m;
    for(let x=0;x<vw;x++){const a=(x+.5-vw/2)/m;let px=qx+c*a-s*nearF,pz=qz+s*a+c*nearF,min=vh,gap=true;const ax=s*df,az=-c*df;
      for(let f=nearF;f>far&&min>0;f-=df,px+=ax,pz+=az){if(px<0||pz<0||px>=W||pz>=H){gap=true;continue}const i=(pz|0)*W+(px|0),y=Y[i];if(y<-9e3){gap=true;continue}
        const yn=vh/2+(f*ct-(y-y0)*st)*m,yf=yn-tread;if(yf>=min){gap=false;continue}const top=L[i],side=B[i],from=Math.max(0,Math.ceil(yf));let v=Math.ceil(min)-1;if(v>=vh)v=vh-1;const base=yn+(gap?Math.min(y-lo,10*e):y-lo)*st*m;gap=false;if(v>base)v=Math.floor(base);if(v>yn+1.5&&f<nearF)for(;v>yn&&v>=from;v--)vp[v*vw+x]=side;for(;v>=from;v--)vp[v*vw+x]=top;min=yf}}
    vc.putImageData(vi,0,0);if(!fast)cost=performance.now()-t0;this.rough=fast;cx.imageSmoothingEnabled=sc<1;cx.drawImage(view,0,0,w,h);
  }};
};
