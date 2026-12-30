// Motor: esqueletos 3D + camara 3D + FX de tinta. Todo es funcion pura del fotograma.
'use strict';
const W=1080,H=1920,FPS=24,D2R=Math.PI/180;
const cv=document.getElementById('c'),main=cv.getContext('2d');
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:true})};
const layer=mk(),maskc=mk(),outc=mk();
let g=main;
const lerp=(a,b,p)=>a+(b-a)*p,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rng=s=>{s=(s*2654435761)>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const h1=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const noise=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(h1(i),h1(i+1),u)*2-1};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix=(a,b,p)=>[0,1,2].map(i=>lerp(a[i],b[i],p));
const EASE={lin:p=>p,in:p=>p*p*p,out:p=>1-Math.pow(1-p,3),xo:p=>p>=1?1:1-Math.pow(2,-9*p),io:p=>p*p*(3-2*p),in2:p=>p*p,out2:p=>1-(1-p)*(1-p)};

/* ---------- POSES: angulos absolutos, 0=abajo, +=adelante, 180=arriba ---------- */
//        lean head  brazoA     brazoB     piernaA    piernaB   espada
const P={
stand:  [2,0,   14,24,   -10,4,    8,2,     -9,-11,  40],
pocket: [-3,4,  -28,28,  -34,22,   9,2,     -9,-10,  40],
walkA:  [2,2,   -28,28,  -34,22,   26,14,   -22,-34, 40],
walkB:  [2,2,   -28,28,  -34,22,   -20,-36, 24,14,   40],
guard:  [14,4,  42,128,  18,118,   38,2,    -28,-52, 150],
start:  [74,-8, 12,2,    -95,-60,  82,-28,  -48,-66, -80],
dash:   [70,-14,-70,-86, -98,-108, 72,-18,  -58,-82, -100],
dash2:  [66,-14,-90,-100,-70,-80,  -52,-86, 78,-10,  -100],
wind:   [4,0,   -55,45,  45,120,   36,4,    -34,-52, 200],
jab:    [28,0,  96,93,   -48,52,   52,4,    -48,-54, 92],
cross:  [34,0,  -45,58,  98,94,    54,2,    -46,-52, 92],
upwind: [48,0,  -20,30,  40,110,   72,-30,  -10,-66, -40],
upper:  [-14,-12,168,174,-40,20,   14,-6,   -24,-44, 175],
kwind:  [6,2,   40,118,  -20,60,   70,-40,  -6,-14,  120],
kmid:   [-38,14,30,104,  -70,-20,  98,94,   -9,-14,  120],
khigh:  [-48,20,20,96,   -80,-40,  138,134, -4,-14,  120],
knee:   [-6,4,  60,130,  -60,20,   112,12,  -10,-18, 120],
fly:    [-52,16,10,90,   -80,-50,  94,91,   62,-62,  120],
axeup:  [-24,8, 50,40,   -80,-60,  172,166, -8,-16,  120],
axe:    [36,-6, -60,-30, -110,-130,48,40,   -20,-34, 120],
sweep:  [30,-10,-30,-10, 20,8,     84,88,   74,-62,  120],
back:   [58,-20,20,8,    -20,60,   112,108, -14,-16, 120],
slam:   [78,-14,22,4,    -120,-150,84,-44,  -26,-88, 4],
land:   [52,-14,20,6,    -90,-125, 88,-38,  28,-82,  -70],
kneel:  [30,14, 30,20,   10,16,    84,2,    4,-88,   10],
hhead:  [-32,-34,50,20,  -10,30,   34,14,   -14,-36, 60],
hgut:   [56,24, 88,60,   70,98,    18,-6,   26,8,    60],
hup:    [-46,-44,30,60,  -60,-20,  30,4,    -2,-28,  60],
limp:   [40,34, 24,10,   14,2,     10,-12,  -4,-22,  20],
fall:   [-64,-20,120,140,96,118,   66,40,   92,58,   130],
tuck:   [62,22, 70,120,  60,116,   112,-24, 100,-34, 120],
block:  [4,8,   76,158,  62,146,   40,4,    -34,-54, 170],
palm:   [18,-2, 94,92,   84,96,    46,2,    -44,-54, 92],
wide:   [0,0,   92,90,   -92,-90,  30,28,   -30,-30, 90],
raise:  [-8,-14,160,172, 146,166,  26,14,   -26,-34, 170],
push:   [26,-4, 98,94,   92,96,    50,8,    -42,-52, 92],
power:  [10,-10,34,66,   -40,-4,   38,8,    -36,-46, 60],
lean:   [-50,14,-20,34,  -28,28,   34,2,    8,-28,   40],
duck:   [66,-26,-24,30,  -30,24,   86,-28,  10,-80,  40],
slash:  [34,0,  66,58,   60,62,    54,0,    -48,-56, 62],
slup:   [-6,0,  150,160, 140,150,  34,4,    -36,-50, 215],
slside: [20,0,  96,96,   80,92,    54,2,    -46,-54, 96],
lie:    [2,0,   30,10,   -30,-8,   12,-4,   -4,8,    30],
hover:  [8,4,   22,40,   -30,-6,   16,-26,  -6,-40,  60],
chamber:[-30,10,60,30,   -90,-70,  150,60,  -10,-70, 120],
};
const L={torso:.54,head:.2,ua:.3,fa:.3,th:.43,sh:.43,foot:.1,w:.142,sword:1.05};
class Fighter{
  constructor(o){Object.assign(this,{col:[0,0,0],acc:[80,230,255],keys:[]},o)}
  k(f,x,pose,o={}){const p=this.keys[this.keys.length-1]||{h:0,z:0};
    this.keys.push({f,x,pose:P[pose]||(()=>{throw Error('pose '+pose)})(),y:o.y||0,z:o.z??p.z,h:o.h??p.h,rot:o.rot||0,e:EASE[o.e||'xo']});
    if(this.keys.length>1&&f<=p.f)throw Error(this.name+' key order '+f);return this}
  // golpe: armar -> impactar -> seguir
  s(f,x,w,p,o={}){const n=o.n||3,l=this.keys[this.keys.length-1];this.k(Math.max(f-n,l.f+.5),x-(o.dx??.25)*(Math.cos((o.h??l.h)*D2R)),w,{...o,rot:o.rot0??o.rot,y:o.y0??o.y,e:'out'});this.k(f,x,p,{...o,e:'in2'});return this}
  state(f){const K=this.keys;let i=0;while(i<K.length-1&&K[i+1].f<=f)i++;const a=K[i],b=K[i+1]||a;
    const p=b===a?1:b.e(clamp((f-a.f)/(b.f-a.f)));const br=Math.sin(f*.13+(this.seed||0))*1.2;
    return{x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p),z:lerp(a.z,b.z,p),h:lerp(a.h,b.h,p),rot:lerp(a.rot,b.rot,p),pose:a.pose.map((v,j)=>lerp(v,b.pose[j],p)+(j<6?br*(j?1:.6):0))}}
  joints(f){f=Math.max(f,this.keys[0].f);const c=this._c||(this._c=new Map()),kk=Math.round(f*64);if(c.has(kk))return c.get(kk);
    const s=this.state(f),q=s.pose,d=a=>[Math.sin(a*D2R),-Math.cos(a*D2R)],add=(p,v,l,z)=>[p[0]+v[0]*l,p[1]+v[1]*l,z??p[2]];
    const J={},hip=[0,0,0];J.hip=hip;const up=[Math.sin(q[0]*D2R),Math.cos(q[0]*D2R)];
    const mid=add(hip,[Math.sin(q[0]*.55*D2R),Math.cos(q[0]*.55*D2R)],L.torso*.5);J.mid=mid;
    const nk=add(mid,[Math.sin(q[0]*1.3*D2R),Math.cos(q[0]*1.3*D2R)],L.torso*.5);J.neck=nk;const hl=(q[0]*1.1+q[1])*D2R;
    J.head=add(nk,[Math.sin(hl),Math.cos(hl)],L.head+.055);const sh=add(nk,up,-.07);J.sho=sh;const lz=.1;
    for(const[n,i,z]of[['A',2,-lz],['B',4,lz]]){const s0=add(sh,[0,0],0,z*.9);J['sh'+n]=s0;J['el'+n]=add(s0,d(q[i]),L.ua,z*1.7);J['hand'+n]=add(J['el'+n],d(q[i+1]),L.fa,z*1.3)}
    for(const[n,i,z]of[['A',6,-lz],['B',8,lz]]){const h0=add(hip,[0,0],0,z*.6);J['hp'+n]=h0;J['kn'+n]=add(h0,d(q[i]),L.th,z);J['an'+n]=add(J['kn'+n],d(q[i+1]),L.sh,z);J['foot'+n]=add(J['an'+n],d(q[i+1]+62),L.foot,z)}
    J.tip=add(J.handA,d(q[10]),L.sword);J.butt=add(J.handA,d(q[10]),-.2);
    const cr=Math.cos(s.rot*D2R),sr=Math.sin(s.rot*D2R);let mn=9;
    for(const n in J){const p=J[n],u=p[0]*cr+p[1]*sr,v=-p[0]*sr+p[1]*cr;p[0]=u;p[1]=v;if(n!='tip'&&n!='butt')mn=Math.min(mn,v-(n=='head'?L.head:L.w/2))}
    const ch=Math.cos(s.h*D2R),sn=Math.sin(s.h*D2R),O={};
    for(const n in J){const p=J[n];O[n]=[s.x+p[0]*ch-p[2]*sn,p[1]-mn+s.y,s.z+p[0]*sn+p[2]*ch]}
    if(c.size>4000)c.clear();c.set(kk,O);return O}
}
/* ---------- CAMARA ---------- */
const cam={};
function pchip(K,i,get,f){const a=K[i],b=K[i+1];if(!b||b.cut)return get(a);const hh=b.f-a.f,d=(get(b)-get(a))/hh;
  const tan=(j)=>{const p=K[j-1],q=K[j],r=K[j+1];if(!p||!r||q.cut||r.cut)return 0;const d0=(get(q)-get(p))/(q.f-p.f),d1=(get(r)-get(q))/(r.f-q.f);return d0*d1<=0?0:2*d0*d1/(d0+d1)};
  const m0=tan(i),m1=tan(i+1),p=clamp((f-a.f)/hh),p2=p*p,p3=p2*p;return get(a)*(2*p3-3*p2+1)+hh*m0*(p3-2*p2+p)+get(b)*(-2*p3+3*p2)+hh*m1*(p3-p2)}
