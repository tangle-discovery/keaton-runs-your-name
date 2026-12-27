(()=>{
const {build,pose,inkAt,clamp,mix,W2,BOT,DS,bbox}=Course,M=window.META,TAU=Math.PI*2;
const $=s=>document.querySelector(s),body=document.body,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
/* ---- picture machine */
const cv=$('#c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){body.classList.add('nogl');return;}
const TS=2048,NL=/*NL*/;
const VS=`#version 300 es
layout(location=0) in vec2 q;layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;
uniform vec3 cam;uniform vec2 vp;out vec2 uv;out vec2 lp;flat out vec4 f2;flat out vec4 f3;flat out vec2 sz;
void main(){vec2 e=a0.zw;float L=max(length(e),1e-5);vec2 d=e/L,n=vec2(d.y,-d.x);float hh=a3.x;vec2 h=vec2(L+(a2.w==1.?hh:0.),hh);
 vec2 p=a0.xy+d*q.x*h.x+n*q.y*h.y;lp=q*h;sz=vec2(L,hh);uv=vec2(mix(a1.x,a1.z,q.x*.5+.5),mix(a1.w,a1.y,q.y*.5+.5));f2=a2;f3=a3;
 vec2 s=(p-cam.xy)*cam.z/vp*2.;gl_Position=vec4(s.x,-s.y,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;uniform sampler2DArray T;uniform vec3 cam;uniform vec3 ink;uniform vec3 card;in vec2 uv;in vec2 lp;flat in vec4 f2;flat in vec4 f3;flat in vec2 sz;out vec4 o;
void main(){float k=f2.w;
 if(k<.5){float g=texture(T,vec3(uv/2048.,f2.x)).r;vec2 dd=(sz-abs(lp))*cam.z;float m=min(dd.x,dd.y),bw=f3.w;float b=bw>0.?1.-smoothstep(bw-.6,bw+.6,m):0.;o=vec4(mix(vec3(g),vec3(1.),b),f3.z);}
 else if(k<1.5){float d=length(vec2(max(abs(lp.x)-sz.x,0.),lp.y))-sz.y;o=vec4(f3.y>.5?ink:card,clamp(.5-d*cam.z,0.,1.)*f3.z);}
 else{vec2 r=abs(lp)-(sz-f3.w);float d=length(max(r,0.))+min(max(r.x,r.y),0.);float a=1.-smoothstep(-f3.w*.2,f3.w,d);o=vec4(0.,0.,0.,a*a*f3.z);}}`;
let pr,uCam,uVp,uInk,uCard,tex;const N=16,MAX=12000,buf=new Float32Array(MAX*N);let nI=0;const ready=new Uint8Array(NL),pics=new Array(NL),queue=[];
const setup=()=>{const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);return h;};pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const U=n=>gl.getUniformLocation(pr,n);uCam=U('cam');uVp=U('vp');uInk=U('ink');uCard=U('card');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i+1,1);}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.R8,TS,TS,NL);
  for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,p,v);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);};
