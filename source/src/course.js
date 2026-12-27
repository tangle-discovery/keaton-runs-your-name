'use strict';
/* ---- a line becomes a course. One unit is one Keaton: head to foot. */
const Course=(()=>{
const M=window.META,DS=.08,W2=.53,BOT=.075;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
const smooth=(pts,it,spot)=>{const P=[pts[0]];for(const p of pts){const q=P[P.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>.004)P.push(p);}
  const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const L=D[D.length-1];const bb=bbox([P]);if(L<.3||Math.hypot(bb[2]-bb[0],bb[3]-bb[1])<spot){let x=0,y=0;for(const p of P){x+=p[0];y+=p[1];}return {dot:true,x:x/P.length,y:y/P.length,L:0,p:[[x/P.length,y/P.length]]};}
  const n=Math.max(4,Math.round(L/DS)+1);let R=[],j=0;
  for(let i=0;i<n;i++){const d=L*i/(n-1);while(j<P.length-2&&D[j+1]<d)j++;const f=clamp((d-D[j])/Math.max(1e-6,D[j+1]-D[j]),0,1),a=P[j],b=P[Math.min(j+1,P.length-1)];R.push([mix(a[0],b[0],f),mix(a[1],b[1],f)]);}
  for(let k=0;k<it;k++){const Q=R.map(p=>p.slice());for(let i=1;i<n-1;i++){R[i][0]=(Q[i-1][0]+2*Q[i][0]+Q[i+1][0])/4;R[i][1]=(Q[i-1][1]+2*Q[i][1]+Q[i+1][1])/4;}}
  return {p:R,L,ds:L/(n-1)};};
const bbox=st=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const s of st)for(const p of s){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1]);}return [a,b,c,d];};
// which side of the ink is the ground? Upright where it can be, a wall where it must be, and few changes of side.
const tilt=(ex,ey)=>{const a=Math.abs(Math.atan2(ey,ex))*57.3;return a<58?0:((a-58)/32)**2;};
const sides=S=>{const p=S.p,n=p.length,w=5,t=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-w)],b=p[Math.min(n-1,i+w)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;t.push([(b[0]-a[0])/l,(b[1]-a[1])/l]);}
  const SW=1.5;let c0=0,c1=.05;const bk=[];for(let i=0;i<n;i++){const a=tilt(t[i][0],t[i][1])*S.ds,b=tilt(-t[i][0],-t[i][1])*S.ds;bk.push([c0<=c1+SW?0:1,c1<=c0+SW?1:0]);const x=Math.min(c0,c1+SW)+a,y=Math.min(c1,c0+SW)+b;c0=x;c1=y;}
  let s=c0<=c1?0:1;const sd=new Array(n);for(let i=n-1;i>=0;i--){sd[i]=s;s=bk[i][s];}
  let R=[],i0=0;for(let i=1;i<=n;i++)if(i===n||sd[i]!==sd[i0]){R.push([i0,Math.min(i,n-1),sd[i0]?-1:1]);i0=i;}
  for(let k=0;k<R.length&&R.length>1;k++)if((R[k][1]-R[k][0])*S.ds<.7){const r=R[k];if(k)R[k-1][1]=r[1];else R[1][0]=r[0];R.splice(k,1);k=-1;for(let z=1;z<R.length;z++)if(R[z][2]===R[z-1][2]){R[z-1][1]=R[z][1];R.splice(z,1);z--;}}
  return R;};
const at=(S,u)=>{const p=S.p,f=clamp(u/S.ds,0,p.length-1),i=Math.min(p.length-2,f|0),k=f-i;return [mix(p[i][0],p[i+1][0],k),mix(p[i][1],p[i+1][1],k)];};
const poseRun=(e,u,look=.46)=>{const S=e.S,g=at(S,e.ua+u);let h=look,a,b,ex,ey,l;do{a=at(S,e.ua+Math.max(0,u-h));b=at(S,e.ua+Math.min(e.len,u+h));ex=(b[0]-a[0])*e.dir;ey=(b[1]-a[1])*e.dir;l=Math.hypot(ex,ey);h*=.6;}while(l<.12&&h>.08);
  return {x:g[0],y:g[1],a:Math.atan2(ey,ex)};};
const RIGHT=['park','house'],FPU={park:5,house:4.7,stad:5};
// where in its shot is he after u units of this stretch
const frame=(e,u)=>{let c;if(e.k==='dot')return ['stand',0];if(e.dir<0)c='stad';else c=RIGHT[(e.c0+((u/7)|0))%2];return [c,e.f0[c]+u*FPU[c]];};
const pose=(C,s,look)=>{const E=C.els;if(!E.length)return null;s=clamp(s,0,C.L);let i=0;while(i<E.length-1&&s>E[i].s+E[i].len)i++;const e=E[i],u=s-e.s;
  if(e.k==='run'){const o=poseRun(e,u,look),[c,f]=frame(e,u);o.e=e;o.u=u;o.clip=c;o.f=f;o.air=0;return o;}
  if(e.k==='dot')return {x:e.x,y:e.y,a:0,e,u,clip:'stand',f:0,air:0};
  const f=clamp(u/e.len,0,1),A=e.A,B=e.B,l=M.clips[e.clip].l[e.leap],q=f<.5?mix(l[0],l[1],f*2):mix(l[1],l[2],f*2-1);
  return {x:mix(A.x,B.x,f),y:mix(A.y,B.y,f)-4*e.h*f*(1-f),a:mix(A.a,B.a,f*f*(3-2*f)),e,u,clip:e.clip,f:q,air:1,hop:f};};