function camAt(S,f,shake=true){const K=S.cam;let i=0;while(i<K.length-1&&K[i+1].f<=f)i++;
  const tg=k=>{const w=k.sm??3,o=[0,0,0];let n=0;for(let j=-2;j<=2;j++){let p;const ff=f+j*w/2;
    if(Array.isArray(k.on))p=k.on;else if(k.on=='mid'){const a=S.ch[0].joints(ff).mid,b=S.ch[1].joints(ff).mid;p=a.map((v,q)=>(v+b[q])/2)}else p=S.ch[k.on].joints(ff).mid;
    p.forEach((v,q)=>o[q]+=v);n++}return[o[0]/n+(k.dx||0),o[1]/n+(k.dy||0),o[2]/n]};
  const a=K[i],b=K[i+1],G=n=>pchip(K,i,k=>k[n]||0,f);let T=tg(a);
  if(b&&!b.cut){const p=ss(a.f,b.f,f),U=tg(b);T=T.map((v,q)=>lerp(v,U[q],p))}
  let d=Math.exp(pchip(K,i,k=>Math.log(k.d),f)),yaw=G('yaw')+noise(f*.03)*1.1,pi=G('p')+noise(f*.027+50)*.6,roll=G('roll')+noise(f*.021+90)*.5,lens=pchip(K,i,k=>k.lens||1,f);
  let sx=0,sy=0;if(shake)for(const e of S.shk){const u=f-e.f;if(u>=0&&u<20){const A=e.a*Math.exp(-u*.24);sx+=A*(h1(Math.floor(f)*3.1+e.f)*2-1);sy+=A*(h1(Math.floor(f)*7.7+e.f)*2-1);roll+=A*.035*(h1(Math.floor(f)*1.7)*2-1);d*=1-.0011*A*Math.exp(-u*.35)}}
  // encuadre automatico: ambos luchadores siempre dentro
  const fw=k=>k.on=='mid'?(k.fit??1):0,w=b&&!b.cut?lerp(fw(a),fw(b),ss(a.f,b.f,f)):fw(a);
  if(w>0){let sep=0,dz=0,vy=0;for(let j=-2;j<=2;j++){const A=S.ch[0].joints(f+j*1.5).mid,B=S.ch[1].joints(f+j*1.5).mid,c=Math.cos(yaw*D2R),q=Math.sin(yaw*D2R);sep+=Math.abs((A[0]-B[0])*c-(A[2]-B[2])*q)/5;dz+=Math.abs((A[0]-B[0])*q+(A[2]-B[2])*c)/5;vy+=Math.abs(A[1]-B[1])/5}
    const need=Math.max((sep+2.4)*1450*lens/W+dz*.5,(vy+2.6)*1450*lens/H*1.25+dz*.3);if(need>d)d=lerp(d,need,w)}
  const y=yaw*D2R,p=pi*D2R;let pos=[T[0]-d*Math.sin(y)*Math.cos(p),T[1]+d*Math.sin(p),T[2]-d*Math.cos(y)*Math.cos(p)];if(pos[1]<.18)pos[1]=.18;
  let F=[T[0]-pos[0],T[1]-pos[1],T[2]-pos[2]];const l=Math.hypot(...F);F=F.map(v=>v/l);const R=[Math.cos(y),0,-Math.sin(y)];
  const U=[F[1]*R[2]-F[2]*R[1],F[2]*R[0]-F[0]*R[2],F[0]*R[1]-F[1]*R[0]];
  Object.assign(cam,{pos,F,R,U,roll,fl:1450*lens,sx,sy,T,d})}
const toC=p=>{const a=p[0]-cam.pos[0],b=p[1]-cam.pos[1],c=p[2]-cam.pos[2];return[a*cam.R[0]+b*cam.R[1]+c*cam.R[2],a*cam.U[0]+b*cam.U[1]+c*cam.U[2],a*cam.F[0]+b*cam.F[1]+c*cam.F[2]]};
const NEAR=.25;
const pr=p=>{const c=toC(p);if(c[2]<NEAR)return null;const s=cam.fl/c[2];return[c[0]*s,-c[1]*s,s,c[2]]};
function setT(c){c.setTransform(1,0,0,1,W/2+cam.sx,H*.53+cam.sy);c.rotate(cam.roll*D2R)}
function poly(ps){const c=ps.map(toC),o=[];for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)o.push(a);if(ia!=ib){const t=(NEAR-a[2])/(b[2]-a[2]);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),NEAR])}}
  if(o.length<3)return false;g.beginPath();o.forEach((q,i)=>{const s=cam.fl/q[2];i?g.lineTo(q[0]*s,-q[1]*s):g.moveTo(q[0]*s,-q[1]*s)});g.closePath();return true}