setup();
const decode=async i=>{const s=atob(window.SHEETS[i]);window.SHEETS[i]=null;const u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);const b=pics[i]=new Blob([u],{type:'image/webp'});load(i,b);};
const load=async(i,b)=>{let m;try{m=await createImageBitmap(b);}catch(_){m=new Image();m.src=URL.createObjectURL(b);await m.decode();}queue.push([i,m]);};
window.pump=i=>decode(i);
const upload=()=>{const j=queue.shift();if(!j)return;gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,j[0],TS,TS,1,gl.RED,gl.UNSIGNED_BYTE,j[1]);ready[j[0]]=1;if(j[1].close)j[1].close();};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready.fill(0);});cv.addEventListener('webglcontextrestored',()=>{setup();paint(colour);size();pics.forEach((b,i)=>b&&load(i,b));});
const push=(cx,cy,ex,ey,hh,x0,y0,x1,y1,layer,kind,shade,alpha,aux)=>{if(nI>=MAX)return;buf.set([cx,cy,ex,ey,x0,y0,x1,y1,layer,0,0,kind,hh,shade,alpha,aux],nI++*N);};
const cap=(a,b,r,ink)=>push((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/2||1e-4,(b[1]-a[1])/2,r,0,0,0,0,0,1,ink,1,0);
const shadow=(cx,cy,ex,ey,hh,soft,a)=>{const L=Math.hypot(ex,ey);push(cx,cy,ex/L*(L+soft),ey/L*(L+soft),hh+soft,0,0,0,0,0,2,1,a,soft);};
/* ---- one frame of film, his feet at x,y */
const tile=(x,y,a,clip,i,sc,border,sh,lift)=>{const c=M.clips[clip],n=c.n;i=((Math.round(i)%n)+n)%n;const g=c.o+i,lay=(g/M.per)|0,k=g%M.per;if(!ready[lay])return false;
  const X0=(k%M.cols)*M.cw,Y0=((k/M.cols)|0)*M.ch,H=M.H,cx=c.x[i];let l=cx-W2*H,r=cx+W2*H;if(l<1){r=Math.min(M.cw-1,r+1-l);l=1;}if(r>M.cw-1){l=Math.max(1,l-(r-M.cw+1));r=M.cw-1;}
  const top=c.t[i]*H,bot=BOT*H,w=(r-l)/2/H*sc,h=(top+bot)/2/H*sc,ox=((l+r)/2-cx)/H*sc,oy=(top-bot)/2/H*sc,cs=Math.cos(a),sn=Math.sin(a),px=x+ox*cs+oy*sn,py=y+ox*sn-oy*cs;
  if(sh)shadow(px+.03*sc+lift*.1,py+.07*sc+lift*.25,cs*w,sn*w,h,.1+lift*.2,.34);
  push(px,py,cs*w,sn*w,h,X0+l,Y0+M.gy-top,X0+r,Y0+M.gy+bot,lay,0,1,1,border);return true;};
/* ---- a big frame, for the ending */
const big=(x,y,a,w,name,i,border,lift)=>{const [f0,n]=M.big[name],g=f0+clamp(Math.round(i),0,n-1),lay=M.runSheets+((g/M.bper)|0),k=g%M.bper;if(!ready[lay])return;const X=(k%M.bcols)*M.bw+1,Y=((k/M.bcols)|0)*M.bh+1,h=w*M.bh/M.bw,cs=Math.cos(a),sn=Math.sin(a);
  shadow(x+w*(.03+lift*.12),y+w*(.07+lift*.3),cs*w,sn*w,h,w*(.09+lift*.25),.36-.1*lift);push(x,y,cs*w,sn*w,h,X,Y,X+M.bw-2,Y+M.bh-2,lay,0,1,1,border);};
/* ---- page */
const CARDS=[['#e2361f','#ffffff'],['#f6b800','#141210'],['#1a4bd6','#ffffff'],['#0b7a55','#ffffff'],['#f59ab5','#141210']];let colour=0;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const paint=i=>{colour=((i%5)+5)%5;const [p,k]=CARDS[colour];body.style.setProperty('--card',p);body.style.setProperty('--ink',k);$('meta[name=theme-color]').content=p;const a=rgb(p);gl.clearColor(a[0],a[1],a[2],1);gl.uniform3fv(uCard,a);gl.uniform3fv(uInk,rgb(k));};
let vw=1,vh=1,dpr=1;const cam={x:0,y:0,k:50};
const phone=()=>vw<=640;
const size=()=>{vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,phone()?3:2);cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);gl.viewport(0,0,cv.width,cv.height);};
// where the whole name sits, and where he lands: the two never overlap, so the last picture can be kept
const low=()=>!phone()&&vh<520,tall=()=>phone()||vh>vw*1.1;
const keys=()=>{const v=window.visualViewport;return v&&document.activeElement===key&&v.height<vh*.8?v.height:0;};
const berth=()=>{const W=tall()?Math.min(vw*(phone()?.8:.66),vh*(vh<620?.3:.35)*M.bw/M.bh):low()?vw*.29:clamp(vw*.28,Math.min(200,vh*.45),vh*.43*M.bw/M.bh),H=W*M.bh/M.bw;return {W,H,x:tall()?vw/2:vw-W/2-(low()?22:Math.max(28,vw*.035)),y:vh-H/2-(phone()?94:tall()?112:80)};};
const fit=()=>{const K=keys(),b=berth(),l=vw*(phone()?.035:.045),t=Math.max(14,vh*.045)+(phone()||low()?0:22),room=K?[[l,t,vw-l,K-14]]:tall()?[[l,t,vw-l,b.y-b.H/2-22]]:[[l,t,vw-l,b.y-b.H/2-26],[l,t,b.x-b.W/2-24,vh-104]];
  const [a,q,c,d]=C&&C.els.length?C.full:[0,0,1,1],w=c-a+.2,h=d-q+.2;let f=null;for(const [x0,y0,x1,y1] of room){const k=Math.min((x1-x0)/w,(y1-y0)/h,(phone()?84:112)*(C&&C.slots.length<3?1.5:1));if(!f||k>f.k*1.08)f={k,x:(a+c)/2-((x0+x1)/2-vw/2)/k,y:(q+d)/2-((y0+y1)/2-vh/2)/k};}return f;};
const landing=()=>{const f=C&&C.els.length?fit():cam,b=berth();return {x:f.x+(b.x-vw/2)/f.k,y:f.y+(b.y-vh/2)/f.k,w:b.W/2/f.k};};
// the one who is running is always big enough to know: about so many pixels tall, whatever the size of the writing
const LS=()=>clamp((phone()?88:low()?84:122)/cam.k,1.24,3.3);
/* ---- state */
let C=null,strokes=[],who='open',phase='show',colourNext=1,rs=0,rv=0,cover=Infinity,live=true,T=0,clock=0,finT=-1,hold=0,big0=null,drop=[],penAt=Infinity,penV=0,idle=0,pen=null,typed=null,vmax=6.4,still=0,jolt=-9,busy=false,base=[],showBtn=false,lastEl=-1;
const ui=()=>{body.dataset.s=who==='open'||who==='blank'?'open':showBtn?(who==='got'?'got':'done'):who==='got'?'sent':phase==='write'&&strokes.length?'write':'busy';};
const rebuild=()=>{C=build(strokes,typed!==null&&!base.length||who==='open'?3:7);rs=Math.min(rs,C.L);};
const shed=()=>{ // the old name falls off the page
  if(C)for(const o of C.slots)if(o.s<cover)drop.push({t:-rnd(o.n)*.12,o:{...o},x:o.x,y:o.y,a:o.a,vx:(rnd(o.n*3)-.5)*5,vy:-2-rnd(o.n*7)*3,w:(rnd(o.n*9)-.5)*6,c:o.clip,i:liveFrame(o)});
  if(big0){drop.push({t:0,big:big0,x:big0.x,y:big0.y,a:big0.a,vx:1,vy:-3,w:.8});big0=null;}};