const inTile=(o,x,y,top)=>{const c=Math.cos(o.a),s=Math.sin(o.a),dx=x-o.x,dy=y-o.y,u=dx*c+dy*s,v=dx*s-dy*c;return u>-W2&&u<W2&&v>-BOT&&v<top;};
const pts=(o,X,Y)=>{const c=Math.cos(o.a),s=Math.sin(o.a),r=[];for(const v of Y)for(const u of X)r.push([o.x+u*c+v*s,o.y+u*s-v*c]);return r;};
const HIM=[[-.2,0,.2],[.12,.36,.6,.84]],ALL=[[-.42,-.14,.14,.42],[.02,.28,.56,.84,1.06]];
const slots=(C,over)=>{const out=[],G=new Map();if(!over)C.S.forEach((S,q)=>{if(!S.dot)for(let i=0;i<S.p.length;i+=2){const k=Math.floor(S.p[i][0]/.4)*4099+Math.floor(S.p[i][1]/.4),l=G.get(k);l?l.push(q,i):G.set(k,[q,i]);}});
  const ok=o=>{for(const q of out){if(Math.abs(q.x-o.x)>2.2||Math.abs(q.y-o.y)>2.2)continue;let n=0;for(const p of q.him)if(inTile(o,p[0],p[1],1.12))n++;if(n>1)return false;n=0;for(const p of o.him)if(inTile(q,p[0],p[1],1.12))n++;if(n>4)return false;n=0;for(const p of q.all)if(inTile(o,p[0],p[1],1.12))n++;if(n>8)return false;}
    let n=0;for(const p of o.him){let hit=false;const gx=Math.floor(p[0]/.4),gy=Math.floor(p[1]/.4);for(let a=-1;a<2&&!hit;a++)for(let b=-1;b<2&&!hit;b++){const l=G.get((gx+a)*4099+gy+b);if(l)for(let k=0;k<l.length;k+=2){const S=C.S[l[k]],i=l[k+1];if(S===o.e.S&&Math.abs(i*S.ds-o.e.ua-o.u)<1.3)continue;const dx=S.p[i][0]-p[0],dy=S.p[i][1]-p[1];if(dx*dx+dy*dy<.0225){hit=true;break;}}}if(hit)n++;}
    return n<6;};
  for(const e of C.els){if(e.k==='hop')continue;const m=e.k==='dot'?1:Math.max(1,Math.round(e.len/1.04)),sp=e.len/m;
    for(let i=0;i<m;i++)for(const d of [0,.22,-.22,.42]){const s=e.s+clamp((i+.5+d)*sp,0,e.len),o=pose(C,s);o.s=s;o.him=pts(o,HIM[0],HIM[1]);o.all=pts(o,ALL[0],ALL[1]);if(ok(o)){o.n=out.length;out.push(o);break;}if(e.k==='dot')break;}}
  return out;};
const build=(strokes,it=7)=>{const C={els:[],S:[],L:0,ink:0};let s=0,cr=0;const f0={park:4,house:0,stad:22};let prev=null,leap=0;
  // the dot on an i is a dot however carelessly it is made: small beside the letters around it
  let tall=0;for(const s of strokes){const [a,b,c,d]=bbox([s]);tall=Math.max(tall,Math.hypot(c-a,d-b));}const spot=clamp(tall*.18,.12,.8);
  strokes.forEach((pt,si)=>{if(!pt.length)return;const S=smooth(pt,it,spot);S.i=si;S.o=C.ink;C.ink+=S.L+.4;C.S.push(S);
    const add=e=>{e.S=S;e.si=si;
      if(prev){const A=prev.k==='dot'?{x:prev.x,y:prev.y,a:0}:poseRun(prev,prev.len),B=e.k==='dot'?{x:e.x,y:e.y,a:0}:poseRun(e,0),D=Math.hypot(B.x-A.x,B.y-A.y),dx=B.x-A.x;
        const clip=(Math.abs(dx)>.35?dx:(e.dir||1))>=0?'park':'stad',up=Math.max(0,A.y-B.y);
        const h={k:'hop',A,B,D,clip,leap:clip==='park'?[0,2,3][leap++%3]:leap++%5,h:clamp(.42+.16*D+.2*up,.42,1.5),len:clamp(1.25+.66*D,1.35,7),s};C.els.push(h);s+=h.len;}
      e.s=s;C.els.push(e);s+=e.len;prev=e;};
    if(S.dot)add({k:'dot',x:S.x,y:S.y,len:.9,dir:1});
    else for(const [a,b,dir] of sides(S)){const len=(b-a)*S.ds,e={k:'run',ua:a*S.ds,len,dir,c0:cr,f0:{...f0}};if(dir>0)cr+=1+((len/7)|0);if(dir<0)f0.stad+=len*5+9;else{f0.park+=len*2.6+13;f0.house+=len*2.6+7;}add(e);}});
  C.L=s;C.slots=slots(C);if(C.ink>30&&C.slots.length<C.ink*(C.ink>90?.6:.3)){C.over=true;C.slots=slots(C,true);}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const S of C.S)for(const p of S.p){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}C.box=[x0,y0,x1,y1];
  for(const o of C.slots)for(const p of pts(o,[-.55,.55],[-.05,1.15])){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}C.full=[x0,y0,x1,y1];
  return C;};
// how much ink has gone down by the time he is at s
const inkAt=(C,s)=>{const o=pose(C,s);if(!o)return 0;const e=o.e;return e.k==='run'?e.S.o+e.ua+o.u:e.k==='dot'?e.S.o+.4:null;};
return {build,pose,poseRun,at,inkAt,clamp,mix,W2,BOT,DS,bbox};
})();