function line3(ps,col,w,al=1){g.strokeStyle=rgb(col,al);g.lineCap=g.lineJoin='round';let on=false;g.beginPath();let sc=0;for(const p of ps){const q=pr(p);if(!q){on=false;continue}sc=Math.max(sc,Math.min(q[2],400));on?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);on=true}g.lineWidth=Math.max(.8,w*sc);g.stroke()}

/* ---------- FIGURA ---------- */
function drawFig(F,f,o={}){const J=F.joints(f),col=o.col||F.col,al=o.al??1;const pts={};for(const n in J){const q=pr(J[n]);if(!q)return;pts[n]=q}
  g.save();g.globalAlpha=al;g.lineCap=g.lineJoin='round';const W0=L.w*(o.fat||1);
  const limb=(ns,w,st)=>{const s=ns.reduce((a,n)=>a+pts[n][2],0)/ns.length;g.strokeStyle=st||rgb(col);g.lineWidth=w*s;g.beginPath();ns.forEach((n,i)=>i?g.lineTo(pts[n][0],pts[n][1]):g.moveTo(pts[n][0],pts[n][1]));g.stroke()};
  const fire=o.flat?0:(F.fire?F.fire(f):0);
  const leg=(n)=>{if(n=='A'&&fire>.01){const a=pts.hpA,b=pts.footA,gr=g.createLinearGradient(a[0],a[1],b[0]+.01,b[1]);const k=1-fire*.85;gr.addColorStop(0,rgb(col));gr.addColorStop(clamp(k*.55),rgb(col));gr.addColorStop(clamp(k*.55+.2),'#d8401c');gr.addColorStop(clamp(k*.55+.36),'#ff8a1e');gr.addColorStop(1,'#ffe75a');limb(['hpA','knA','anA','footA'],W0,gr)}
    else limb(['hp'+n,'kn'+n,'an'+n,'foot'+n],W0)};
  const near=toC([J.hip[0],J.hip[1],J.hip[2]]);const aF=toC(J.knA)[2]<toC(J.knB)[2],ns=aF?['B','A']:['A','B'];
  const sword=()=>{if(!F.sword)return;const a=pts.handA,b=pts.tip,c=pts.butt,s=a[2];if(o.flat){g.strokeStyle=rgb(col);g.lineWidth=.045*s;g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(b[0],b[1]);g.stroke();return}
    const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,bw=.034*s,cv=.05*s;g.fillStyle='#fdfcf8';g.strokeStyle='#6d7276';g.lineWidth=.012*s;g.beginPath();g.moveTo(a[0]+nx*bw,a[1]+ny*bw);g.quadraticCurveTo((a[0]+b[0])/2+nx*(bw+cv),(a[1]+b[1])/2+ny*(bw+cv),b[0],b[1]);g.quadraticCurveTo((a[0]+b[0])/2+nx*(cv-bw),(a[1]+b[1])/2+ny*(cv-bw),a[0]-nx*bw,a[1]-ny*bw);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#3c4247';g.lineWidth=.06*s;g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(a[0],a[1]);g.stroke();g.lineWidth=.035*s;g.beginPath();g.moveTo(a[0]+nx*.09*s,a[1]+ny*.09*s);g.lineTo(a[0]-nx*.09*s,a[1]-ny*.09*s);g.stroke()};
  limb(['sh'+ns[0],'el'+ns[0],'hand'+ns[0]],W0*.92);leg(ns[0]);if(ns[0]=='A')sword();
  g.strokeStyle=rgb(col);g.lineWidth=W0*1.12*pts.mid[2];g.beginPath();g.moveTo(pts.hip[0],pts.hip[1]);g.quadraticCurveTo(pts.mid[0]*2-(pts.hip[0]+pts.neck[0])/2,pts.mid[1]*2-(pts.hip[1]+pts.neck[1])/2,pts.neck[0],pts.neck[1]);g.lineTo(pts.head[0],pts.head[1]);g.stroke();
  limb(['shA','shB'],W0);
  if(F.scarf)scarf(F,f,o.flat?col:F.scarf,pts);
  g.fillStyle=rgb(col);g.beginPath();g.arc(pts.head[0],pts.head[1],L.head*pts.head[2],0,7);g.fill();
  leg(ns[1]);limb(['sh'+ns[1],'el'+ns[1],'hand'+ns[1]],W0*.92);if(ns[1]=='A')sword();
  g.restore()}
function scarf(F,f,col){const N=9,ps=[];for(let i=0;i<N;i++){const J=F.joints(f-i*.75),q=J.neck,b=F.state(f).h*D2R;ps.push([q[0]-Math.cos(b)*i*.05,q[1]-i*i*.0035+Math.sin(f*.45-i*.8)*.012*i+.02,q[2]-Math.sin(b)*i*.05+.02*i])}
  const s=pr(ps[0]);if(!s)return;g.fillStyle=rgb(col);const up=[],dn=[];for(let i=0;i<N;i++){const q=pr(ps[i]);if(!q)return;const p=pr(ps[Math.max(0,i-1)]),n=pr(ps[Math.min(N-1,i+1)]);if(!p||!n)return;let dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy)||1;const w=(.052+.004*i)*q[2];up.push([q[0]-dy/l*w,q[1]+dx/l*w]);dn.unshift([q[0]+dy/l*w,q[1]-dx/l*w])}
  g.beginPath();[...up,...dn].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();const J=F.joints(f),n=pr(J.neck);g.beginPath();g.ellipse(n[0],n[1],.135*n[2],.075*n[2],0,0,7);g.fill()}