const liveFrame=o=>o.clip==='stand'?bounce(clock*10+o.n*7,30):clock*24-o.s*3.1+o.n*.7;
const bounce=(v,n)=>{v=v%(2*n-2);return v<n?v:2*n-2-v;};
const go=(w,st,o={})=>{who=w;typed=null;base=[];strokes=st;rs=0;rv=0;finT=-1;hold=0;showBtn=false;still=0;live=!!o.live;cover=o.live?Infinity:0;phase=o.phase||'run';penAt=o.pen===undefined?Infinity:o.pen;C=null;rebuild();Object.assign(cam,fit());stare();ui();};
// between runs he stands by and looks at you
const stare=()=>{const L=landing();big0={x:L.x,y:L.y,w:L.w,a:.035,n:'face',i:calm?20:9+bounce(clock*12,17),lift:0};};
/* ---- drawing */
const drawInk=(from,to,S0,a0,a1)=>{for(const pass of S0?[1]:[0,1])for(const S of C.S){if(S0&&S!==S0)continue;if(S.o>to)break;const p=S.p;if(S.dot){if(S.o<to)cap(p[0],[p[0][0]+.001,p[0][1]],pass?.13:.17,pass);continue;}
    const st=Math.max(C.ink>220?2:1,Math.ceil(2*C.ink/DS/Math.max(1000,MAX-2*C.slots.length-600))),e=Math.min(p.length-1,Math.floor((Math.min(to-S.o,a1===undefined?1e9:a1))/S.ds)),b=a0===undefined?0:Math.max(0,Math.floor(a0/S.ds));for(let i=b;i<e;i+=st)cap(p[i],p[Math.min(i+st,p.length-1)],pass?.068:.105,pass);}};
const frameDraw=()=>{nI=0;const kp=cam.k*dpr,bw=clamp(cam.k*.03,1,3.2)*dpr;
  for(const d of drop){if(d.big)big(d.x,d.y,d.a,d.big.w*(d.sc||1),d.big.n,d.big.i,bw*1.6,.4);else tile(d.x,d.y,d.a,d.c,d.i,d.sc||1,bw,1,.4);}
  if(C&&C.els.length){const F=finT>=0?finT:-1,hit=F-LAND,v=Math.max(rv,3);
    const ls=LS(),lead=F<0?pose(C,rs,.4*ls):null;if(lead&&!lead.air)lead.f=lead.e.k==='run'?lead.e.f0[lead.clip]+(lead.f-lead.e.f0[lead.clip])*1.3/ls:lead.f;
    for(const o of C.slots){if(o.s>cover)break;let sc=1,up=0,ra=0,i;const q=cover-o.s;if(q<1.2&&cover<Infinity)sc=mix(1.2,1,sm(q/1.2));
      if(live)i=calm?o.f:liveFrame(o);else i=o.f+(o.clip==='stand'?0:4*(1-Math.exp(-q*.6)));
      if(hit>0&&hit<2&&big0&&!calm){const d=Math.hypot(o.x-big0.x,o.y-big0.y)/6,t=hit-d*.055;if(t>0&&t<.5){up=.34*Math.sin(Math.PI*t/.5)/(1+d*.12);ra=.1*Math.sin(TAU*t/.5)*(rnd(o.n)-.5);}}
      if(o.clip==='stand'&&!live)i=bounce(clock*10+o.n*7,30);
      
      tile(o.x+Math.sin(o.a)*up,o.y-Math.cos(o.a)*up,o.a+ra,o.clip,i,sc,bw,1,up);}
    drawInk(0,penAt);
    if(lead){const s=leadAt(lead,ls),up=s.air?.5+Math.sin(Math.PI*s.hop)*.6:.24;tile(s.x,s.y,s.a,s.clip,s.f,s.z||ls,bw*1.35,1,up);if(s.e.k==='dot')drawInk(0,penAt,s.e.S);if(s.e.k==='run'&&!s.air)drawInk(0,penAt,s.e.S,s.e.ua+s.u-.62*ls,s.e.ua+s.u+.62*ls);}
  }
  if(big0)big(big0.x,big0.y,big0.a,big0.w,big0.n,big0.i,clamp(big0.w*cam.k*.022,1.5,5)*dpr,big0.lift);
  gl.uniform3f(uCam,cam.x+shake.x,cam.y+shake.y,kp);gl.uniform2f(uVp,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,nI*N);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nI);};
