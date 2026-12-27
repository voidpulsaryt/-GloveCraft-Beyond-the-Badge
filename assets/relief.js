// Draws the land for the live map: sun, shadows, water and a tilted 3D view, all worked out from the survey pictures the server makes.
// Step 1 lays the visible tiles out flat in memory (color + height). Step 2 lights them, or walks a ray through them when the map is tilted.
window.Relief=function(cv){
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})||cv.getContext('webgl2');if(!gl)return null;
const LAY=`#version 300 es
uniform vec4 R;uniform vec2 S;out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);u=p;gl_Position=vec4((R.xy+p*R.zw)/S*2.-1.,0,1);}`;
const LAYF=`#version 300 es
precision highp float;uniform sampler2D C,D;uniform vec4 K;uniform int M;in vec2 u;layout(location=0)out vec4 c;layout(location=1)out vec4 d;
void main(){if(M==1){c=K;d=vec4(0);return;}c=texture(C,u);if(c.a<.5)discard;if(M==2){c=vec4(c.rgb*K.a,K.a);d=vec4(0);return;}c.a=1.;d=vec4(texture(D,u).rgb,1);}`;
// The highest block in every 16 by 16 patch, so rays can jump over empty air
const TOPF=`#version 300 es
precision highp float;precision highp int;uniform sampler2D D;uniform ivec2 Z;out vec4 o;void main(){ivec2 b=ivec2(gl_FragCoord.xy)*16;int m=0;bool any=false;for(int y=0;y<16;y++)for(int x=0;x<16;x++){ivec2 p=b+ivec2(x,y);if(p.x>=Z.x||p.y>=Z.y)continue;ivec4 r=ivec4(texelFetch(D,p,0)*255.+.5);if(r.a>0){any=true;m=max(m,r.r|(r.g&7)<<8);}}o=any?vec4(float(m&255)/255.,float(m>>8)/255.,0,1):vec4(0);}`;
const FULL=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`;
const LIT=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D C,D,E;uniform vec2 V,Q,F,O;uniform float S,G,Y,T,X,Hi,Lo,N,Day,Wet,Px;uniform vec3 Sun;uniform int Flat,Sky;uniform ivec2 Z;out vec4 o;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
ivec4 raw(ivec2 p){return ivec4(texelFetch(D,clamp(p,ivec2(0),Z-1),0)*255.+.5);}
bool inside(ivec2 p){return p.x>=0&&p.y>=0&&p.x<Z.x&&p.y<Z.y;}
float hh(ivec2 p){ivec4 r=raw(p);return r.a==0?-1e4:float(r.r|(r.g&7)<<8)*X;}
float peak(ivec2 c){if(c.x<0||c.y<0||c.x*16>=Z.x||c.y*16>=Z.y)return -1e4;ivec4 r=ivec4(texelFetch(E,c,0)*255.+.5);return r.a==0?-1e4:float(r.r|r.g<<8)*X;}
float hs(ivec2 p,float e){float h=hh(p);return h<-9e3?e:h;}
vec3 empty(vec2 w){vec2 g=abs(fract(w/64.)-.5);float l=smoothstep(.5-1.2/(64.*S),.5,max(g.x,g.y))*clamp(S*1.6,0.,1.);vec3 c=mix(vec3(.075,.045,.155),vec3(.105,.065,.21),noise(w/90.)*.7+noise(w/23.)*.3);return c+l*.035;}
void main(){
  vec2 p=vec2(gl_FragCoord.x-V.x*.5,V.y*.5-gl_FragCoord.y)/S,Rr=vec2(F.y,-F.x);float ct=cos(T);vec2 w0=Q+(Rr*p.x+F*p.y/ct)/G;ivec2 cell=ivec2(floor(w0));float h;int side=0;vec2 at=w0;vec2 dv=-F;
  if(T>.012){
    float tn=tan(T),k=1./tn;at=w0+F*(Hi-Y)*tn;cell=ivec2(floor(at));vec2 d=dv;d+=vec2(equal(d,vec2(0)))*1e-6;ivec2 st=ivec2(sign(d));vec2 m=(vec2(cell)+max(sign(d),0.)-at)/d,de=abs(1./d);float t=0.,z=Hi;bool hit=false;h=-1e4;
    for(int i=0;i<360;i++){if(z<Lo)break;ivec2 q=ivec2(floor(vec2(cell)/16.));vec2 e=(vec2(q)*16.+max(sign(d),0.)*16.-at)/d;float jump=min(e.x,e.y);if(Hi-jump*k>peak(q)){t=jump;z=Hi-t*k;vec2 w1=at+d*t;if(e.x<e.y){cell=ivec2(st.x>0?q.x*16+16:q.x*16-1,clamp(int(floor(w1.y)),q.y*16,q.y*16+15));side=1;}else{cell=ivec2(clamp(int(floor(w1.x)),q.x*16,q.x*16+15),st.y>0?q.y*16+16:q.y*16-1);side=2;}m=(vec2(cell)+max(sign(d),0.)-at)/d;continue;}float H=inside(cell)?hh(cell):-1e4;if(H>=z&&i>0){hit=true;h=z;break;}float n=min(m.x,m.y),z2=Hi-n*k;if(H>=z2){hit=true;h=min(H,Hi);t=max(t,(Hi-h)/k);side=0;break;}if(z2<Lo)break;t=n;z=z2;if(m.x<m.y){m.x+=de.x;cell.x+=st.x;side=1;}else{m.y+=de.y;cell.y+=st.y;side=2;}}
    if(!hit){o=vec4(empty((w0+O)*G),1);return;}at+=d*t;
  }else{if(!inside(cell)){o=vec4(empty((w0+O)*G),1);return;}h=hh(cell);}
  if(side>0){ivec2 fr=cell-(side==1?ivec2(int(sign(dv.x)),0):ivec2(0,int(sign(dv.y))));if(hh(cell)-h>10.*X&&hh(fr)<-9e3){o=vec4(empty((w0+O)*G),1);return;}}
  ivec4 r=raw(cell);vec4 a=texelFetch(C,cell,0);
  if(a.a<.1){vec2 e=fract(w0);o=vec4(empty((w0+O)*G),1);return;}
  if(Flat==1){o=vec4(a.rgb*mix(vec3(.5,.52,.78),vec3(1),max(Day,a.a<.95?1.:0.)),1);return;}
  float top=hh(cell);int kind=r.b&15;float deep=float(r.g>>3);bool water=deep>0.;vec3 c=a.rgb;vec2 w=(at+O)*G,f=fract(at);float near=smoothstep(3.,8.,S*G/Px)*(G<1.5?1.:0.),lamp=float(r.b>>4)/15.;
  if(side>0&&G>1.5&&(top-h)/X<48.)side=0;
  // soft light from torches spreads over the blocks between
  {ivec2 b=ivec2(sign(f-.5));vec2 q=abs(f-.5);float l1=float(raw(cell+ivec2(b.x,0)).b>>4)/15.,l2=float(raw(cell+ivec2(0,b.y)).b>>4)/15.;lamp=mix(lamp,(l1+l2+lamp)/3.,max(q.x,q.y));}
  vec3 n=vec3(0,1,0);float ao=1.,edge=0.;
  if(side==0){
    float l=hs(cell-ivec2(1,0),top),q=hs(cell+ivec2(1,0),top),u=hs(cell-ivec2(0,1),top),b=hs(cell+ivec2(0,1),top);
    float L=hs(cell-ivec2(4,0),top),q4=hs(cell+ivec2(4,0),top),U=hs(cell-ivec2(0,4),top),B=hs(cell+ivec2(0,4),top);
    vec2 s1=clamp(vec2(l-q,u-b),-5.,5.)*.5,s4=clamp(vec2(L-q4,U-B),-14.,14.)*.125;n=normalize(vec3(s1.x*.34+s4.x*.9,1.,s1.y*.34+s4.y*.9));
    float occ=0.;occ+=clamp(l-top,0.,4.)+clamp(q-top,0.,4.)+clamp(u-top,0.,4.)+clamp(b-top,0.,4.);occ+=.6*(clamp(L-top,0.,9.)+clamp(q4-top,0.,9.)+clamp(U-top,0.,9.)+clamp(B-top,0.,9.));occ+=.7*(clamp(hs(cell+ivec2(1,1),top)-top,0.,4.)+clamp(hs(cell-1,top)-top,0.,4.)+clamp(hs(cell+ivec2(1,-1),top)-top,0.,4.)+clamp(hs(cell+ivec2(-1,1),top)-top,0.,4.));ao=1./(1.+occ*.032);
    if(near>0.){ // the sides of taller neighbours touch the ground with a shadow; free edges catch the light
      float z=.2;edge-=.32*(step(1.,(l-top)/X)*smoothstep(z,0.,f.x)+step(1.,(q-top)/X)*smoothstep(1.-z,1.,f.x)+step(1.,(u-top)/X)*smoothstep(z,0.,f.y)+step(1.,(b-top)/X)*smoothstep(1.-z,1.,f.y));
      edge+=.2*(step(1.,(top-l)/X)*step(f.x,.1)+step(1.,(top-u)/X)*step(f.y,.1))-.12*(step(1.,(top-q)/X)*step(.9,f.x)+step(1.,(top-b)/X)*step(.9,f.y));edge*=near;}
  }else{n=side==1?vec3(-sign(dv.x),0,0):vec3(0,0,-sign(dv.y));float below=(top-h)/X;if(below>1.&&kind!=1){ivec2 al=side==1?ivec2(0,1):ivec2(1,0);vec4 s4=vec4(c,1);for(int i=-2;i<=2;i++){if(i==0)continue;vec4 z=texelFetch(C,clamp(cell+al*i,ivec2(0),Z-1),0);if(abs(hh(cell+al*i)-top)<4.*X)s4+=vec4(z.rgb*z.a,z.a);}c=s4.rgb/s4.a;}if(kind==6&&below>.3)c=below>4.?vec3(.50,.49,.50):vec3(.55,.40,.28);else if(kind==5&&below>4.)c=vec3(.78,.69,.49);else if((kind==0||kind==4||kind==13)&&below>5.)c=mix(c,vec3(.44,.43,.45),.6);else if(kind==7&&below>1.)c=vec3(.50,.47,.46);else if(kind==1)c*=.8;if(water)c*=.8;ao=mix(.80,1.05,smoothstep(0.,6.,h-hs(cell+(side==1?ivec2(-int(sign(dv.x)),0):ivec2(0,-int(sign(dv.y)))),h)));}
  // fine grain, only when you're close
  if(near>0.&&!water){vec2 tx=side==0?f:vec2(side==1?f.y:f.x,fract(h/X));vec2 px=floor(tx*8.),id=vec2(cell)+O+floor(vec2(h));float g=hash(px+id*8.)-.5,am=kind==1?.34:kind==6?.17:kind==5?.09:kind==7?.05:kind==10?.08:kind==11?.05:kind==12?.24:.14;
    if(kind==3){float ln=px.y;g=(hash(vec2(floor(ln/2.),id.y+id.x))-.5)*.8;if(mod(ln,2.)<.5)g-=.45;if(px.x==mod(floor(ln/2.)*3.,8.))g-=.4;}
    c*=1.+g*am*near;}
  float sh=1.;float alt=max(Sun.y,.05);
  if(Sky==1){vec2 sd=normalize(Sun.xz);float rise=alt/length(Sun.xz),t=side==0?.6:.35,most=0.;vec2 s0=at+(side==1?vec2(n.x*.05,0):side==2?vec2(0,n.z*.05):vec2(0));for(int i=0;i<26;i++){vec2 q=s0+sd*t;ivec2 e=ivec2(floor(q));if(!inside(e))break;float z=h+.08+t*rise,H=hs(e,-1e3);if(z>Hi)break;most=max(most,clamp((H-z)*1.6/(1.+t*.08),0.,1.));if(most>=1.)break;t+=i<10?.75:1.4+float(i)*.09;}sh=1.-most;}
  float lit=max(dot(n,Sun),0.);if(side>0)lit=lit*.75+.22;vec3 sunC=mix(vec3(1.25,.72,.42),vec3(1.02,.95,.80),smoothstep(.12,.62,alt)),amb=vec3(.47,.52,.62);
  if(water)c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.86);vec3 day=amb+sunC*lit*sh*.80*(1.-Wet*.55),night=vec3(.40,.45,.62)+vec3(.30,.34,.44)*lit*mix(.55,1.,sh);vec3 light=mix(night,day,Day);if(Sky==0)light=vec3(.80,.76,.82)*(.72+.42*max(dot(n,normalize(vec3(-.5,.8,-.4))),0.));
  if(water){float dp=clamp(deep/24.,0.,1.);c=mix(c*vec3(.92,1.10,1.06)+vec3(.0,.05,.04),c*vec3(.34,.44,.60)+vec3(.0,.02,.05),smoothstep(0.,1.,pow(dp,.7)));}
  if(water&&side==0){vec2 q=w*vec2(.30,.42);float wv=noise(q+vec2(N*.5,N*.22))+noise(q*2.1-vec2(N*.35,N*.6))*.5;c*=.93+wv*.10;float fl=hh(cell-ivec2(1,0))-top;c*=1.+clamp(float(int(deep)-(raw(cell-ivec2(1,1)).g>>3)),-3.,3.)*-.022;
    float sp=smoothstep(1.24,1.42,wv+.14*noise(q*7.+N))*near;light+=sp*.35*sh*Day;float shore=0.;for(int i=0;i<4;i++){ivec2 e=cell+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0);ivec4 z=raw(e);if(z.a>0&&z.g>>3==0){float ds=i==0?1.-f.x:i==1?f.x:i==2?1.-f.y:f.y;shore=max(shore,smoothstep(.55+.18*sin(N*1.1+w.x*.7+w.y*.5),.0,ds));}}c=mix(c,vec3(.82,.93,.97),shore*.38*(G<1.5?1.:0.));}
  if(kind==9){float v=noise(w*.35+vec2(N*.12,N*.05))+.5*noise(w*.9-vec2(N*.1,0.));c=mix(vec3(.72,.20,.03),vec3(1.,.72,.20),smoothstep(.45,1.1,v));light=vec3(1.);lamp=0.;}
  vec3 glow=vec3(1.25,.80,.42)*pow(lamp,1.6)*(G>2.?.6:1.)*mix(1.25,.10,Sky==1?Day:.5);c*=light*ao*(1.+edge)+glow;
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,mix(.84,1.13,Sky==1?Day:1.)-Wet*.3);if(a.a<.95)c=mix(c,a.rgb,.72);
  c+=smoothstep(60.,200.,(h-Lo)/X)*.03;o=vec4(pow(clamp(c,0.,1.),vec3(.94)),1);
}`;
const make=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p)||'the graphics driver refused the map');const u={};return{p,u:n=>u[n]??=gl.getUniformLocation(p,n)}};
let lay,lit,topp,te,fe,fb,tc,td,gw=0,gh=0,vao,blank;
const tex=(filter,w,h,src)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t};
function init(){lay=make(LAY,LAYF);lit=make(FULL,LIT);topp=make(FULL,TOPF);fe=gl.createFramebuffer();te=null;vao=gl.createVertexArray();fb=gl.createFramebuffer();gw=gh=0;blank=tex(gl.NEAREST,1,1);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
function size(w,h){if(w<=gw&&h<=gh&&w>gw*.4)return;gw=w;gh=h;if(tc){gl.deleteTexture(tc);gl.deleteTexture(td)}tc=tex(gl.NEAREST,w,h);td=tex(gl.NEAREST,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tc,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,td,0);if(te)gl.deleteTexture(te);te=tex(gl.NEAREST,Math.ceil(w/16),Math.ceil(h/16));gl.bindFramebuffer(gl.FRAMEBUFFER,fe);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,te,0)}
init();const max=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));
return{gl,max,
  picture:b=>tex(gl.LINEAR,0,0,b),data:b=>tex(gl.NEAREST,0,0,b),blank:()=>blank,drop:t=>gl.deleteTexture(t),reset(){tc=null;init()},
  // tiles: [{c,d,x,z,w}] coarse first, washes: [{c,x,z,w,a}], rects: [[x,z,w,h,r,g,b,a,solid]] in blocks. ox/oz/w/h: the area, g: blocks per dot.
  lay(ox,oz,w,h,g,tiles,washes,rects){
    size(w,h);gl.bindVertexArray(vao);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,gw,gh);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    for(const i of[gl.TEXTURE2,gl.TEXTURE1,gl.TEXTURE0]){gl.activeTexture(i);gl.bindTexture(gl.TEXTURE_2D,blank)}gl.useProgram(lay.p);gl.uniform2f(lay.u('S'),gw,gh);gl.uniform1i(lay.u('C'),0);gl.uniform1i(lay.u('D'),1);gl.uniform1i(lay.u('M'),0);
    const quad=(x,z,a,b)=>{gl.uniform4f(lay.u('R'),(x-ox)/g,(z-oz)/g,a/g,b/g);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
    for(const t of tiles){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.d);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.c);quad(t.x,t.z,t.w,t.w)}
    gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.DST_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    gl.uniform1i(lay.u('M'),2);for(const t of washes){gl.uniform4f(lay.u('K'),1,1,1,t.a);gl.bindTexture(gl.TEXTURE_2D,t.c);quad(t.x,t.z,t.w,t.w)}
    gl.uniform1i(lay.u('M'),1);let solid=false;for(const q of rects){if(q[8]!==solid){solid=q[8];if(solid)gl.blendFuncSeparate(gl.DST_ALPHA,gl.ZERO,gl.DST_ALPHA,gl.ZERO)}gl.uniform4f(lay.u('K'),solid?q[4]:q[4]*q[7],solid?q[5]:q[5]*q[7],solid?q[6]:q[6]*q[7],solid?.8:q[7]);quad(q[0],q[1],q[2],q[3])}
    gl.disable(gl.BLEND);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fe);gl.viewport(0,0,Math.ceil(gw/16),Math.ceil(gh/16));gl.useProgram(topp.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,td);gl.uniform1i(topp.u('D'),0);gl.uniform2i(topp.u('Z'),w,h);gl.drawArrays(gl.TRIANGLES,0,3);
  },
  light(k){ // k: camera and sky
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(lit.p);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,te);gl.uniform1i(lit.u('E'),2);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,td);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tc);const u=lit.u,e=k.ex/k.g;
    gl.uniform1i(u('C'),0);gl.uniform1i(u('D'),1);gl.uniform2f(u('V'),cv.width,cv.height);gl.uniform2f(u('Q'),(k.x-k.ox)/k.g,(k.z-k.oz)/k.g);gl.uniform2f(u('F'),-Math.sin(k.yaw),Math.cos(k.yaw));gl.uniform2f(u('O'),k.ox/k.g%65536,k.oz/k.g%65536);
    for(const[n,v]of Object.entries({S:k.s*k.px,Px:k.px,G:k.g,Y:k.y*e,T:k.tilt,X:e,Hi:(k.hi+1)*e,Lo:(k.lo-6)*e,N:k.time,Day:k.day,Wet:k.wet}))gl.uniform1f(u(n),v);
    gl.uniform3f(u('Sun'),...k.sun);gl.uniform1i(u('Flat'),k.flat?1:0);gl.uniform1i(u('Sky'),k.sky?1:0);gl.uniform2i(u('Z'),k.w,k.h);gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,3);
  }};
};