function ghosts(F,f){const a=F.joints(f).hip,b=F.joints(f-1).hip,v=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(v<.16)return;const k=clamp((v-.16)*2.2);const c=mix(F.col,F.acc,.45);for(let i=5;i>0;i--)drawFig(F,f-i*.28,{al:.17*k*(1-i/7)+.03,col:c})}
// estela de pincel de una articulacion
function trail(F,jn,f,o){const N=16,dur=o.dur||4,ps=[];let len=0,last;for(let i=0;i<=N;i++){const w=F.joints(f-i/N*dur)[jn];if(last)len+=Math.hypot(w[0]-last[0],w[1]-last[1],w[2]-last[2]);last=w;const q=pr(w);if(!q)return;ps.push(q)}
  if(len<(o.min??.7))return;const k=clamp((len-(o.min??.7))*1.6),r=rng(Math.floor(f)*31+jn.length*7+(o.seed||0));
  const band=(w,c,al,jag)=>{const u=[],d=[];for(let i=0;i<=N;i++){const q=ps[i],p=ps[Math.max(0,i-1)],n=ps[Math.min(N,i+1)];let dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy)||1;const t=i/N,ww=w*q[2]*Math.pow(1-t,.75)*(t<.12?.55+t*3.7:1);const a=ww*(1+(r()-.5)*jag),b=ww*(1+(r()-.5)*jag);u.push([q[0]-dy/l*a,q[1]+dx/l*a]);d.unshift([q[0]+dy/l*b,q[1]-dx/l*b])}g.fillStyle=rgb(c,al*k);g.beginPath();[...u,...d].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
  const bris=(n,sp,c,al,lw)=>{for(let b=0;b<n;b++){const off=(r()*2-1)*sp,s0=Math.floor(r()*5),e0=Math.min(N,s0+5+Math.floor(r()*9));g.strokeStyle=rgb(c,al*k*(.5+r()*.5));g.lineWidth=Math.max(1,lw*ps[0][2]*(.4+r()));g.lineCap='round';g.beginPath();for(let i=s0;i<=e0;i++){const q=ps[i],p=ps[Math.max(0,i-1)],nn=ps[Math.min(N,i+1)];const dx=nn[0]-p[0],dy=nn[1]-p[1],l=Math.hypot(dx,dy)||1;const X=q[0]-dy/l*off*q[2],Y=q[1]+dx/l*off*q[2];i==s0?g.moveTo(X,Y):g.lineTo(X,Y)}g.stroke()}};
  const w=o.w||.09;
  if(o.kind=='fire'){glow(ps[3][0],ps[3][1],ps[0][2]*1.1,[255,130,20],.3*k);band(w*2.2,[255,120,20],.22,.5);band(w*1.45,[238,92,18],.92,.75);band(w*1.12,[255,150,24],.95,.5);band(w*.7,[255,214,60],.95,.4);band(w*.3,[255,250,205],.9,.3);bris(9,w*2,[255,120,20],.8,.014)}
  else if(o.kind=='blade'){band(w*1.2,[40,46,54],.85,.5);band(w,[255,255,255],.96,.25);bris(5,w*1.6,[30,34,42],.7,.01)}
  else{band(w*1.5,F.acc,.25,.6);band(w*1.05,F.col,.75,.6);bris(11,w*1.5,F.acc,.75,.012);bris(5,w*1.2,F.col,.8,.016)}}