// waiting, he stands small and out of the way of the next letter
const leadAt=(o,ls)=>{if(still>.12){const f=sm((still-.12)*4),z=mix(ls,1.3,f),e=vw/2/cam.k-.6*z;return {...o,z,x:mix(o.x,clamp(o.x,cam.x-e,cam.x+e),f),a:o.a*(1-f),clip:'stand',f:bounce(clock*10,30)};}return o;};
/* ---- the ending: off the last letter, head first into the sand, and that face */
const LAND=1.12,FACE=3.5;let F0=null;const shake={x:0,y:0};
const ending=dt=>{if(finT===0){const e=C.els.length?pose(C,C.L):{x:0,y:0,a:0,e:{dir:1}};const g=LS();F0={g,x:e.x+Math.sin(e.a)*.5*g,y:e.y-Math.cos(e.a)*.5*g,a:e.a,d:Math.cos(e.a)*(e.e.dir||1)<0?-1:1};if(big0){drop.push({t:0,big:big0,x:big0.x,y:big0.y,a:big0.a,vx:1.5,vy:-3,w:.8});big0=null;}snd.dive();}
  const t0=finT;finT+=dt;const t=finT,L=landing(),b=big0||(big0={});b.lift=0;const up=.5;
  const w0=.6*F0.g,w1=mix(w0,L.w,.45),edge=vw/2/cam.k-w1,ax=clamp(F0.x+(L.x>F0.x+1?1:F0.d)*.9*F0.g,cam.x-edge,cam.x+edge),ay=Math.max(F0.y-1.1*F0.g,cam.y-vh/2/cam.k+w1*.85);
  if(t<up){const f=t/up,e=1-(1-f)*(1-f);b.x=mix(F0.x,ax,f);b.y=mix(F0.y,ay,e);b.a=mix(F0.a,-.04,sm(f*1.6));b.w=mix(w0,w1,sm(f));b.n='jump';b.i=mix(7,14,f);b.lift=sm(f);}
  else if(t<LAND){const f=(t-up)/(LAND-up);b.x=mix(ax,L.x,sm(f*.5)*2*.5+f*.5);b.x=mix(ax,L.x,f);b.y=mix(ay,L.y,f*f);b.a=mix(-.04,.035,f);b.w=mix(w1,L.w,f*f*(2-f));b.n='jump';b.i=mix(14,24,f);b.lift=1-f*f;}
  else{b.x=L.x;b.y=L.y;b.w=L.w;const u=t-LAND;b.a=.035+.05*Math.exp(-u*5)*Math.sin(u*26);
    if(t0<LAND){snd.thump();jolt=T;live=true;cover=Infinity;}
    if(u<.2){b.n='jump';b.i=24+u*17;}else if(t<FACE){b.n='legs';const v=(u-.2)*22;b.i=v<41?v:81-v;}else{b.n='face';const v=(t-FACE)*12;b.i=v<26?v:calm?20:9+bounce(v-9,17);if(t0<FACE)snd.cadence();}
    if(t>LAND+1&&!showBtn&&who!=='open'){showBtn=true;ui();}}};
/* ---- time */
let last=0;
const step=dt=>{if(dirty)ink();T+=dt;clock+=calm?0:dt;
  for(const d of drop){d.t+=dt;if(d.t>0){d.vy+=100*(d.sc||1)*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.w*dt;}}drop=drop.filter(d=>d.t<1.1);
  if(penAt<Infinity&&C){penV=Math.min(penV+dt*30,11);penAt+=penV*dt*(1+Math.max(0,C.ink-60)/60);if(penAt>C.ink)penAt=Infinity;}
  if(big0&&finT<0&&!pen)stare();
  if(C&&C.els.length){
    // he waits on the last letter; nothing ends until the pen has been still a good while
    if(phase==='write'&&!pen&&!busy){idle+=dt;if(idle>REST)close();}
    if(finT>=0){ending(dt);if(finT>FACE+1.5&&phase!=='show'){phase='show';hold=0;}
      if(phase==='show'){hold+=dt;if(hold>(who==='open'?3:6.5)&&!calm){finT=-1;rs=0;rv=0;hold=0;}}}
    else{let end=C.L;if(pen)end=Math.max(0,end-.35-.55*LS());
      if(penAt<Infinity){let z=rs;while(z<Math.min(C.L,rs+3)){const k=inkAt(C,z);if(k!==null&&k>penAt-.6)break;z+=.25;}end=Math.min(end,z);}
      const gap=end-rs,want=gap<.02?0:Math.min(vmax+Math.max(0,phase==='write'?(gap-8)*.12:0),Math.max(1.5,gap<C.L-rs-.01?gap*7:99));rv=rv<want?Math.min(want,rv+dt*26):Math.max(want,rv-dt*60);
      const o0=rs;if(gap>0)rs=Math.min(end,rs+rv*dt);if(!live)cover=rs;else if(cover<Infinity)cover=Math.max(cover,rs);
      still=gap<.02&&phase==='write'?still+dt:0;steps(o0,rs);
      if(phase!=='write'&&rs>=C.L-.001){if(who!=='open'||!calm)finT=0;}}
  }
  // camera
  // it holds still while there is a pen about, and moves once, to show the whole of it
  if(C&&C.els.length&&!pen&&(phase!=='write'||typed!==null)){const g=fit(),r=1-Math.exp(-dt*(finT>=0&&finT<LAND?7.5:3.6)),lk=Math.log(cam.k)+(Math.log(g.k)-Math.log(cam.k))*r;cam.x=mix(cam.x,g.x,r);cam.y=mix(cam.y,g.y,r);cam.k=Math.exp(lk);}
  const j=T-jolt;shake.x=shake.y=0;if(j<.4&&!calm){const a=9/cam.k*Math.exp(-j*9);shake.y=a*Math.cos(j*60);shake.x=a*.4*Math.sin(j*47);}};