/* ---------- FX ---------- */
function glow(x,y,r,c,a){if(a<=0||r<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgb(c,a));q.addColorStop(.35,rgb(c,a*.5));q.addColorStop(1,rgb(c,0));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
function needles(x,y,s,n,r0,r1,w,cs,r,al=1,dir,spread){for(let i=0;i<n;i++){const a=dir==null?(i+r()*.9)/n*6.283:dir+(r()+r()-1)*spread,l=lerp(r0,r1,Math.pow(r(),1.6))*s,b=r()*.18*l,ww=w*s*(.4+r());const c=Math.cos(a),q=Math.sin(a);g.fillStyle=rgb(cs[Math.floor(r()*cs.length)],al);g.beginPath();g.moveTo(x+c*b,y+q*b);const m=lerp(b,l,.35+.2*r());g.lineTo(x+c*m-q*ww,y+q*m+c*ww);g.lineTo(x+c*l,y+q*l);g.lineTo(x+c*m+q*ww,y+q*m-c*ww);g.fill()}}
const PAL={cy:[[40,235,255],[130,250,255],[20,170,235],[240,255,255]],pu:[[120,60,190],[60,20,100],[190,140,245]],fi:[[255,130,20],[255,190,40],[240,90,20],[255,240,140]],ink:[[22,24,38],[60,66,80],[20,22,30]],st:[[255,255,255],[60,66,76],[255,240,190]]};
const FX={
 burst(e,u,f){const D=e.dur||7;if(u>=D)return;const q=pr(e.p);if(!q)return;const s=q[2]*e.s,r=rng(e.seed+Math.floor(u)*13),k=1-u/D,c=PAL[e.c];glow(q[0],q[1],s*1.7,c[0],.5*k);const gr=.65+.5*EASE.out(clamp(u/3));
   needles(q[0],q[1],s*gr,26,.35,1.25,.045*k+.01,c,r,Math.min(1,k*1.8));if(u<3)needles(q[0],q[1],s*.6,14,.4,.9,.09,[c[1],c[c.length-1]],r,1);
   const r2=rng(e.seed);for(let i=0;i<16;i++){const a=r2()*6.28,v=(.5+r2()*1.6)*s,d=v*EASE.out(clamp((u+1)/D));const X=q[0]+Math.cos(a)*d,Y=q[1]+Math.sin(a)*d+u*u*s*.004;const ll=.1*s*k;g.strokeStyle=rgb(i%3?PAL.ink[0]:c[0],k);g.lineWidth=.018*s*k+1;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*ll,Y+Math.sin(a)*ll);g.stroke()}},
 ring(e,u,f){const D=e.dur||11;if(u>=D)return;const k=1-u/D,R=e.s*EASE.out(clamp((u+.6)/D)),n=e.n||[1,0,0];circ3(e.p,n,R,e.c||[52,18,84],e.g||[140,80,215],k,e.w||.03,e.seed+Math.floor(u))},
 bolt(e,u,f){const D=e.dur||6;if(u>=D)return;bolt3(e.a,e.b,e.seed+Math.floor(u/1.5),e.s||.05,1-u/D*.7,e.br??3)},
 dust(e,u,f){const D=e.dur||26;if(u>=D)return;const r=rng(e.seed),k=u/D;for(let i=0;i<(e.n||16);i++){const a=r()*6.28,v=(.4+r())*e.s,t=EASE.out(k),q=pr([e.p[0]+Math.cos(a)*v*t*(e.fl||1.3),e.p[1]+(.1+r()*(e.up||.7))*e.s*t,e.p[2]+Math.sin(a)*v*t*.8]);const sz=(.16+r()*.3)*e.s*(.4+t),sh=r();if(!q)continue;const c=mix(e.col||[176,168,156],[232,226,214],sh*.8);g.fillStyle=rgb(c,.62*(1-k)*(1-k*.3));g.beginPath();for(let j=0;j<4;j++){const b=j*1.57+sh*6;g.moveTo(q[0],q[1]);g.arc(q[0]+Math.cos(b)*sz*.42*q[2],q[1]+Math.sin(b)*sz*.3*q[2],sz*.62*q[2],0,7)}g.fill()}},
 rocks(e,u,f){const D=e.dur||34;if(u>=D)return;const r=rng(e.seed),t=u/FPS;for(let i=0;i<(e.n||12);i++){const a=r()*6.28,v=(1+r()*3)*e.s,vy=(2.5+r()*5)*e.s*(e.up||1),z=(.05+r()*r()*.24)*(e.sz||1),q0=[e.p[0]+Math.cos(a)*v*t+(e.vx||0)*t,e.p[1]+vy*t-6*t*t,e.p[2]+Math.sin(a)*v*t*.7+(e.vz||0)*t];rock(q0,z,r()*6+t*(r()-.5)*9,e.seed+i,e.col,clamp((D-u)/8))}},
 crack(e,u,f){const r=rng(e.seed),k=EASE.out(clamp((u+1)/5)),al=e.al||.5;if(e.pit){g.fillStyle=rgb(e.pit,.55*k);const c=[];for(let i=0;i<26;i++){const a=i/26*6.283,R=e.s*.42*k*(.9+r()*.2);c.push([e.p[0]+Math.cos(a)*R,.005,e.p[2]+Math.sin(a)*R])}if(poly(c))g.fill()}
   for(let i=0;i<(e.n||13);i++){let a=(i+r()*.8)/(e.n||13)*6.283,x=e.p[0],z=e.p[2],ps=[[x,.01,z]];const m=5,l=e.s*(.5+r()*.6)*k/m;for(let j=0;j<m;j++){a+=(r()-.5)*.9;x+=Math.cos(a)*l;z+=Math.sin(a)*l;ps.push([x,.01,z])}line3(ps,e.col||[96,88,78],.016*(1+r()),al)}
   if(e.rings)for(const R of[.45,.8]){const c=[];for(let i=0;i<=40;i++){const a=i/40*6.283,q=R*e.s*k*(1+(r()-.5)*.05);c.push([e.p[0]+Math.cos(a)*q,.01,e.p[2]+Math.sin(a)*q])}line3(c,e.col||[96,88,78],.02,al*.7)}},
 star(e,u,f){const D=e.dur||8;if(u>=D)return;const q=pr(e.p);if(!q)return;const r=rng(e.seed+Math.floor(u));const s=q[2]*e.s,k=1-u/D;glow(q[0],q[1],s*2,PAL[e.c][0],.8*k);needles(q[0],q[1],s,46,.5,1.6,.05,[[255,255,255],PAL[e.c][1]],r,1);for(const a of[0,1.571,3.1416,4.712])needles(q[0],q[1],s*2,1,1.4,1.6,.03,[[255,255,255]],r,k,a,.02)},
 slash(e,u,f){const D=e.dur||6;if(u>=D)return;const q=pr(e.p);if(!q)return;const k=1-u/D,s=q[2]*e.s,a=e.a*D2R,t=EASE.out(clamp((u+1)/3));const dx=Math.cos(a),dy=Math.sin(a);for(const[c,w]of[[[24,28,38],.07],[[255,255,255],.05]]){g.fillStyle=rgb(c,1);g.beginPath();g.moveTo(q[0]-dx*s*t,q[1]-dy*s*t);g.quadraticCurveTo(q[0]-dy*s*(.35+w*k*1.6),q[1]+dx*s*(.35+w*k*1.6),q[0]+dx*s*t,q[1]+dy*s*t);g.quadraticCurveTo(q[0]-dy*s*(.35-w*k),q[1]+dx*s*(.35-w*k),q[0]-dx*s*t,q[1]-dy*s*t);g.fill()}},
 hole(e,u,f){const r=rng(e.seed),k=EASE.out(clamp((u+1)/3)),ps=[];for(let i=0;i<22;i++){const a=i/22*6.283,R=e.s*k*(.75+r()*.45);ps.push([e.p[0]+Math.cos(a)*R,Math.max(.02,e.p[1]+Math.sin(a)*R),e.p[2]])}if(poly(ps)){g.fillStyle=rgb([84,68,48],.95);g.fill();g.strokeStyle=rgb([130,108,78],.9);g.lineWidth=5;g.stroke()}},
 orb(e,u,f){if(u>=e.dur)return;const R=e.r(f);if(R<=.01)return;const q=pr(e.at(f));if(!q)return;const s=R*q[2],r=rng(Math.floor(f));glow(q[0],q[1],s*1.8,[120,50,190],.75);g.fillStyle='#1c0b2b';g.beginPath();for(let i=0;i<=60;i++){const a=i/60*6.283,k=s*(1+(r()-.5)*.045);g.lineTo(q[0]+Math.cos(a)*k,q[1]+Math.sin(a)*k)}g.fill();glow(q[0],q[1],s*.95,[70,30,110],.5);
   for(let i=0;i<9;i++){const a=f*.35+i*.7,rr=s*(1.1+.35*r());g.strokeStyle=rgb([150,90,220],.55);g.lineWidth=2+3*r();g.beginPath();g.ellipse(q[0],q[1],rr,rr*(.35+.5*h1(i)),i*.8,a,a+.8);g.stroke()}},
 pillar(e,u,f){const D=e.dur||40;if(u>=D)return;const k=EASE.out(clamp(u/12)),al=clamp((D-u)/14),q=pr(e.p);if(!q)return;const s=q[2]*e.s;glow(q[0],q[1]-s*.9*k,s*2.6*k,[255,140,30],.8*al);
   const r=rng(e.seed),B=[];for(let i=0;i<34;i++){const cap=i<22,a=r()*6.283,R=Math.sqrt(r());B.push(cap?[Math.cos(a)*R*.85,-1.55-Math.sin(a)*R*.5,.2+r()*.24,r()]:[(r()-.5)*.3*(1+Math.pow(1-(i-22)/12,2)*2.4),.12-(i-22)/12*1.4,.24+r()*.1,r()])}
   if(u<16)needles(q[0],q[1]-s*.5*k,s,40,.7,2.6*k+.4,.05,PAL.fi,rng(e.seed+Math.floor(u)),clamp((16-u)/8));
   for(const[c,w,oy]of[[[92,60,44],1.12,-.05],[[222,80,20],.95,0],[[255,146,28],.7,.05],[[255,214,76],.44,.1],[[255,250,214],.2,.14]]){g.fillStyle=rgb(c,al);g.beginPath();for(const[x,y,z,o]of B){const X=q[0]+x*s*k*(1+u*.006),Y=q[1]+(y*k*(1+u*.008)+oy)*s,Z=z*s*w*k*(1+.12*Math.sin(f*.35+o*20));g.moveTo(X+Z,Y);g.arc(X,Y,Z,0,7)}g.fill()}},
 dome(e,u,f){const D=e.dur||24;if(u>=D)return;const q=pr(e.p);if(!q)return;const R=q[2]*e.s*EASE.out(clamp(u/D)),k=1-u/D;const gr=g.createRadialGradient(q[0],q[1],R*.3,q[0],q[1],R);gr.addColorStop(0,'rgba(255,255,255,'+k+')');gr.addColorStop(.8,`rgba(220,245,255,${.75*k})`);gr.addColorStop(.95,`rgba(255,190,90,${.8*k})`);gr.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],R,0,7);g.fill()},
 lines(e,u,f){if(u>=e.dur)return;const r=rng(Math.floor(f)*7+e.seed),al=Math.min(1,u/2,(e.dur-u)/3);g.save();g.setTransform(1,0,0,1,W/2,H/2);for(let i=0;i<(e.n||60);i++){const a=e.rad?r()*6.283:(e.a||0)*D2R;g.fillStyle=rgb(r()<.5?(e.c1||[255,255,255]):(e.c2||[90,84,76]),al*(.2+.5*r()));if(e.rad){const a0=520+r()*400,l=300+r()*900,w=2+r()*7;const c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(c*a0,s*a0*1.25);g.lineTo(c*(a0+l)-s*w,s*(a0+l)*1.25+c*w);g.lineTo(c*(a0+l)+s*w,s*(a0+l)*1.25-c*w);g.fill()}else{g.save();g.rotate(a);const y=(r()*2-1)*1100;if(Math.abs(y)>120||r()<.25){const x=(r()*2-1)*900,l=250+r()*800,w=1+r()*5;g.beginPath();g.moveTo(x-l,y);g.lineTo(x,y-w);g.lineTo(x+l,y);g.lineTo(x,y+w);g.fill()}g.restore()}}g.restore()},
 beam(e,u,f){const D=e.dur;if(u>=D)return;const k=Math.min(1,(D-u)/5),a=pr(e.a(f)),b=pr(e.b(f));if(!a||!b)return;const r=rng(Math.floor(f)*3+e.seed),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,N=14;glow(b[0],b[1],b[2]*e.cs[0][1]*2.4,e.cs[0][0],.5*k);
   for(const[c,w]of e.cs){const up=[],dn=[];for(let i=0;i<=N;i++){const t=i/N,W1=w*.5*lerp(a[2],b[2],t)*Math.pow(t,.6)*k,j=()=>1+(r()-.5)*.55;up.push([a[0]+dx*t+nx*W1*j(),a[1]+dy*t+ny*W1*j()]);dn.unshift([a[0]+dx*t-nx*W1*j(),a[1]+dy*t-ny*W1*j()])}g.fillStyle=rgb(c,.93);g.beginPath();[...up,...dn].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();g.beginPath();g.arc(b[0],b[1],w*.5*b[2]*k,0,7);g.fill()}
   for(let i=0;i<12;i++){const t=r(),o=(r()-.5)*e.cs[0][1]*2*b[2],L1=(.05+r()*.18)*l,x=a[0]+dx*t+nx*o*t,y=a[1]+dy*t+ny*o*t;g.strokeStyle=rgb(e.cs[1][0],.8*k);g.lineWidth=.02*b[2]*(.4+r());g.beginPath();g.moveTo(x,y);g.lineTo(x-dx/l*L1,y-dy/l*L1);g.stroke()}},
};
function rock(p,z,rot,seed,col,al=1){const q=pr(p);if(!q||p[1]<-.2)return;const r=rng(seed),s=Math.min(z*q[2],900),n=7,ps=[];for(let i=0;i<n;i++){const a=i/n*6.283+rot,R=s*(.65+r()*.55);ps.push([q[0]+Math.cos(a)*R,q[1]+Math.sin(a)*R*.85])}const c=col||[150,144,134];g.globalAlpha=al;g.fillStyle=rgb(c);g.beginPath();ps.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();g.strokeStyle=rgb(mix(c,[40,34,28],.45),.8);g.lineWidth=Math.max(1,s*.04);g.stroke();g.fillStyle=rgb(mix(c,[255,250,240],.3));g.beginPath();g.moveTo(...ps[0]);g.lineTo(...ps[1]);g.lineTo(...ps[2]);g.lineTo(q[0],q[1]);g.fill();g.globalAlpha=1}
function circ3(p,n,R,c,gc,k,w,seed){const l=Math.hypot(...n);n=n.map(v=>v/l);let a=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];const u=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],ul=Math.hypot(...u),U=u.map(v=>v/ul),V=[n[1]*U[2]-n[2]*U[1],n[2]*U[0]-n[0]*U[2],n[0]*U[1]-n[1]*U[0]],r=rng(seed),ps=[];
  for(let i=0;i<=56;i++){const t=i/56*6.283,q=R*(1+(i%56?(r()-.5)*.022:0));ps.push([0,1,2].map(j=>p[j]+(U[j]*Math.cos(t)+V[j]*Math.sin(t))*q))}
  line3(ps,gc,w*6,.13*k);line3(ps,gc,w*3.2,.22*k);line3(ps,c,w*(.5+k*.7),k)}