let hidden=false;
const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(innerWidth!==vw||innerHeight!==vh)resize();upload();if(queue.length>1&&T<1)upload();step(/*DT*/dt);frameDraw();};
const resize=()=>{size();if(!C||!C.els.length)return;const [a,b,c,d]=C.box,hx=vw/2/cam.k,hy=vh/2/cam.k;if(phase!=='write'||a<cam.x-hx||c>cam.x+hx||b<cam.y-hy||d>cam.y+hy)Object.assign(cam,fit());};
/* ---- his height is fixed when the page is blank, and what you drew is what you keep */
const HEIGHT=()=>phone()?clamp(vw*.115,34,48):clamp(Math.min(vw,vh*1.25)*.056,30,58),REST=4;
const close=()=>{if(phase!=='write'||!C)return;
  // very small writing is given more room, so there is something to run along; nothing is ever taken out
  const [a,b,c,d]=C.box,m=Math.hypot(c-a,d-b);if(typed===null&&m>.9&&m<7){const z=Math.min(3,7/m),g=rs/Math.max(.01,C.L);strokes=strokes.map(s=>s.map(p=>[p[0]*z,p[1]*z]));cam.x*=z;cam.y*=z;cam.k/=z;C=build(strokes);rs=g*C.L;if(cover<Infinity)cover=rs;}
  phase='run';vmax=clamp((C.L-rs)/8,6.4,34);ui();};
/* ---- the pen */
let dirty=false;const key=$('#key');
const P=e=>[cam.x+(e.clientX-vw/2)/cam.k,cam.y+(e.clientY-vh/2)/cam.k];
let down=null;
const off=()=>{if(big0){drop.push({t:0,big:big0,x:big0.x,y:big0.y,a:big0.a,vx:1.5,vy:-3,w:.8});big0=null;}};
const blank=keep=>{const k0=cam.k,x0=cam.x,y0=cam.y;shed();strokes=[];base=[];C=null;who='blank';phase='write';typed=null;if(!keep)key.value='';rs=rv=0;finT=-1;hold=0;live=false;cover=0;penAt=Infinity;showBtn=false;idle=0;vmax=7;still=0;paint(colourNext++);const k=HEIGHT(),r=k0/k;for(const d of drop){d.x=(d.x-x0)*r;d.y=(d.y-y0)*r;d.vx*=r;d.vy*=r;d.sc=r;}cam.x=cam.y=0;cam.k=k;stare();try{history.replaceState(null,'',location.pathname+location.search);}catch(_){}ui();};
// anything new joins what is there. He goes back to work from the last letter.
const more=()=>{if(who==='open'||who==='blank'){if(who==='open')blank(true);who='own';off();}else if(phase!=='write'){who='own';off();if(finT>=0||phase==='show')rs=Math.max(rs,C.L-.01);if(cover===Infinity)cover=C.L;finT=-1;hold=0;phase='write';showBtn=false;vmax=7;}idle=0;};
const begin=()=>{more();if(typed!==null){base=strokes;typed=null;key.value='';}penAt=Infinity;pen=[P(down.e)];strokes=[...strokes,pen];ui();};
const ink=()=>{dirty=false;C=strokes.length?build(strokes):null;rs=C?Math.min(rs,C.L):0;};
const undo=()=>{if(pen||who!=='own'||!strokes.length)return;if(typed!==null){key.value=[...key.value].slice(0,-1).join('');words();return;}
  more();const S=C.S[C.S.length-1];for(const o of C.slots)if(o.e.S===S&&o.s<cover)drop.push({t:0,o,x:o.x,y:o.y,a:o.a,vx:(rnd(o.n*3)-.5)*5,vy:-3,w:(rnd(o.n*9)-.5)*6,c:o.clip,i:liveFrame(o)});
  strokes=strokes.slice(0,-1);ink();if(cover<Infinity)cover=Math.min(cover,rs);if(!C){who='blank';live=false;cover=0;cam.x=cam.y=0;cam.k=HEIGHT();stare();}ui();};
cv.addEventListener('pointerdown',e=>{if(e.button||down)return;e.preventDefault();if(document.activeElement===key)key.blur();cv.focus({preventScroll:true});info(false);snd.wake();down={id:e.pointerId,e:{clientX:e.clientX,clientY:e.clientY},on:false};try{cv.setPointerCapture(e.pointerId);}catch(_){}
  if(who==='own'&&phase==='write'){down.on=true;begin();dirty=true;}});
cv.addEventListener('pointermove',e=>{if(!down||e.pointerId!==down.id)return;if(!down.on){if(Math.hypot(e.clientX-down.e.clientX,e.clientY-down.e.clientY)<7)return;down.on=true;begin();}
  for(const c of (e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])){const q=P(c),l=pen[pen.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>.02)pen.push(q);}dirty=true;});
const onHim=e=>{if(!big0)return false;const x=cam.x+(e.clientX-vw/2)/cam.k-big0.x,y=cam.y+(e.clientY-vh/2)/cam.k-big0.y;return Math.abs(x)<big0.w&&Math.abs(y)<big0.w*M.bh/M.bw;};
const lift=e=>{if(!down||e.pointerId!==down.id)return;if(!down.on&&e.type==='pointerup'){if(onHim(e)){if(phase==='show'){finT=-1;rs=0;rv=0;hold=0;}}else begin();}
  if(pen&&pen.length===1)pen.push([pen[0][0]+.001,pen[0][1]]);const had=pen;pen=null;down=null;idle=0;snd.wake();if(had){ink();ui();}};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);cv.addEventListener('contextmenu',e=>e.preventDefault());