function boltPts(a,b,seed,amp){let ps=[a,b];const r=rng(seed);for(let d=0;d<5;d++){const o=[ps[0]];for(let i=1;i<ps.length;i++){const p=ps[i-1],q=ps[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);const nx=-(q[1]-p[1])/(l||1),ny=(q[0]-p[0])/(l||1),k=(r()-.5)*l*amp;o.push([(p[0]+q[0])/2+nx*k,(p[1]+q[1])/2+ny*k],q)}ps=o}return ps}
function bolt2(a,b,seed,w,al=1,br=2,c=[60,225,255]){const ps=boltPts(a,b,seed,.62),st=(p,w,c,al)=>{g.strokeStyle=rgb(c,al);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
  st(ps,w*5,c,.16*al);st(ps,w*2.4,c,.4*al);st(ps,w,[225,255,255],al);const r=rng(seed+5);for(let i=0;i<br;i++){const p=ps[4+Math.floor(r()*(ps.length-8))],l=Math.hypot(b[0]-a[0],b[1]-a[1])*(.12+r()*.22),an=Math.atan2(b[1]-a[1],b[0]-a[0])+(r()-.5)*2.4;const q=boltPts(p,[p[0]+Math.cos(an)*l,p[1]+Math.sin(an)*l],seed+i*9,.7);st(q,w*1.6,c,.35*al);st(q,w*.5,[210,255,255],al)}}
function bolt3(a,b,seed,s,al,br){const p=pr(a),q=pr(b);if(p&&q)bolt2(p,q,seed,Math.max(2,s*(p[2]+q[2])/2),al,br)}
function aura(F,f,k){if(k<=0)return;const J=F.joints(f),r=rng(Math.floor(f)*17+3),B=[['hip','neck'],['shA','elA'],['elA','handA'],['shB','elB'],['elB','handB'],['hpA','knA'],['knA','footA'],['hpB','knB'],['knB','footB'],['neck','head']];
  const h=pr(J.mid);if(!h)return;if(k>.5)glow(h[0],h[1],h[2]*1.3,F.acc,.3*(k-.4));const n=Math.round(k*7);
  for(let i=0;i<n;i++){const[a,b]=B[Math.floor(r()*B.length)],p=pr(J[a]),q=pr(J[b]);if(!p||!q)continue;const j=.13*p[2];bolt2([p[0]+(r()-.5)*j,p[1]+(r()-.5)*j],[q[0]+(r()-.5)*j,q[1]+(r()-.5)*j],Math.floor(r()*1e6),.012*p[2],.9,0)}
  if(k>.8)for(let i=0;i<4;i++){const p=pr(J[B[Math.floor(r()*10)][1]]);if(!p)continue;const a=r()*6.28,l=(.3+r()*.7)*p[2];bolt2(p,[p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l],Math.floor(r()*1e6),.014*p[2],.9,1)}}
function flames(F,f,k){if(k<=.02)return;const J=F.joints(f),J2=F.joints(f-1.5),ft=pr(J.footA),kn=pr(J.knA);if(!ft||!kn)return;glow(ft[0],ft[1],ft[2]*.95*k,[255,130,20],.5*k);const v=[J2.footA[0]-J.footA[0],J2.footA[1]-J.footA[1]],sp=Math.hypot(...v);
  for(const[c,m]of[[[236,88,18],1],[[255,152,28],.7],[[255,226,90],.4]]){const r=rng(Math.floor(f)*5+1);for(let i=0;i<15;i++){const t=r()*r(),x=lerp(ft[0],kn[0],t*k),y=lerp(ft[1],kn[1],t*k),s=ft[2],l=(.12+r()*.34)*s*k*m*(1+clamp(sp)),w=.075*s*(1-t*.5)*m*k;let dx=v[0]*1.4+(r()-.5)*.5,dy=-v[1]*1.4-.55;const q=Math.hypot(dx,dy);dx/=q;dy/=q;const ox=(r()-.5)*.1*s,oy=(r()-.5)*.08*s;g.fillStyle=rgb(c,.85);g.beginPath();g.moveTo(x+ox-dy*w,y+oy+dx*w);g.quadraticCurveTo(x+ox+dx*l*.4-dy*w,y+oy+dy*l*.4+dx*w,x+ox+dx*l,y+oy+dy*l);g.quadraticCurveTo(x+ox+dx*l*.4+dy*w,y+oy+dy*l*.4-dx*w,x+ox+dy*w,y+oy-dx*w);g.arc(x+ox,y+oy,w,0,7);g.fill()}}}

/* ---------- ESCENARIOS ---------- */
function voidBG(E){const sky=hex('#ebe4dd'),gd=hex('#aca69b'),dk=hex('#88837a');g.fillStyle=rgb(sky);g.fillRect(-2400,-3000,4800,6000);
  const pit=Math.asin(clamp(-cam.F[1],-1,1)),hy=pit>1.45?-1e5:-cam.fl*Math.tan(pit)+Math.max(0,cam.pos[1]-2.2)*95*(1-ss(.35,.9,pit));const q=g.createLinearGradient(0,hy-30,0,hy+1500);q.addColorStop(0,rgb(sky,0));q.addColorStop(.035,rgb(mix(sky,gd,.6)));q.addColorStop(.1,rgb(gd));q.addColorStop(1,rgb(dk));g.fillStyle=q;g.fillRect(-2400,Math.max(hy-30,-3000),4800,6000)}
const BLD=(()=>{const r=rng(77),o=[];for(const s of[-1,1])for(let x=-95;x<120;){const w=7+r()*5,h=9+r()*13;o.push({x,w:w-.15,h,s,c:r(),sd:Math.floor(r()*1e5),sh:r()<.6});x+=w+(r()<.15?2.5:0)}return o})();
const SW=12;
function city(E,f){const {sky,sky2,wall,gd}=E;const q=g.createLinearGradient(0,-1500,0,300);q.addColorStop(0,rgb(sky2));q.addColorStop(1,rgb(sky));g.fillStyle=q;g.fillRect(-2600,-3200,5200,6400);
  if(E.storm){const r=rng(9);const hy0=-cam.fl*Math.tan(Math.asin(-cam.F[1]));for(let i=0;i<34;i++){const y=hy0-150-r()*1500,x=(r()*2-1)*1500+Math.sin(f*.01+i)*40-cam.R[2]*600,R=120+r()*300;g.save();g.translate(x,y);g.scale(1.9,.6);glow(0,0,R*1.2,mix(sky2,[50,44,46],r()*.7),.4);g.restore()}}
  const hy=clamp(-cam.fl*Math.tan(Math.asin(clamp(-cam.F[1],-.99,.99))),-9000,9000);
  // silueta lejana
  const rs=rng(4);for(let i=0;i<40;i++){const side=i%2?1:-1,z=-34+i*1.8,x=side*(150+rs()*20),h=14+rs()*34;if(poly([[x,0,z],[x,h,z],[x,h,z+4.4],[x,0,z+4.4]])){g.fillStyle=rgb(mix(sky,wall,.22));g.fill()}}
  const gg=g.createLinearGradient(0,hy,0,hy+900);gg.addColorStop(0,rgb(mix(sky,gd,.35)));gg.addColorStop(.12,rgb(mix(sky,gd,.8)));gg.addColorStop(1,rgb(gd));g.fillStyle=gg;g.fillRect(-2600,hy,5200,7000);
  for(const s of[-1,1]){if(poly([[-95,.0,s*(SW-2.6)],[120,0,s*(SW-2.6)],[120,0,s*SW],[-95,0,s*SW]])){g.fillStyle=rgb(mix(gd,sky,.3),.8);g.fill()}for(let x=-90;x<110;x+=12)line3([[x,.02,s*(SW-2.6)],[x+12,.02,s*(SW-2.6)]],mix(gd,[60,50,40],.35),.05,.5)}
  for(const z of[-5.5,5.5])for(let x=-60;x<80;x+=5)if(poly([[x,.01,z-.07],[x+2.4,.01,z-.07],[x+2.4,.01,z+.07],[x,.01,z+.07]])){g.fillStyle=rgb(mix(gd,[255,250,235],.45),.7);g.fill()}
  const L0=BLD.map(b=>{const cx=b.x+b.w/2,z=b.s*SW;return[Math.hypot(clamp(cam.pos[0],b.x,b.x+b.w)-cam.pos[0],z-cam.pos[2]),b]}).sort((a,b)=>b[0]-a[0]);
  for(const[d,b]of L0){if(b.s*cam.pos[2]>SW-.3)continue;const fg=clamp(d/85),z=b.s*SW,z2=b.s*(SW+9),base=mix(mix(wall,[255,246,225],b.c*.18),sky,fg*.85),dark=mix(base,[70,54,36],.2*(1-fg)),ln=mix(base,[60,46,30],.38*(1-fg));
    const xs=cam.pos[0]<b.x?b.x:cam.pos[0]>b.x+b.w?b.x+b.w:null;if(xs!=null&&poly([[xs,0,z],[xs,b.h,z],[xs,b.h,z2],[xs,0,z2]])){g.fillStyle=rgb(mix(base,sky,.25));g.fill()}
    if(!poly([[b.x,0,z],[b.x,b.h,z],[b.x+b.w,b.h,z],[b.x+b.w,0,z]]))continue;g.fillStyle=rgb(base);g.fill();g.strokeStyle=rgb(ln,.6);g.lineWidth=2;g.stroke();if(d>70)continue;
    const r=rng(b.sd),n=Math.floor(b.w/2.1),fl=Math.floor((b.h-4)/2.7),m=(b.w-n*2)/2;
    g.beginPath();const Q=(x0,y0,x1,y1,c,al)=>{if(poly([[x0,y0,z],[x0,y1,z],[x1,y1,z],[x1,y0,z]])){g.fillStyle=rgb(c,al);g.fill()}};
    line3([[b.x,3.4,z],[b.x+b.w,3.4,z]],ln,.09,.7);line3([[b.x,b.h-.5,z],[b.x+b.w,b.h-.5,z]],ln,.07,.6);
    if(b.sh){Q(b.x+.5,.6,b.x+b.w*.6,2.7,dark,.85);Q(b.x+b.w*.68,0,b.x+b.w*.68+1.3,2.6,mix(dark,[50,36,22],.15),.9);Q(b.x+.3,2.7,b.x+b.w*.64,3.15,mix(base,[255,250,235],.3),.8)}else for(let i=0;i<n;i++)Q(b.x+m+i*2+.45,.9,b.x+m+i*2+1.55,2.7,dark,.8);
    for(let j=0;j<fl;j++)for(let i=0;i<n;i++){const X=b.x+m+i*2+.45,Y=4.1+j*2.7,lit=E.lit&&r()<.2;Q(X,Y,X+1.1,Y+1.6,lit?[255,206,110]:dark,lit?.75*(1-fg):.9);if(d<34){Q(X,Y+.85,X+1.1,Y+.9,ln,.6);Q(X-.12,Y-.16,X+1.22,Y-.03,mix(base,[255,250,235],.35),.8)}}}
  // farolas
  for(let x=-40;x<70;x+=13){const s=(Math.round(x/13)&1)?1:-1,z=s*(SW-2.2);line3([[x,0,z],[x,4.6,z],[x+.2,5,z-s*.4],[x+.3,5,z-s*1.3]],mix(wall,[60,48,34],.5),.08,.75);if(E.lit){const q=pr([x+.3,4.9,z-s*1.3]);if(q)glow(q[0],q[1],q[2]*2.2,[255,215,130],.4)}}
  g.fillStyle=g.createLinearGradient(0,hy-260,0,hy+200);const z=g.createLinearGradient(0,hy-420,0,hy+260);z.addColorStop(0,rgb(sky,0));z.addColorStop(.6,rgb(sky,.3));z.addColorStop(1,rgb(sky,0));g.fillStyle=z;g.fillRect(-2600,hy-420,5200,680)}

/* ---------- COMPOSICION ---------- */
const paper=(()=>{const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d'),d=x.createImageData(540,960),r=rng(5);for(let i=0;i<d.data.length;i+=4){const v=118+r()*20;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c})();
function world(S,f){camAt(S,f);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);setT(g);const E=S.env(f);E.kind=='void'?voidBG(E):city(E,f);
  if(E.dark){g.fillStyle=rgb([14,10,16],E.dark);g.fillRect(-2600,-3200,5200,6400)}
  const live=S.fx.filter(e=>f>=e.f);for(const e of live)if(e.t=='crack'||e.t=='hole')FX[e.t](e,f-e.f,f);
  for(const F of S.ch)if(!F.hide||!F.hide(f)){const h=F.joints(f).hip,ps=[],k=clamp(1-h[1]/5);for(let i=0;i<20;i++){const a=i/20*6.283;ps.push([h[0]+Math.cos(a)*.5*(1.4-k*.4),.005,h[2]+Math.sin(a)*.2])}if(poly(ps)){g.fillStyle=rgb([50,42,34],.2*k);g.fill()}}
  for(const e of live)if(e.back)FX[e.t](e,f-e.f,f);
  figs(S,f,{});for(const e of live)if(!e.back&&e.t!='crack'&&e.t!='hole')FX[e.t](e,f-e.f,f);if(S.over)S.over(f)}
function figs(S,f,o){const A=[...S.ch].filter(F=>!F.hide||!F.hide(f)).sort((a,b)=>toC(b.joints(f).hip)[2]-toC(a.joints(f).hip)[2]);
  for(const F of A){const fi=F.fire?F.fire(f):0;if(!o.flat)ghosts(F,f);
    if(!o.noTrail){for(const j of['handA','handB','footB'])if(!(F.sword&&j=='handA'))trail(F,j,f,{seed:j.charCodeAt(4)||3});trail(F,'footA',f,fi>.4?{kind:'fire',dur:7,w:.13,min:.8}:{w:.1});if(F.sword&&F.sl.some(x=>f>x-3.5&&f<x+3.5))trail(F,'tip',f,{kind:'blade',dur:4,w:.1,min:1.1})}
    drawFig(F,f,o);if(!o.flat){if(fi)flames(F,f,fi);if(F.el)aura(F,f,F.el(f))}}}
// fotograma de impacto: silueta deshilachada radialmente, blanco/negro
function impact(S,f,e){camAt(S,f);const sv=g;g=maskc;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);setT(g);const cols=S.ch.map(F=>[F.col,F.acc]);S.ch.forEach(F=>{F.col=F.acc=[0,0,0]});figs(S,f,{flat:1,noTrail:1,fat:1.05});const q=pr(e.p)||[0,0,300],r=rng(e.seed+f);needles(q[0],q[1],q[2]*e.s,34,.45,2,.022,[[0,0,0]],r,1);
  if(e.gd)needles(q[0],q[1],q[2]*e.s,40,.6,1.8,.05,[[0,0,0]],r,1,-Math.PI/2,1.5);S.ch.forEach((F,i)=>{[F.col,F.acc]=cols[i]});
  const c=Math.cos(cam.roll*D2R),s=Math.sin(cam.roll*D2R),cx=W/2+cam.sx+q[0]*c-q[1]*s,cy=H*.53+cam.sy+q[0]*s+q[1]*c;
  const src=maskc.getImageData(0,0,W,H).data,out=outc.createImageData(W,H),d=out.data,N=1500,ns=new Float32Array(N+1),n2=new Float32Array(N+1);const r3=rng(e.seed*3+f);for(let i=0;i<N;i++){ns[i]=Math.pow(r3(),5);n2[i]=r3()}ns[N]=ns[0];n2[N]=n2[0];
  const bg=e.inv?0:255,fg=255-bg;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=x-cx,dy=y-cy,R=Math.hypot(dx,dy),a=(Math.atan2(dy,dx)/6.28319+.5)*N,i=a|0,k=ns[i],st=k*(.12+.3*Math.min(1,R/500));const m=1-st;let sx=(cx+dx*m)|0,sy=(cy+dy*m)|0;let on=sx>=0&&sx<W&&sy>=0&&sy<H&&src[(sy*W+sx)*4+3]>120;
    if(on&&n2[i]>.86&&((R*.02+n2[i]*50)%3)<1.1)on=false;const o=(y*W+x)*4,v=on?fg:bg;d[o]=d[o+1]=d[o+2]=v;d[o+3]=255}
  outc.putImageData(out,0,0);g=sv;g.setTransform(1,0,0,1,0,0);g.drawImage(outc.canvas,0,0);setT(g);
  if(e.c=='fi'){for(const F of S.ch)if(F.fire&&F.fire(f)>.4)trail(F,'footA',f,{kind:'fire',dur:9,w:.2,min:.3});needles(q[0],q[1],q[2]*e.s*.7,22,.3,1.2,.05,PAL.fi,r)}
  if(e.c=='cy'){for(let i=0;i<5;i++){const a=r()*6.28,l=q[2]*e.s*(1+r()*1.4);bolt2(q,[q[0]+Math.cos(a)*l,q[1]+Math.sin(a)*l],e.seed+i*77+f,.03*q[2],1,2)}if(e.v)bolt2([q[0],q[1]-1900],[q[0],q[1]+q[2]],e.seed+f,.07*q[2],1,5)}
  if(e.c=='pu')for(let i=0;i<3;i++){g.strokeStyle=rgb([150,80,230],.8);g.lineWidth=6;g.beginPath();g.ellipse(q[0],q[1],q[2]*(.4+i*.3),q[2]*(.7+i*.5),.3,0,7);g.stroke()}}