/* ---- the keyboard, in a cursive hand */
const G=window.SCRIPT,Z=.235;
const curve=p=>{if(p.length<3)return p;const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<5;k++){const t=k/5,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)));}}o.push(p[p.length-1]);return o;};
/* a letter outside the cursive hand is taken from the reader's own fonts and thinned to a line he can run along */
const MARK={'\u0301':[[-1,0,2,-4]],'\u0300':[[1,0,-2,-4]],'\u0302':[[-3,0,0,-3.5,3,0]],'\u030c':[[-3,-3.5,0,0,3,-3.5]],'\u0303':[[-4,-1,-2,-3,1,-1,4,-3]],'\u0308':[[-2.6,-2,-2.5,-2],[2.6,-2,2.7,-2]],'\u0304':[[-3,-2,3,-2]],'\u0306':[[-3,-3,0,0,3,-3]],'\u030a':[[0,0,-2,-2,0,-4,2,-2,0,0]],'\u0307':[[0,-2,.1,-2]],'\u0327':[[0,20,2,22,-1,24]]};
const known=ch=>{const d=[...ch.normalize('NFD')];return G[d[0]]&&d.slice(1).every(m=>MARK[m])?d:null;};
const traced=new Map();
const trace=txt=>{if(traced.has(txt))return traced.get(txt);const F='300 72px "PingFang SC","Hiragino Sans","Noto Sans CJK SC","Noto Sans",system-ui,sans-serif',cx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});cx.font=F;const W=Math.min(1800,Math.ceil(cx.measureText(txt).width)+24),H=128;cx.canvas.width=W;cx.canvas.height=H;cx.font=F;cx.fillText(txt,12,92);
  const im=cx.getImageData(0,0,W,H).data,b=new Uint8Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)b[y*W+x]=im[(y*W+x)*4+3]>110?1:0;
  const R=[-W,-W+1,1,W+1,W,W-1,-1,-W-1];for(let go=true,n=0;go&&n<60;n++){go=false;for(const q of [0,1]){const kill=[];for(let i=W+1;i<b.length-W-1;i++){if(!b[i])continue;let s=0,t=0;for(let k=0;k<8;k++){const v=b[i+R[k]];s+=v;if(!v&&b[i+R[(k+1)&7]])t++;}if(s<2||s>6||t!==1)continue;const N=b[i-W],E=b[i+1],S=b[i+W],O=b[i-1];if(q?N*E*O||N*S*O:N*E*S||E*S*O)continue;kill.push(i);}for(const i of kill)b[i]=0;if(kill.length)go=true;}}
  const near=i=>{const o=[];for(const k of [0,2,4,6])if(b[i+R[k]])o.push(i+R[k]);for(const k of [1,3,5,7])if(b[i+R[k]]&&!b[i+R[k-1]]&&!b[i+R[(k+1)&7]])o.push(i+R[k]);return o;};
  const seen=new Set(),lines=[],E=(a,c)=>a<c?a*1e6+c:c*1e6+a;const walk=(a,c)=>{const p=[a];while(!seen.has(E(a,c))){seen.add(E(a,c));p.push(c);const n=near(c);if(n.length!==2)break;const d=n[0]===a?n[1]:n[0];a=c;c=d;}return p;};
  const on=[];for(let i=0;i<b.length;i++)if(b[i])on.push(i);for(const i of on){const n=near(i);if(!n.length)lines.push([i,i]);else if(n.length!==2)for(const c of n)if(!seen.has(E(i,c)))lines.push(walk(i,c));}for(const i of on)for(const c of near(i))if(!seen.has(E(i,c)))lines.push(walk(i,c));
  let L=lines.map(p=>p.map(i=>[i%W,(i/W)|0]));const len=p=>p.length;
  // straight on through a crossing, the way a pen would go
  const way=(p,e)=>{const n=Math.min(9,p.length-1),a=e?p[p.length-1]:p[0],c=e?p[p.length-1-n]:p[n],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [(c[0]-a[0])/l,(c[1]-a[1])/l];};
  L=L.filter(p=>len(p)>6||(L.length<4||!L.some(q=>q!==p&&[q[0],q[q.length-1]].some(z=>[p[0],p[p.length-1]].some(w=>Math.hypot(z[0]-w[0],z[1]-w[1])<3)))));
  for(;;){let best=null;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)for(const a of [0,1])for(const c of [0,1]){const A=a?L[i][L[i].length-1]:L[i][0],B=c?L[j][L[j].length-1]:L[j][0];if(Math.hypot(A[0]-B[0],A[1]-B[1])>5)continue;const u=way(L[i],a),v=way(L[j],c),d=u[0]*v[0]+u[1]*v[1];if(d<-.6&&(!best||d<best.d))best={i,j,a,c,d};}
    if(!best)break;const A=best.a?L[best.i]:L[best.i].slice().reverse(),B=best.c?L[best.j].slice().reverse():L[best.j];L.splice(best.j,1);L[best.i]=[...A,...B];}
  const rtl=/[\u0590-\u08ff\ufb1d-\ufefc]/.test(txt),mid=p=>p.reduce((s,q)=>s+q[0],0)/p.length;
  L=L.map(p=>{const a=p[0],c=p[p.length-1];return (Math.abs(a[0]-c[0])>Math.abs(a[1]-c[1])?(a[0]>c[0])!==rtl:a[1]>c[1])?p.slice().reverse():p;}).sort((p,q)=>rtl?mid(q)-mid(p):mid(p)-mid(q));
  const z=.42,out={w:(W-24)*z+4,s:L.map(p=>p.filter((_,i)=>i%4===0||i===p.length-1).map(([x,y])=>[(x-12)*z,9+(y-92)*z]))};traced.set(txt,out);return out;};
const NO=/\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]/u;
// one line of writing, in strokes, from x=0
const line=(txt,z)=>{const out=[];let x=0,cur=null,extra=[],odd='';const end=()=>{if(cur){out.push(cur);cur=null;}out.push(...extra);extra=[];};
  const flush=()=>{const t=odd.trimEnd();if(t){end();const g=trace(t);for(const s of g.s)out.push(s.map(p=>[(x+p[0])*z,p[1]*z]));x+=g.w+(odd.length-t.length)*10;}odd='';};
  for(const ch of txt.normalize('NFC')){if(NO.test(ch)&&!/\d/.test(ch))continue;if(ch===' '){if(odd){odd+=ch;continue;}end();x+=10;continue;}const d=known(ch);if(!d){odd+=ch;continue;}flush();const g=G[d[0]];
    g[1].forEach((s,si)=>{const p=[];for(let k=0;k<s.length;k+=2)p.push([(x+s[k])*z,s[k+1]*z]);let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
      if(cur&&Math.hypot(cur[cur.length-1][0]-p[0][0],cur[cur.length-1][1]-p[0][1])<3.4*z)cur.push(...p.slice(1));else if(si>0&&L<9*z)extra.push(p);else{if(cur)out.push(cur);cur=p;}});
    const top=Math.min(...g[1].flatMap(s=>s.filter((_,k)=>k&1)),0),wide=Math.max(...g[1].flatMap(s=>s.filter((_,k)=>!(k&1))),0);for(const m of d.slice(1))for(const s of MARK[m]){const p=[];for(let k=0;k<s.length;k+=2)p.push([(x+wide*.55+s[k])*z,((m==='\u0327'?-11:top-3)+s[k+1])*z]);extra.push(p);}
    x+=g[0];}
  flush();end();return {s:out.map(curve),w:x*z};};
// broken only at the spaces, into as many lines as make the letters largest
const word=txt=>{const z=phone()?.165:Z,W=txt.split('\n').map(t=>t.trim().split(/ +/).filter(Boolean)),lay=n=>{const out=[];for(const w of W){if(n>=w.length||W.length>1){out.push(...(W.length>1?[w.join(' ')]:w));continue;}const len=w.map(t=>line(t,z).w+10*z);let lo=Math.max(...len),hi=len.reduce((a,b)=>a+b,0);const pack=m=>{const o=[[]];let s=0;w.forEach((t,i)=>{if(s+len[i]>m&&o[o.length-1].length){o.push([]);s=0;}o[o.length-1].push(t);s+=len[i];});return o;};for(let i=0;i<24;i++){const m=(lo+hi)/2;pack(m).length>n?lo=m:hi=m;}out.push(...pack(hi+1e-6).map(o=>o.join(' ')));}return out;};
  let best=null;const b=berth(),aw=phone()?vw*.93:vw*.9,ah=phone()?b.y-b.H/2-60:b.y-b.H/2-70;for(let n=1;n<=Math.min(5,Math.max(...W.map(w=>w.length),1));n++){const L=lay(n).map(t=>line(t,z)),w=Math.max(...L.map(l=>l.w),1),h=(L.length*30+4)*z,k=Math.min(aw/w,ah/h);if(!best||k>best.k*1.05)best={k,L};}
  const w0=Math.max(...best.L.map(l=>l.w)),q=clamp(best.k/(phone()?28:46),.62,1);return best.L.flatMap((l,i)=>l.s.map(s=>s.map(p=>[(p[0]+(txt.includes('\n')&&i?w0-l.w:0))*q,(p[1]+i*30*z)*q])));};
let hush=0;const note=t=>{const n=$('#note');n.textContent=t;n.classList.toggle('on',!!t);clearTimeout(hush);if(t)hush=setTimeout(()=>note(''),3200);};
const words=()=>{const v=key.value,bad=[...v].find(c=>/\p{Extended_Pictographic}/u.test(c)&&!/\d/.test(c));if(bad)note("He can't run along "+bad);
  if(typed===null){if(!v.trim())return;if(who==='own'&&strokes.length){more();const [a,,,d]=C.box;base=strokes;base.at0=[a,d+18*Z];}else{if(who==='got')blank(true);more();base=[];}typed='';}else more();
  const from=penAt===Infinity?(C?C.ink:0):penAt,grew=v.length>=typed.length;typed=v;const w=word(v);strokes=base.length?[...base,...w.map(s=>s.map(p=>[p[0]+base.at0[0],p[1]+base.at0[1]]))]:w;idle=0;
  if(!strokes.length){C=null;who='blank';typed=null;rs=0;cover=0;live=false;cam.x=cam.y=0;cam.k=HEIGHT();stare();ui();return;}rebuild();if(cover<Infinity)cover=Math.min(cover,C.L);penAt=grew?Math.min(from,C.ink):Infinity;ui();};