function camSpeed(S,f){const o=(q)=>{camAt(S,q,false);return{T:cam.T,F:cam.F,d:cam.d}};const a=o(f),b=o(f+.5);for(const k of S.cam)if(k.cut&&k.f>f&&k.f<=f+.5)return 0;return Math.hypot(a.F[0]-b.F[0],a.F[1]-b.F[1],a.F[2]-b.F[2])*1450+Math.hypot(...a.T.map((v,i)=>v-b.T[i]))*1450/a.d}
function render(S,f){const im=S.imp.find(e=>f>=e.f&&f<e.f+e.n);
  if(im){g=main;impact(S,f,{...im,inv:(Math.floor((f-im.f)/(im.each||1))+(im.inv?1:0))%2})}
  else{const v=camSpeed(S,f),n=v<5?1:clamp(Math.ceil(v/5),2,12);main.setTransform(1,0,0,1,0,0);
    for(let i=0;i<n;i++){g=layer;world(S,f+(n>1?i/n*.38:0));main.globalAlpha=1/(i+1);main.drawImage(layer.canvas,0,0)}main.globalAlpha=1}
  g=main;g.setTransform(1,0,0,1,0,0);
  for(const e of S.fla){const u=f-e.f;if(u>=0&&u<e.d){g.fillStyle=rgb(e.c||[255,255,255],(e.a||.8)*Math.pow(1-u/e.d,1.6));g.fillRect(0,0,W,H)}}
  if(!im){const q=g.createRadialGradient(W/2,H*.5,500,W/2,H*.5,1250);q.addColorStop(0,'rgba(60,40,24,0)');q.addColorStop(1,'rgba(60,40,24,.2)');g.fillStyle=q;g.fillRect(0,0,W,H);g.globalCompositeOperation='overlay';g.globalAlpha=.55;const j=Math.floor(f/2)%4;g.drawImage(paper,-j*13,-j*17,W+80,H+80);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  const b=S.fade?S.fade(f):0;if(b>0){g.fillStyle=`rgba(0,0,0,${b})`;g.fillRect(0,0,W,H)}}