key.addEventListener('input',()=>{snd.wake();words();});key.addEventListener('compositionstart',()=>busy=true);key.addEventListener('compositionend',()=>{busy=false;idle=0;});
const say=()=>{key.focus({preventScroll:true});key.setSelectionRange(key.value.length,key.value.length);};$('#type').onclick=()=>{snd.wake();say();};
addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229&&document.activeElement===key)return;if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!e.shiftKey){e.preventDefault();undo();return;}if(e.metaKey||e.ctrlKey||e.altKey)return;
  const bt=e.target.closest&&e.target.closest('button,a');if(bt&&(e.key==='Enter'||e.key===' '||e.key==='Tab'))return;
  if(e.key==='Escape'){info(false);return;}
  if(e.key==='Enter'){if(phase==='write'&&C){close();key.blur();}else if(phase==='show'&&finT>=0){finT=-1;rs=0;rv=0;}return;}
  if(e.key==='Backspace'&&typed===null){e.preventDefault();undo();return;}
  if((e.key.length===1||e.key==='Backspace'||e.key==='Process'||e.key==='Dead')&&document.activeElement!==key)say();});
/* ---- the link carries the strokes */
const B='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',Q=20;
const thin=(p,e)=>{if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];while(st.length){const [a,b]=st.pop();let m=0,mi=0;const A=p[a],D=p[b],l=Math.hypot(D[0]-A[0],D[1]-A[1]);for(let i=a+1;i<b;i++){const d=l<1e-6?Math.hypot(p[i][0]-A[0],p[i][1]-A[1]):Math.abs((p[i][0]-A[0])*(D[1]-A[1])-(p[i][1]-A[1])*(D[0]-A[0]))/l;if(d>m){m=d;mi=i;}}if(m>e){keep[mi]=1;st.push([a,mi],[mi,b]);}}return p.filter((_,i)=>keep[i]);};
const enc=()=>{let o;for(const e of [.035,.06,.1,.18,.3]){const [a,b]=bbox(C.S.map(S=>S.p));o=B[colour];let px=0,py=0;const num=v=>{let n=v<0?-2*v-1:2*v;do{const d=n&31;n>>=5;o+=B[d|(n?32:0)];}while(n);};for(const S of C.S){const r=thin(S.p,e);num(r.length);for(const p of r){const x=Math.round((p[0]-a)*Q),y=Math.round((p[1]-b)*Q);num(x-px);num(y-py);px=x;py=y;}}if(o.length<1900)break;}return o;};
const dec=t=>{let i=0;const c=B.indexOf(t[i++]);const num=()=>{let n=0,s=0,d;do{d=B.indexOf(t[i++]);if(d<0||s>25)throw 0;n|=(d&31)<<s;s+=5;}while(d&32);return n&1?-(n+1)/2:n/2;};const out=[];let x=0,y=0;while(i<t.length){const n=num();if(n<1||n>3000||out.length>200)throw 0;const s=[];for(let k=0;k<n;k++){x+=num();y+=num();if(Math.abs(x)>1e4||Math.abs(y)>1e4)throw 0;s.push([x/Q,y/Q]);}out.push(n>2?curve(s):s);}if(!out.length)throw 0;return {st:out,c};};
let tip=0;
const share=async()=>{if(!C)return;const h='#'+enc();try{history.replaceState(null,'',h);}catch(_){location.hash=h;}const url=location.href.split('#')[0]+h,b=$('#send');
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Buster Keaton is running this name',url});return;}catch(e){if(e.name==='AbortError')return;}}
  let ok=false;try{await navigator.clipboard.writeText(url);ok=true;}catch(_){const t=document.createElement('textarea');t.value=url;t.style.cssText='position:fixed;opacity:0';body.append(t);t.select();try{ok=document.execCommand('copy');}catch(_){}t.remove();}
  clearTimeout(tip);b.textContent=ok?'Link copied':'Copy the address';tip=setTimeout(()=>b.textContent='Send',2600);};
$('#send').onclick=share;$('#new').onclick=$('#mine').onclick=()=>{snd.wake();info(false);note('');blank();cv.focus({preventScroll:true});};$('#done').onclick=()=>{snd.wake();close();key.blur();cv.focus({preventScroll:true});};$('#undo').onclick=undo;
const info=v=>{$('#info').hidden=!v;$('#src').setAttribute('aria-expanded',v);};$('#src').onclick=()=>info($('#info').hidden);
/*SOUND*/
$('#snd').onclick=()=>snd.toggle();
/* ---- open */
size();
const open=()=>{let g=null;if(location.hash.length>4)try{g=dec(location.hash.slice(1));}catch(_){}
  if(g){paint(g.c);colourNext=colour+1;go('got',g.st,{pen:5});penV=14;vmax=clamp(C.L/8,6.4,34);}
  else{paint(0);colourNext=1;go('open',word(phone()?'Bus\nter':'Buster'),{live:true,phase:'show'});rs=C.L*.42;vmax=8;}};
open();addEventListener('hashchange',()=>{if(location.hash.length>4&&who!=='own'){drop=[];big0=null;open();}});
requestAnimationFrame(loop);
/*HOOK*/
})();
