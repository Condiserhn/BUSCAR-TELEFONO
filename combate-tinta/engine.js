// Motor: esqueletos 3D + camara 3D + FX de tinta. Todo es funcion pura del fotograma.
'use strict';
const W=1080,H=1920,FPS=24,D2R=Math.PI/180;
const cv=document.getElementById('c'),main=cv.getContext('2d');
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:true})};
const layer=mk(),maskc=mk(),outc=mk();
let g=main,OUTF=0;const bf=()=>Math.floor(OUTF); // reloj de salida: el fuego y los rayos siguen vivos en camara lenta
const lerp=(a,b,p)=>a+(b-a)*p,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rng=s=>{s=(s*2654435761)>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const h1=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const noise=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(h1(i),h1(i+1),u)*2-1};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix=(a,b,p)=>[0,1,2].map(i=>lerp(a[i],b[i],p));
const EASE={lin:p=>p,in:p=>p*p*p,out:p=>1-Math.pow(1-p,3),xo:p=>p>=1?1:1-Math.pow(2,-9*p),io:p=>p*p*(3-2*p),in2:p=>p*p,step:p=>p>=1?1:0,out2:p=>1-(1-p)*(1-p)};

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
pblock:[-14,6, -28,28,  -34,22,   96,30,    -6,-12,  40],   // para con la pierna, manos en bolsillos
pkick:  [-34,16,-28,28,  -34,22,   118,112,  -8,-14,  40],
pback:  [22,-6, -28,28,  -34,22,   10,2,     -92,-96, 40],   // para hacia atras sin mirar
pduck:  [40,-20,-28,28,  -34,22,   82,-34,   20,-76,  40],
plean:  [-34,20,-28,28,  -34,22,   26,2,     -4,-22,  40],
phop:   [6,2,   -28,28,  -34,22,   70,-30,   46,-50,  40],
pstomp: [2,-8,  -28,28,  -34,22,   42,6,     -8,-10,  40],
smoke:  [-2,2,  46,152,  -34,22,   9,2,      -9,-10,  40],
exhale: [-10,-24,30,70,  -34,22,   9,2,      -9,-10,  40],
angry:  [16,-26,30,62,   -44,-8,   34,4,     -34,-48, 60],
roarp:  [-18,-26,64,40,  -86,-60,  36,10,    -34,-44, 60],
throwc: [36,-4, 95,92,   -80,-50,  58,6,     -46,-54, 92],
pullc:  [-24,14,-34,66,  10,96,    40,8,     -36,-40, 60],
swing:  [-16,-10,150,166,120,150,  34,10,    -34,-44, 170],
grabbed:[-20,24,70,40,   -70,-40,  -20,-50,  10,-40,  60],
slashb: [30,-4, 40,24,   46,30,    56,2,     -48,-54, 20],
iai:    [48,-14,-34,40,  60,20,    72,-6,    -40,-72, -70],
passp:  [52,-20,70,84,   -70,-90,  70,-10,   -56,-70, 96],
chamber:[-30,10,60,30,   -90,-70,  150,60,  -10,-70, 120],
};
const L={torso:.54,head:.2,ua:.3,fa:.3,th:.43,sh:.43,foot:.1,w:.142,sword:1.05};
class Fighter{
  constructor(o){Object.assign(this,{col:[0,0,0],acc:[80,230,255],keys:[]},o)}
  k(f,x,pose,o={}){const p=this.keys[this.keys.length-1]||{h:0,z:0};
    this.keys.push({f,x,pose:P[pose]||(Array.isArray(pose)?pose:(()=>{throw Error('pose '+pose)})()),y:o.y||0,z:o.z??p.z,h:o.h??p.h,rot:o.rot||0,e:EASE[o.e||'xo']});
    if(this.keys.length>1&&f<=p.f)throw Error(this.name+' key order '+f);return this}
  // golpe: armar -> impactar -> seguir
  s(f,x,w,p,o={}){const n=o.n||3,l=this.keys[this.keys.length-1];this.k(Math.max(f-n,l.f+.5),x-(o.dx??.25)*(Math.cos((o.h??l.h)*D2R)),w,{...o,rot:o.rot0??o.rot,y:o.y0??o.y,e:'out'});this.k(f,x,p,{...o,e:'in2'});return this}
  state(f){const K=this.keys;let i=0;while(i<K.length-1&&K[i+1].f<=f)i++;const a=K[i],b=K[i+1]||a;
    const p=b===a?1:b.e(clamp((f-a.f)/(b.f-a.f)));const br=this.frz&&this.frz.some(([a,b])=>f>=a&&f<b)?0:Math.sin(f*.13+(this.seed||0))*1.2;
    return{x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p),z:lerp(a.z,b.z,p),h:lerp(a.h,b.h,p),rot:lerp(a.rot,b.rot,p),pose:a.pose.map((v,j)=>lerp(v,b.pose[j],p)+(j<6?br*(j?1:.6):0))}}
  // instante pasado para estelas, sin cruzar teletransportes
  past(f,d){let t=f-d;if(this.cuts)for(const c of this.cuts)if(c<=f&&t<c)t=c;return t}
  armed(f){return !!this.sword&&(!this.swOn||this.swOn(f))}
  hidden(f){return !!(this.hide&&this.hide(f))||!!(this.hid&&this.hid.some(([a,b])=>f>=a&&f<b))}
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
  const side=ff=>{if(S.jumps)for(const J of S.jumps)if((f>=J)!==(ff>=J))return f>=J?J:J-.02;return ff};
  const tg=k=>{const w=k.sm??S.sm??3,o=[0,0,0],M=S.sm?Math.max(2,Math.round(w/2)):2;let n=0;for(let j=-M;j<=M;j++){let p;const ff=side(S.sm?f+j:f+j*w/2),wt=S.sm?1+Math.cos(j/(M+1)*Math.PI):1;
    if(Array.isArray(k.on))p=k.on;else if(k.on=='mid'){const a=S.ch[0].joints(ff).mid,b=S.ch[1].joints(ff).mid;p=a.map((v,q)=>(v+b[q])/2)}else p=S.ch[k.on].joints(ff).mid;
    p.forEach((v,q)=>o[q]+=v*wt);n+=wt}return[o[0]/n+(k.dx||0),o[1]/n+(k.dy||0),o[2]/n]};
  const a=K[i],b=K[i+1],G=n=>pchip(K,i,k=>k[n]||0,f);let T=tg(a);
  if(b&&!b.cut){const p=ss(a.f,b.f,f),U=tg(b);T=T.map((v,q)=>lerp(v,U[q],p))}
  let d=Math.exp(pchip(K,i,k=>Math.log(k.d),f)),yaw=G('yaw')+noise(f*.03)*1.1,pi=G('p')+noise(f*.027+50)*.6,roll=G('roll')+noise(f*.021+90)*.5,lens=pchip(K,i,k=>k.lens||1,f);
  yaw+=S.bump||0;let sx=0,sy=0;if(shake)for(const e of S.shk){const u=f-e.f;if(u>=0&&u<20){const A=e.a*Math.exp(-u*.24);sx+=A*(h1(Math.floor(f)*3.1+e.f)*2-1);sy+=A*(h1(Math.floor(f)*7.7+e.f)*2-1);roll+=A*.035*(h1(Math.floor(f)*1.7)*2-1);d*=1-.0011*A*Math.exp(-u*.35)}}
  // encuadre automatico: ambos luchadores siempre dentro
  const fw=k=>k.on=='mid'?(k.fit??1):0,w=b&&!b.cut?lerp(fw(a),fw(b),ss(a.f,b.f,f)):fw(a);
  if(w>0){let sep=0,dz=0,vy=0;const M=S.sm?9:2,st=S.sm?1:1.5,sw=S.sm?2*(M+1):5;for(let j=-M;j<=M;j++){const wt=(S.sm?1+Math.cos(j/(M+1)*Math.PI):1)/sw,A=S.ch[0].joints(side(f+j*st)).mid,B=S.ch[1].joints(side(f+j*st)).mid,c=Math.cos(yaw*D2R),q=Math.sin(yaw*D2R);sep+=Math.abs((A[0]-B[0])*c-(A[2]-B[2])*q)*wt;dz+=Math.abs((A[0]-B[0])*q+(A[2]-B[2])*c)*wt;vy+=Math.abs(A[1]-B[1])*wt}
    const need=Math.max((sep+(S.sm?2.3:2.4))*1450*lens/W+dz*.5,(vy+2.6)*1450*lens/H*1.25+dz*.3);if(need>d)d=lerp(d,need,w);if(S.sm)d=Math.min(d,9.8)}if(S.hp>0)d*=1-.34*ss(0,.2,S.hp)*(1-ss(.86,1,S.hp));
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
  g.save();g.globalAlpha=al;g.lineCap=g.lineJoin='round';const W0=L.w*(o.fat||1)+2*(o.pad||0);
  const limb=(ns,w,st)=>{const s=ns.reduce((a,n)=>a+pts[n][2],0)/ns.length;g.strokeStyle=st||rgb(col);g.lineWidth=w*s;g.beginPath();ns.forEach((n,i)=>i?g.lineTo(pts[n][0],pts[n][1]):g.moveTo(pts[n][0],pts[n][1]));g.stroke()};
  const fire=o.flat?0:(F.fire?F.fire(f):0);
  const leg=(n)=>{if(n=='A'&&fire>.01){const a=pts.hpA,b=pts.footA,gr=g.createLinearGradient(a[0],a[1],b[0]+.01,b[1]);const k=1-fire*.85;gr.addColorStop(0,rgb(col));gr.addColorStop(clamp(k*.55),rgb(col));gr.addColorStop(clamp(k*.55+.2),'#f0561c');gr.addColorStop(clamp(k*.55+.36),'#ff8a1e');gr.addColorStop(1,'#ffe75a');limb(['hpA','knA','anA','footA'],W0,gr)}
    else limb(['hp'+n,'kn'+n,'an'+n,'foot'+n],W0)};
  const near=toC([J.hip[0],J.hip[1],J.hip[2]]);const aF=toC(J.knA)[2]<toC(J.knB)[2],ns=aF?['B','A']:['A','B'];
  const sword=()=>{if(!F.armed(f))return;const a=pts.handA,b=pts.tip,c=pts.butt,s=a[2];if(o.flat){g.strokeStyle=rgb(col);g.lineWidth=.045*s;g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(b[0],b[1]);g.stroke();return}
    const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,bw=.034*s,cv=.05*s;g.fillStyle='#fdfcf8';g.strokeStyle='#6d7276';g.lineWidth=.012*s;g.beginPath();g.moveTo(a[0]+nx*bw,a[1]+ny*bw);g.quadraticCurveTo((a[0]+b[0])/2+nx*(bw+cv),(a[1]+b[1])/2+ny*(bw+cv),b[0],b[1]);g.quadraticCurveTo((a[0]+b[0])/2+nx*(cv-bw),(a[1]+b[1])/2+ny*(cv-bw),a[0]-nx*bw,a[1]-ny*bw);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#3c4247';g.lineWidth=.06*s;g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(a[0],a[1]);g.stroke();g.lineWidth=.035*s;g.beginPath();g.moveTo(a[0]+nx*.09*s,a[1]+ny*.09*s);g.lineTo(a[0]-nx*.09*s,a[1]-ny*.09*s);g.stroke()};
  limb(['sh'+ns[0],'el'+ns[0],'hand'+ns[0]],W0*.92);leg(ns[0]);if(ns[0]=='A')sword();
  g.strokeStyle=rgb(col);g.lineWidth=W0*1.12*pts.mid[2];g.beginPath();g.moveTo(pts.hip[0],pts.hip[1]);g.quadraticCurveTo(pts.mid[0]*2-(pts.hip[0]+pts.neck[0])/2,pts.mid[1]*2-(pts.hip[1]+pts.neck[1])/2,pts.neck[0],pts.neck[1]);g.lineTo(pts.head[0],pts.head[1]);g.stroke();
  limb(['shA','shB'],W0);
  if(F.scarf)scarf(F,f,o.flat?col:F.scarf,pts);
  g.fillStyle=rgb(col);g.beginPath();g.arc(pts.head[0],pts.head[1],(L.head+(o.pad||0))*pts.head[2],0,7);g.fill();if(F.mouths&&!o.flat&&!o.gh&&!o.col)mouth(F,f,J,pts);
  if(F.cig&&F.cig(f)&&!o.flat&&!o.gh)cigar(F,f,J,pts);
  leg(ns[1]);limb(['sh'+ns[1],'el'+ns[1],'hand'+ns[1]],W0*.92);if(ns[1]=='A')sword();
  if(F.wounds&&!o.flat&&!o.gh&&!o.col)wounds(F,f,pts);
  g.restore()}
function scarf(F,f,col){const N=9,ps=[];for(let i=0;i<N;i++){const J=F.joints(F.past(f,i*.75)),q=J.neck,b=F.state(f).h*D2R;ps.push([q[0]-Math.cos(b)*i*.05,q[1]-i*i*.0035+Math.sin(f*.45-i*.8)*.012*i+.02,q[2]-Math.sin(b)*i*.05+.02*i])}
  const s=pr(ps[0]);if(!s)return;g.fillStyle=rgb(col);const up=[],dn=[];for(let i=0;i<N;i++){const q=pr(ps[i]);if(!q)return;const p=pr(ps[Math.max(0,i-1)]),n=pr(ps[Math.min(N-1,i+1)]);if(!p||!n)return;let dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy)||1;const w=(.052+.004*i)*q[2];up.push([q[0]-dy/l*w,q[1]+dx/l*w]);dn.unshift([q[0]+dy/l*w,q[1]-dx/l*w])}
  g.beginPath();[...up,...dn].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();const J=F.joints(f),n=pr(J.neck);g.beginPath();g.ellipse(n[0],n[1],.135*n[2],.075*n[2],0,0,7);g.fill()}
// heridas que se quedan: corte oscuro + hilo de sangre que baja
// boca animada: se apoya en la esfera de la cabeza y gira con ella (un poco hacia camara, truco de animacion)
function mouth(F,f,J,pts){const s=F.state(f),h=s.h*D2R,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];const up=nrm(sub(J.head,J.neck)),c=nrm(sub(cam.pos,J.head));let fw=[Math.cos(h),0,Math.sin(h)];const inv=Math.cos(s.rot*D2R)<0?-1:1;fw=nrm(fw.map((v,i)=>v*inv-up[i]*dot(fw,up)*inv));const vis=dot(fw,c);if(vis<-.42)return;fw=nrm(fw.map((v,i)=>v*.7+c[i]*.5));const rt=[up[1]*fw[2]-up[2]*fw[1],up[2]*fw[0]-up[0]*fw[2],up[0]*fw[1]-up[1]*fw[0]],R=L.head,pt=(x,y)=>{const a=x*.62*1.3,b=-.34+y*.5*1.35,n=[0,1,2].map(i=>fw[i]*Math.cos(a)*Math.cos(b)+rt[i]*Math.sin(a)*Math.cos(b)+up[i]*Math.sin(b));return dot(n,c)>-.02?pr(J.head.map((v,i)=>v+n[i]*R)):null};
  let m={t:F.face?F.face(f):'calm',k:.5},best=-1;for(const e of F.mouths)if(f>=e.f&&f<e.f+e.d&&e.f>=best){best=e.f;const u=(f-e.f)/e.d;m={t:e.t,k:Math.min(1,u*6,(1-u)*3.2)}}
  const sc=pts.head[2],dk=rgb(mix(F.col,[0,0,0],.74)),P=(a)=>{const o=[];for(const[x,y]of a){const q=pt(x,y);if(!q)return null;o.push(q)}return o},path=(o,cl)=>{g.beginPath();o.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(cl)g.closePath()};g.save();g.lineCap=g.lineJoin='round';
  const curve=(w,fn,n=10)=>{const a=[];for(let i=0;i<=n;i++){const x=(i/n*2-1)*w;a.push([x,fn(i/n*2-1)])}return a},line=(a,w=.034)=>{const o=a.map(p=>pt(...p)).filter(Boolean);if(o.length<2)return;path(o);g.strokeStyle=dk;g.lineWidth=w*sc;g.stroke()};
  if(m.t=='calm')line(curve(.42,x=>-.02*x*x));else if(m.t=='smirk')line(curve(.5,x=>.13*x*x+.09*x),.036);else if(m.t=='frown')line(curve(.46,x=>-.17*x*x+.04),.038);
  else{const op=m.t=='shout'?.2+.62*m.k:m.t=='pain'?.2+.34*m.k:m.t=='pant'?.1+.2*(.5+.5*Math.sin(OUTF*.55)):.2,w=m.t=='pant'?.26:m.t=='shout'?.5:.52,wob=m.t=='pain'?.05:0,top=curve(w,x=>.1-.12*x*x+wob*Math.sin(x*7)),bot=curve(w,x=>.1-op*(1-x*x*.75)-.02+wob*Math.sin(x*6+1)).reverse(),o=[...top,...bot].map(p=>pt(...p)).filter(Boolean);if(o.length>5){path(o,1);const teeth=m.t=='grit'||m.t=='pain';g.fillStyle=teeth?'#fbfaf4':'#3a0b14';g.fill();g.save();g.clip();if(!teeth){const T=[...curve(w,x=>.12-.1*x*x),...curve(w,x=>.1-Math.min(.12,op*.3)-.1*x*x).reverse()].map(p=>pt(...p)).filter(Boolean);if(T.length>4){path(T,1);g.fillStyle='#fbfaf4';g.fill()}if(m.t=='shout'){const q=pt(0,.1-op*.95);if(q){g.fillStyle='#d6505f';g.beginPath();g.ellipse(q[0],q[1],.085*sc,.05*sc*(op+.4),0,0,7);g.fill()}}}else{g.strokeStyle='rgba(40,30,34,.75)';g.lineWidth=.011*sc;for(let i=-3;i<=3;i++){const a=pt(i*w/3.6,.2),b=pt(i*w/3.6,-.3);if(a&&b){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}const M=curve(w,x=>.1-op*.5-.1*x*x).map(p=>pt(...p)).filter(Boolean);if(M.length>2){path(M);g.stroke()}}g.restore();path(o,1);g.strokeStyle=dk;g.lineWidth=.022*sc;g.stroke()}}
  g.restore()}
// punios de hielo
function iceFist(F,f,k){const J=F.joints(f),r=rng(77);for(const n of['A','B']){const p=pr(J['hand'+n]),q=pr(J['el'+n]);if(!p||!q)continue;const s=p[2],an=Math.atan2(p[1]-q[1],p[0]-q[0]);glow(p[0],p[1],.42*s,[150,226,250],.5*k);for(let i=0;i<11;i++){const a=an+(r()-.5)*(i<5?1.5:5.2),l=(.12+r()*.2)*s*k*(i<5?1.25:.8),w=(.035+r()*.03)*s;const c=Math.cos(a),d=Math.sin(a);for(const[co,m]of[['rgba(120,196,232,.95)',1],['rgba(228,248,255,.95)',-1]]){g.fillStyle=co;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+c*l*.35-d*w*m,p[1]+d*l*.35+c*w*m);g.lineTo(p[0]+c*l,p[1]+d*l);g.fill()}}}}
function wounds(F,f,pts){const L1=F.wounds.filter(w=>w.f<=f).slice(-11),rd=F.col[0]>150;for(const w of L1){const a=pts[w.a],b=pts[w.b],s=a[2],x=lerp(a[0],b[0],w.t)+w.o*s,y=lerp(a[1],b[1],w.t),l=w.l*s,c=Math.cos(w.g)*l,d=Math.sin(w.g)*l,dr=Math.min(.26,(f-w.f)*.006)*s*w.k;g.lineCap='round';g.strokeStyle=rd?'#3d0009':'#5c000c';g.lineWidth=.026*s;g.beginPath();g.moveTo(x-c,y-d);g.lineTo(x+c,y+d);g.stroke();g.strokeStyle=rd?'#7c0615':'#b80d1c';g.lineWidth=.014*s;g.beginPath();g.moveTo(x-c*.8,y-d*.8);g.lineTo(x+c*.8,y+d*.8);g.moveTo(x,y);g.lineTo(x+.004*s,y+dr);g.moveTo(x+c*.5,y+d*.5);g.lineTo(x+c*.5,y+d*.5+dr*.6);g.stroke();g.beginPath();g.arc(x+.004*s,y+dr,.012*s,0,7);g.fillStyle=rd?'#7c0615':'#b80d1c';g.fill()}}
function cigTip(F,f){const J=F.joints(f),s=F.state(f),h=s.h*D2R,hd=J.head,nk=J.neck,up=[hd[0]-nk[0],hd[1]-nk[1],hd[2]-nk[2]].map(v=>v/(L.head+.055)),fw=[Math.cos(h),0,Math.sin(h)],m=[0,1,2].map(i=>hd[i]+fw[i]*L.head*.8-up[i]*L.head*.5);return[m,[0,1,2].map(i=>m[i]+fw[i]*.2-up[i]*.045)]}
function cigar(F,f,J,pts){const[m,t]=cigTip(F,f),a=pr(m),b=pr(t);if(!a||!b)return;const s=a[2],mx=lerp(b[0],a[0],.3),my=lerp(b[1],a[1],.3);g.strokeStyle='#3a2a22';g.lineCap='butt';g.lineWidth=.062*s;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle='#fdfaf0';g.lineWidth=.045*s;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle='#d99a4e';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(mx+(a[0]-mx)*.5,my+(a[1]-my)*.5);g.stroke();
  const br=.6+.4*Math.sin(f*.12);glow(b[0],b[1],.2*s,[255,120,30],.75*br+.2);g.fillStyle='#ff7a22';g.beginPath();g.arc(b[0],b[1],.03*s,0,7);g.fill();
  // hilo de humo: cada punto salio de la brasa hace i fotogramas
  const N=26,ps=[];for(let i=0;i<N;i++){const p=cigTip(F,F.past(f,i*1.3))[1],r=i*.036;const q=pr([p[0]+Math.sin(i*.42-f*.09)*.012*i*.45+i*.006,p[1]+r,p[2]]);if(!q)break;ps.push(q)}
  for(let k=1;k<ps.length;k++){const u=k/N;g.strokeStyle=rgb([236,232,226],.62*(1-u));g.lineCap='round';g.lineWidth=(.014+u*.075)*s;g.beginPath();g.moveTo(ps[k-1][0],ps[k-1][1]);g.lineTo(ps[k][0],ps[k][1]);g.stroke()}g.lineCap='round'}
function ghosts(F,f){const a=F.joints(f).hip,b=F.joints(F.past(f,1)).hip,v=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(v<.16)return;const k=clamp((v-.16)*2.2);const c=mix(F.col,F.acc,.45);for(let i=5;i>0;i--)drawFig(F,F.past(f,i*.28),{al:.17*k*(1-i/7)+.03,col:c,gh:1})}
// estela de pincel de una articulacion
function trail(F,jn,f,o){const N=16,dur=o.dur||4,ps=[];let len=0,last;for(let i=0;i<=N;i++){const w=F.joints(F.past(f,i/N*dur))[jn];if(last)len+=Math.hypot(w[0]-last[0],w[1]-last[1],w[2]-last[2]);last=w;const q=pr(w);if(!q)return;ps.push(q)}
  if(len<(o.min??.7))return;const k=clamp((len-(o.min??.7))*1.6),r=rng(bf()*31+jn.length*7+(o.seed||0));
  const band=(w,c,al,jag)=>{const u=[],d=[];for(let i=0;i<=N;i++){const q=ps[i],p=ps[Math.max(0,i-1)],n=ps[Math.min(N,i+1)];let dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy)||1;const t=i/N,ww=w*q[2]*Math.pow(1-t,.75)*(t<.12?.55+t*3.7:1);const a=ww*(1+(r()-.5)*jag),b=ww*(1+(r()-.5)*jag);u.push([q[0]-dy/l*a,q[1]+dx/l*a]);d.unshift([q[0]+dy/l*b,q[1]-dx/l*b])}g.fillStyle=rgb(c,al*k);g.beginPath();[...u,...d].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
  const bris=(n,sp,c,al,lw)=>{for(let b=0;b<n;b++){const off=(r()*2-1)*sp,s0=Math.floor(r()*5),e0=Math.min(N,s0+5+Math.floor(r()*9));g.strokeStyle=rgb(c,al*k*(.5+r()*.5));g.lineWidth=Math.max(1,lw*ps[0][2]*(.4+r()));g.lineCap='round';g.beginPath();for(let i=s0;i<=e0;i++){const q=ps[i],p=ps[Math.max(0,i-1)],nn=ps[Math.min(N,i+1)];const dx=nn[0]-p[0],dy=nn[1]-p[1],l=Math.hypot(dx,dy)||1;const X=q[0]-dy/l*off*q[2],Y=q[1]+dx/l*off*q[2];i==s0?g.moveTo(X,Y):g.lineTo(X,Y)}g.stroke()}};
  const w=o.w||.09;
  if(o.kind=='fire'){glow(ps[3][0],ps[3][1],ps[0][2]*1.1,[255,130,20],.3*k);band(w*2.2,[255,120,20],.22,.5);band(w*1.45,[238,92,18],.92,.75);band(w*1.12,[255,150,24],.95,.5);band(w*.7,[255,214,60],.95,.4);band(w*.3,[255,250,205],.9,.3);bris(9,w*2,[255,120,20],.8,.014)}
  else if(o.kind=='blade'){band(w*1.9,[90,225,255],.3,.6);band(w*1.2,[24,60,110],.85,.5);band(w,[255,255,255],.96,.25);bris(5,w*1.6,[30,34,42],.7,.01)}
  else{band(w*1.5,F.acc,.25,.6);band(w*1.05,F.col,.75,.6);bris(11,w*1.5,F.acc,.75,.012);bris(5,w*1.2,F.col,.8,.016)}}

/* ---------- FX ---------- */
function glow(x,y,r,c,a){if(a<=0||r<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgb(c,a));q.addColorStop(.35,rgb(c,a*.5));q.addColorStop(1,rgb(c,0));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
function needles(x,y,s,n,r0,r1,w,cs,r,al=1,dir,spread){for(let i=0;i<n;i++){const a=dir==null?(i+r()*.9)/n*6.283:dir+(r()+r()-1)*spread,l=lerp(r0,r1,Math.pow(r(),1.6))*s,b=r()*.18*l,ww=w*s*(.4+r());const c=Math.cos(a),q=Math.sin(a);g.fillStyle=rgb(cs[Math.floor(r()*cs.length)],al);g.beginPath();g.moveTo(x+c*b,y+q*b);const m=lerp(b,l,.35+.2*r());g.lineTo(x+c*m-q*ww,y+q*m+c*ww);g.lineTo(x+c*l,y+q*l);g.lineTo(x+c*m+q*ww,y+q*m-c*ww);g.fill()}}
const PAL={ice:[[180,232,250],[236,250,255],[120,205,240],[255,255,255]],cy:[[40,235,255],[130,250,255],[20,170,235],[240,255,255]],rd:[[214,26,44],[92,8,24],[255,110,96],[255,226,214]],fi:[[255,130,20],[255,190,40],[240,90,20],[255,240,140]],ink:[[168,18,38],[40,14,20],[232,60,62]],st:[[255,255,255],[60,66,76],[255,240,190]]};
const FX={
 burst(e,u,f){const D=e.dur||7;if(u>=D)return;const q=pr(e.p);if(!q)return;const s=q[2]*e.s,r=rng(e.seed+Math.floor(u)*13),k=1-u/D,c=PAL[e.c];glow(q[0],q[1],s*1.7,c[0],.5*k);const gr=.65+.5*EASE.out(clamp(u/3));
   needles(q[0],q[1],s*gr,26,.35,1.35,.045*k+.01,c,r,Math.min(1,k*1.8));if(u<3)needles(q[0],q[1],s*.6,14,.4,.9,.09,[c[1],c[c.length-1]],r,1);
   const r2=rng(e.seed);for(let i=0;i<16;i++){const a=r2()*6.28,v=(.5+r2()*1.6)*s,d=v*EASE.out(clamp((u+1)/D));const X=q[0]+Math.cos(a)*d,Y=q[1]+Math.sin(a)*d+u*u*s*.004;const ll=.1*s*k;g.strokeStyle=rgb(i%3?[34,26,30]:c[0],k);g.lineWidth=.018*s*k+1;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*ll,Y+Math.sin(a)*ll);g.stroke()}},
 ring(e,u,f){const D=e.dur||11;if(u>=D)return;const k=1-u/D,R=e.s*EASE.out(clamp((u+.6)/D)),n=e.n||[1,0,0];circ3(e.p,n,R,e.c||[104,8,26],e.g||[226,44,58],k,e.w||.03,e.seed+Math.floor(u))},
 bolt(e,u,f){const D=e.dur||6;if(u>=D)return;bolt3(e.a,e.b,e.seed+Math.floor(u/1.5),e.s||.05,1-u/D*.7,e.br??3)},
 dust(e,u,f){const D=e.dur||26;if(u>=D)return;const r=rng(e.seed),k=u/D,B=[];for(let i=0;i<(e.n||16);i++){const a=r()*6.28,v=(.4+r())*e.s,t=EASE.out(k),q=pr([e.p[0]+Math.cos(a)*v*t*(e.fl||1.3),e.p[1]+(.1+r()*(e.up||.7))*e.s*t,e.p[2]+Math.sin(a)*v*t*.8]);const sz=(.16+r()*.3)*e.s*(.4+t)*.8,sh=r();if(q)B.push([q[0],q[1],sz*q[2],sh,q[3]])}
   B.sort((a,b)=>b[4]-a[4]);const base=e.col||[176,168,156],al=(1-k)*(1-k*.25);for(const[X,Y,R,sh]of B){const lobes=[];for(let j=0;j<5;j++){const b=j*1.257+sh*6;lobes.push([X+Math.cos(b)*R*.5,Y+Math.sin(b)*R*.34,R*(.5+.14*h1(j+sh*50))])}
    const P=(grow,dy)=>{g.beginPath();for(const[a,b,c]of lobes){g.moveTo(a+c+grow,b+dy);g.arc(a,b+dy,Math.max(1,c+grow),0,7)}g.fill()};g.fillStyle=rgb(mix(base,[84,66,44],.38),.42*al);P(Math.max(1.5,R*.03),0);g.fillStyle=rgb(mix(base,[236,228,210],.12+sh*.3),.8*al);P(0,0);g.fillStyle=rgb(mix(base,[255,250,236],.45+sh*.25),.55*al);P(-R*.16,-R*.13)}},
 rocks(e,u,f){if(e.slow)u=e.slow(u);const D=e.dur||34;if(u>=D)return;const r=rng(e.seed),t=u/FPS;for(let i=0;i<(e.n||12);i++){const a=r()*6.28,v=(1+r()*3)*e.s,vy=(2.5+r()*5)*e.s*(e.up||1),z=(.05+r()*r()*.24)*(e.sz||1),q0=[e.p[0]+Math.cos(a)*v*t+(e.vx||0)*t,e.p[1]+vy*t-6*t*t,e.p[2]+Math.sin(a)*v*t*.7+(e.vz||0)*t];rock(q0,z,r()*6+t*(r()-.5)*9,e.seed+i,e.col,clamp((D-u)/8))}},
 crack(e,u,f){const r=rng(e.seed),k=EASE.out(clamp((u+1)/5)),al=e.al||.5;if(e.pit){g.fillStyle=rgb(e.pit,.55*k);const c=[];for(let i=0;i<26;i++){const a=i/26*6.283,R=e.s*.42*k*(.9+r()*.2);c.push([e.p[0]+Math.cos(a)*R,.005,e.p[2]+Math.sin(a)*R])}if(poly(c))g.fill()}
   for(let i=0;i<(e.n||13);i++){let a=(i+r()*.8)/(e.n||13)*6.283,x=e.p[0],z=e.p[2],ps=[[x,.01,z]];const m=5,l=e.s*(.5+r()*.6)*k/m;for(let j=0;j<m;j++){a+=(r()-.5)*.9;x+=Math.cos(a)*l;z+=Math.sin(a)*l;ps.push([x,.01,z])}line3(ps,e.col||[96,88,78],.016*(1+r()),al)}
   if(e.rings)for(const R of[.45,.8]){const c=[];for(let i=0;i<=40;i++){const a=i/40*6.283,q=R*e.s*k*(1+(r()-.5)*.05);c.push([e.p[0]+Math.cos(a)*q,.01,e.p[2]+Math.sin(a)*q])}line3(c,e.col||[96,88,78],.02,al*.7)}},
 star(e,u,f){const D=e.dur||8;if(u>=D)return;const q=pr(e.p);if(!q)return;const r=rng(e.seed+Math.floor(u));const s=q[2]*e.s,k=1-u/D;glow(q[0],q[1],s*2,PAL[e.c][0],.8*k);needles(q[0],q[1],s,46,.5,1.6,.05,[[255,255,255],PAL[e.c][1]],r,1);for(const a of[0,1.571,3.1416,4.712])needles(q[0],q[1],s*2,1,1.4,1.6,.03,[[255,255,255]],r,k,a,.02)},
 slash(e,u,f){const D=e.dur||6;if(u>=D)return;const q=pr(e.p);if(!q)return;const k=1-u/D,s=q[2]*e.s,a=e.a*D2R,t=EASE.out(clamp((u+1)/3));const dx=Math.cos(a),dy=Math.sin(a);for(const[c,w]of[[[24,28,38],.07],[[255,255,255],.05]]){g.fillStyle=rgb(c,1);g.beginPath();g.moveTo(q[0]-dx*s*t,q[1]-dy*s*t);g.quadraticCurveTo(q[0]-dy*s*(.35+w*k*1.6),q[1]+dx*s*(.35+w*k*1.6),q[0]+dx*s*t,q[1]+dy*s*t);g.quadraticCurveTo(q[0]-dy*s*(.35-w*k),q[1]+dx*s*(.35-w*k),q[0]-dx*s*t,q[1]-dy*s*t);g.fill()}},
 hole(e,u,f){const r=rng(e.seed),k=EASE.out(clamp((u+1)/3)),ps=[];for(let i=0;i<22;i++){const a=i/22*6.283,R=e.s*k*(.75+r()*.45);ps.push([e.p[0]+Math.cos(a)*R,Math.max(.02,e.p[1]+Math.sin(a)*R),e.p[2]])}if(poly(ps)){g.fillStyle=rgb([84,68,48],.95);g.fill();g.strokeStyle=rgb([130,108,78],.9);g.lineWidth=5;g.stroke()}},
 orb(e,u,f){if(u>=e.dur)return;const R=e.r(f);if(R<=.01)return;const q=pr(e.at(f));if(!q)return;const s=R*q[2],r=rng(Math.floor(f));const fi=e.fire;glow(q[0],q[1],s*(fi?2.3:1.8),fi?[255,130,24]:[214,28,44],.75);g.fillStyle=fi?'#f0641a':'#24060c';g.beginPath();for(let i=0;i<=60;i++){const a=i/60*6.283,k=s*(1+(r()-.5)*.045);g.lineTo(q[0]+Math.cos(a)*k,q[1]+Math.sin(a)*k)}g.fill();if(fi)for(const[c,w]of[[[255,158,34],.82],[[255,214,74],.58],[[255,250,214],.32]]){g.fillStyle=rgb(c,.95);g.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,k=s*w*(1+(r()-.5)*.16);g.lineTo(q[0]+Math.cos(a)*k,q[1]+Math.sin(a)*k)}g.fill()}else glow(q[0],q[1],s*.95,[120,14,30],.5);
   for(let i=0;i<9;i++){const a=f*.35+i*.7,rr=s*(1.1+.35*r());g.strokeStyle=rgb(fi?[255,190,60]:[240,80,84],.6);g.lineWidth=2+3*r();g.beginPath();g.ellipse(q[0],q[1],rr,rr*(.35+.5*h1(i)),i*.8,a,a+.8);g.stroke()}},
 pillar(e,u,f){const D=e.dur||40;if(u>=D)return;const k=EASE.out(clamp(u/12)),al=clamp((D-u)/14),q=pr(e.p);if(!q)return;const s=q[2]*e.s;glow(q[0],q[1]-s*.9*k,s*2.6*k,[255,140,30],.8*al);
   const r=rng(e.seed),B=[];for(let i=0;i<34;i++){const cap=i<22,a=r()*6.283,R=Math.sqrt(r());B.push(cap?[Math.cos(a)*R*.85,-1.55-Math.sin(a)*R*.5,.2+r()*.24,r()]:[(r()-.5)*.3*(1+Math.pow(1-(i-22)/12,2)*2.4),.12-(i-22)/12*1.4,.24+r()*.1,r()])}
   if(u<16)needles(q[0],q[1]-s*.5*k,s,40,.7,2.6*k+.4,.05,PAL.fi,rng(e.seed+Math.floor(u)),clamp((16-u)/8));
   for(const[c,w,oy]of[[[92,60,44],1.12,-.05],[[222,80,20],.95,0],[[255,146,28],.7,.05],[[255,214,76],.44,.1],[[255,250,214],.2,.14]]){g.fillStyle=rgb(c,al);g.beginPath();for(const[x,y,z,o]of B){if(w<.5&&o<(w<.3?.72:.3))continue;const X=q[0]+x*s*k*(1+u*.006),Y=q[1]+(y*k*(1+u*.008)+oy)*s,Z=z*s*w*k*(1+.12*Math.sin(f*.35+o*20));g.moveTo(X+Z,Y);g.arc(X,Y,Z,0,7)}g.fill()}},
 dome(e,u,f){const D=e.dur||24;if(u>=D)return;const q=pr(e.p);if(!q)return;const R=q[2]*e.s*EASE.out(clamp(u/D)),k=1-u/D;const gr=g.createRadialGradient(q[0],q[1],R*.3,q[0],q[1],R);gr.addColorStop(0,'rgba(255,255,255,'+k+')');gr.addColorStop(.8,`rgba(220,245,255,${.75*k})`);gr.addColorStop(.95,`rgba(255,190,90,${.8*k})`);gr.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],R,0,7);g.fill()},
 lines(e,u,f){if(u>=e.dur)return;const r=rng(Math.floor(f)*7+e.seed),al=Math.min(1,u/2,(e.dur-u)/3);g.save();g.setTransform(1,0,0,1,W/2,H/2);for(let i=0;i<(e.n||60);i++){const a=e.rad?r()*6.283:(e.a||0)*D2R;g.fillStyle=rgb(r()<.5?(e.c1||[255,255,255]):(e.c2||[90,84,76]),al*(.2+.5*r()));if(e.rad){const a0=520+r()*400,l=300+r()*900,w=2+r()*7;const c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(c*a0,s*a0*1.25);g.lineTo(c*(a0+l)-s*w,s*(a0+l)*1.25+c*w);g.lineTo(c*(a0+l)+s*w,s*(a0+l)*1.25-c*w);g.fill()}else{g.save();g.rotate(a);const y=(r()*2-1)*1100;if(Math.abs(y)>120||r()<.25){const x=(r()*2-1)*900,l=250+r()*800,w=1+r()*5;g.beginPath();g.moveTo(x-l,y);g.lineTo(x,y-w);g.lineTo(x+l,y);g.lineTo(x,y+w);g.fill()}g.restore()}}g.restore()},
 beam(e,u,f){const D=e.dur;if(u>=D)return;const k=Math.min(1,(D-u)/5),a=pr(e.a(f)),b=pr(e.b(f));if(!a||!b)return;const r=rng(Math.floor(f)*3+e.seed),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,N=14;glow(b[0],b[1],b[2]*e.cs[0][1]*2.4,e.cs[0][0],.5*k);
   for(const[c,w]of e.cs){const up=[],dn=[];for(let i=0;i<=N;i++){const t=i/N,W1=w*.5*lerp(a[2],b[2],t)*Math.pow(t,.6)*k,j=()=>1+(r()-.5)*.55;up.push([a[0]+dx*t+nx*W1*j(),a[1]+dy*t+ny*W1*j()]);dn.unshift([a[0]+dx*t-nx*W1*j(),a[1]+dy*t-ny*W1*j()])}g.fillStyle=rgb(c,.93);g.beginPath();[...up,...dn].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();g.beginPath();g.arc(b[0],b[1],w*.5*b[2]*k,0,7);g.fill()}
   for(let i=0;i<12;i++){const t=r(),o=(r()-.5)*e.cs[0][1]*2*b[2],L1=(.05+r()*.18)*l,x=a[0]+dx*t+nx*o*t,y=a[1]+dy*t+ny*o*t;g.strokeStyle=rgb(e.cs[1][0],.8*k);g.lineWidth=.02*b[2]*(.4+r());g.beginPath();g.moveTo(x,y);g.lineTo(x-dx/l*L1,y-dy/l*L1);g.stroke()}},
 // desaparicion anime: la silueta se comprime en una linea de luz
 blink(e,u,f){if(u>=6)return;const J=e.F.joints(e.at),q=pr(J.mid);if(!q)return;const k=clamp(u/3),c=e.F.fire&&!e.F.sword?[255,150,40]:e.F.acc;if(u<3){g.save();g.translate(q[0],0);g.scale(1-k*.93,1+k*.12);g.translate(-q[0],0);drawFig(e.F,e.at,{al:.85-.3*k,col:mix(e.F.col,c,.35+.6*k),flat:1});g.restore()}
   const r=rng(e.seed+Math.floor(u)),s=q[2],al=1-u/6;for(let i=0;i<11;i++){const x=q[0]+(r()-.5)*s*.75,y=q[1]+(r()-.5)*s*1.3,l=(.3+r()*.9)*s,w=(.012+r()*.03)*s*al;g.fillStyle=rgb(i%3?c:[255,255,255],al);g.beginPath();g.moveTo(x,y-l);g.lineTo(x+w,y);g.lineTo(x,y+l);g.lineTo(x-w,y);g.fill()}glow(q[0],q[1],s*1.1,c,.4*al)},
 // aparicion: rafaga horizontal que se cierra
 appear(e,u,f){if(u>=5)return;const q=pr(e.F.joints(e.f).mid);if(!q)return;const r=rng(e.seed+Math.floor(u)),s=q[2],al=1-u/5,c=e.F.fire&&!e.F.sword?[255,150,40]:e.F.acc;for(let i=0;i<12;i++){const y=q[1]+(r()-.5)*s*1.7,l=(.4+r()*1.3)*s*al,x=q[0]+(r()-.5)*s*.5,w=.022*s*r()+1;g.fillStyle=rgb(i%3?c:[255,255,255],al*.9);g.beginPath();g.moveTo(x-l,y);g.lineTo(x,y-w);g.lineTo(x+l,y);g.lineTo(x,y+w);g.fill()}},
 // escarcha en el suelo
 frost(e,u,f){const k=EASE.out(clamp(u/(e.grow||14)))*(f>e.end?clamp(1-(f-e.end)/20):1),r=rng(e.seed);if(k<=0)return;const ps=[];for(let i=0;i<40;i++){const a=i/40*6.283,R=e.s*k*(.72+r()*.5);ps.push([e.p[0]+Math.cos(a)*R*(e.sx||1),.008,e.p[2]+Math.sin(a)*R])}if(poly(ps)){g.fillStyle=rgb([196,236,248],.55*k);g.fill();g.strokeStyle=rgb([255,255,255],.7*k);g.lineWidth=3;g.stroke()}for(let i=0;i<16;i++){const a=r()*6.283,l=e.s*k*(.3+r()*.6);line3([[e.p[0],.012,e.p[2]],[e.p[0]+Math.cos(a)*l*.5*(e.sx||1),.012,e.p[2]+Math.sin(a+.2)*l*.5],[e.p[0]+Math.cos(a)*l*(e.sx||1),.012,e.p[2]+Math.sin(a)*l]],[255,255,255],.02,.6*k)}},
 // puas de hielo que avanzan de a hasta b
 spikes(e,u,f){const n=e.n||16,r=rng(e.seed),L=[];for(let i=0;i<n;i++){const t=i/(n-1),d=u-t*e.run,x=lerp(e.a[0],e.b[0],t)+(r()-.5)*.5,z=lerp(e.a[2],e.b[2],t)+(r()-.5)*1.1,h=(.5+t*1.1)*(.6+r()*.7),tl=(r()-.2)*.5*Math.sign(e.b[0]-e.a[0]),w=.16+r()*.14,sd=r();if(d>0)L.push([x,z,h*EASE.out(clamp(d/3)),tl,w,sd])}const gone=f>e.end?clamp((f-e.end)/6):0;if(gone>=1)return;
   L.sort((a,b)=>toC([b[0],0,b[1]])[2]-toC([a[0],0,a[1]])[2]);for(const[x,z,h,tl,w,sd]of L)crystal([x,0,z],h*(1-gone),tl,w,1-gone,sd)},
 // bloque de hielo alrededor de un luchador
 iceblock(e,u,f){if(f>=e.end)return;const J=e.F.joints(f),b=J.hip,k=EASE.out(clamp((u+1)/5)),r=rng(e.seed),H1=2.05*k,q=pr([b[0],1,b[2]]);if(!q)return;const w=.78,ps=[];for(let i=0;i<9;i++){const a=i/9*6.283;ps.push([Math.cos(a)*w*(.85+r()*.35),Math.sin(a)*w*(.8+r()*.3),.8+r()*.32])}
   const bot=ps.map(p=>pr([b[0]+p[0],0,b[2]+p[1]])),top=ps.map(p=>pr([b[0]+p[0]*.86,H1*p[2],b[2]+p[1]*.86]));if([...bot,...top].some(p=>!p))return;const ord=ps.map((p,i)=>i).sort((i,j)=>(bot[j][3]+bot[(j+1)%9][3])-(bot[i][3]+bot[(i+1)%9][3]));
   const hot=e.hot?e.hot(f):0;ord.forEach((i,o)=>{const j=(i+1)%9;g.fillStyle=rgb(mix(o%2?[176,226,244]:[214,243,252],[255,168,80],hot*.55),o<4?.2:.3);g.beginPath();g.moveTo(...bot[i].slice(0,2));g.lineTo(...top[i].slice(0,2));g.lineTo(...top[j].slice(0,2));g.lineTo(...bot[j].slice(0,2));g.fill();g.strokeStyle=rgb([255,255,255],o<4?.35:.85);g.lineWidth=.018*q[2];g.stroke()});g.fillStyle=rgb([236,250,255],.5);g.beginPath();top.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();g.stroke();
   for(let i=0;i<7;i++){const x=q[0]+(r()-.5)*w*1.3*q[2],y=q[1]+(r()-.7)*1.4*q[2];g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.02*q[2];g.beginPath();g.moveTo(x,y);g.lineTo(x+.16*q[2],y-.3*q[2]);g.stroke()}
   if(hot>0){glow(q[0],q[1],q[2]*1.7,[255,140,40],.75*hot);for(let i=0;i<Math.ceil(hot*11);i++){const a=r()*6.283,l=(.4+r()*.8)*q[2]*Math.min(1,hot*1.3),P=boltPts([q[0],q[1]],[q[0]+Math.cos(a)*l*.8,q[1]+Math.sin(a)*l*1.1],e.seed+i*7,.5);for(const[c,wd]of[[[255,120,20],.06],[[255,236,150],.022]]){g.strokeStyle=rgb(c,.9);g.lineWidth=wd*q[2];g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}}}},
 shards(e,u,f){const D=e.dur||30;if(u>=D)return;const r=rng(e.seed),t=u/FPS;for(let i=0;i<(e.n||40);i++){const a=r()*6.283,v=1.5+r()*6,q=pr([e.p[0]+Math.cos(a)*v*t,Math.max(.03,e.p[1]+(r()*7-1)*t-8*t*t+(r()-.5)*1.2),e.p[2]+Math.sin(a)*v*t]);const sz=.06+r()*.22,ro=r()*6+t*(r()-.5)*16,sd=r();if(!q)continue;const s=Math.min(sz*q[2],420);g.fillStyle=rgb(e.c||[206,240,250],.75*(1-u/D));g.strokeStyle=rgb([255,255,255],1-u/D);g.lineWidth=Math.max(1,s*.05);g.beginPath();for(let j=0;j<3+(sd>.5);j++){const b=ro+j*2.1,R=s*(.5+h1(i*3+j)*.7);g.lineTo(q[0]+Math.cos(b)*R,q[1]+Math.sin(b)*R)}g.closePath();g.fill();g.stroke()}},
 // grieta en una fachada (plano z constante)
 wcrack(e,u,f){const s=typeof e.s=='function'?e.s(f):e.s,r=rng(e.seed),z=e.p[2],dim=[],n=22;for(let i=0;i<n;i++){const a=i/n*6.283,R=s*.36*(.75+r()*.5);dim.push([e.p[0]+Math.cos(a)*R,e.p[1]+Math.sin(a)*R,z])}if(poly(dim)){g.fillStyle=rgb([70,54,38],.75);g.fill();g.strokeStyle=rgb([190,164,118],.8);g.lineWidth=5;g.stroke()}for(let i=0;i<15;i++){let a=(i+r()*.8)/15*6.283,x=e.p[0]+Math.cos(a)*s*.3,y=e.p[1]+Math.sin(a)*s*.3;const ps=[[x,y,z]];for(let j=0;j<5;j++){a+=(r()-.5)*.9;x+=Math.cos(a)*s*.19;y+=Math.sin(a)*s*.19;ps.push([x,y,z])}line3(ps,[60,44,30],.05*(1+r()),.85)}},
 cutline(e,u,f){const D=e.dur||16;if(u>=D)return;const k=1-u/D,a=pr(e.a),b=pr(e.b);if(!a||!b)return;const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=.05*(a[2]+b[2])/2*k*(e.w||1);for(const[c,m]of[[[90,225,255],3.2],[[255,255,255],1]]){g.fillStyle=rgb(c,m>1?.35*k:1);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo((a[0]+b[0])/2-dy/l*w*m,(a[1]+b[1])/2+dx/l*w*m);g.lineTo(b[0],b[1]);g.lineTo((a[0]+b[0])/2+dy/l*w*m,(a[1]+b[1])/2-dx/l*w*m);g.fill()}},
 // sangre: gotas balisticas alargadas + lamina en abanico
 blood(e,u,f){const D=e.dur||8;if(u>=D)return;const r=rng(e.seed),t=u/FPS,d=e.d||[1,0,0],n=Math.round(8+20*e.k);if(u<4){const q=pr(e.p),q2=pr([e.p[0]+d[0],e.p[1]+.35,e.p[2]+d[2]]);if(q&&q2){const an=Math.atan2(q2[1]-q[1],q2[0]-q[0]),s=q[2]*(.45+.5*e.k)*EASE.out(clamp((u+1.5)/5)),k=1-u/4;for(const[c,m]of[['#5f000d',1],['#a50a19',.72]]){g.fillStyle=c;g.globalAlpha=Math.min(1,k*1.7);const r2=rng(e.seed+3);g.beginPath();for(let i=0;i<9;i++){const a=an+(i/8-.5)*(e.fan||1.5)+(r2()-.5)*.2,l=s*(.55+r2()*.8)*m,w=.07*s*m*(.5+r2());g.moveTo(q[0],q[1]);g.quadraticCurveTo(q[0]+Math.cos(a)*l*.5-Math.sin(a)*w,q[1]+Math.sin(a)*l*.5+Math.cos(a)*w,q[0]+Math.cos(a)*l,q[1]+Math.sin(a)*l);g.quadraticCurveTo(q[0]+Math.cos(a)*l*.5+Math.sin(a)*w,q[1]+Math.sin(a)*l*.5-Math.cos(a)*w,q[0],q[1])}g.fill();g.globalAlpha=1}}}
   for(let i=0;i<n;i++){const v=(1.2+r()*4.6)*(.6+.5*e.k),sp=(r()-.5)*1.5,vy=r()*4.2-.4,dx=d[0]*v-d[2]*sp,dz=d[2]*v+d[0]*sp,sz=(.018+r()*r()*.055)*(.8+.4*e.k),P=w=>[e.p[0]+dx*w,e.p[1]+vy*w-6.5*w*w,e.p[2]+dz*w],a=P(t);if(a[1]<.02)continue;const q=pr(a),b=pr(P(Math.max(0,t-.045)));if(!q||!b)continue;g.fillStyle=i%3?'#8f0614':'#c3182a';{const R=Math.max(.6,Math.min(26,sz*.8*q[2]))*(1-u/D),dx=q[0]-b[0],dy=q[1]-b[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*R,ny=dx/l*R;g.beginPath();g.moveTo(b[0]-dx*.5,b[1]-dy*.5);g.quadraticCurveTo(q[0]-dx*.3+nx*.7,q[1]-dy*.3+ny*.7,q[0]+nx,q[1]+ny);g.lineTo(q[0]-nx,q[1]-ny);g.quadraticCurveTo(q[0]-dx*.3-nx*.7,q[1]-dy*.3-ny*.7,b[0]-dx*.5,b[1]-dy*.5);g.fill();g.beginPath();g.arc(q[0],q[1],R,0,7);g.fill()}}},
 // mancha en el suelo
 stain(e,u,f){const k=EASE.out(clamp(u/7)),r=rng(e.seed);for(let j=0;j<e.n;j++){const x=e.p[0]+(r()-.5)*e.s*1.7,z=e.p[2]+(r()-.5)*e.s,R=e.s*(j?.05+r()*.13:.2+r()*.1)*k,ps=[];for(let i=0;i<12;i++){const a=i/12*6.283,q=R*(.7+r()*.6);ps.push([x+Math.cos(a)*q*1.3,.014,z+Math.sin(a)*q])}if(poly(ps)){g.fillStyle=j%3?'rgba(112,4,16,.82)':'rgba(84,2,12,.86)';g.fill()}}},
 // kunai en la mano
 kunai(e,u,f){if(f>=e.end)return;const J=e.F.joints(f),a=pr(J.elA),b=pr(J.handA);if(!a||!b)return;const an=Math.atan2(b[1]-a[1],b[0]-a[0]),s=b[2];g.save();g.translate(b[0],b[1]);g.rotate(an);g.fillStyle='#f4efe6';g.strokeStyle='#2a1d1a';g.lineWidth=.014*s;g.beginPath();g.moveTo(.46*s,0);g.lineTo(.12*s,-.075*s);g.lineTo(0,0);g.lineTo(.12*s,.075*s);g.closePath();g.fill();g.stroke();g.restore()},
 // golpe de rayos X: el cuerpo se oscurece y se ven los huesos romperse
 xray(e,u,f){const hp=e.S.hp||0;if(hp<=0||Math.abs(f-e.f)>1.2)return;const k=ss(0,.1,hp)*(1-ss(.93,1,hp)),br=ss(.24,.4,hp);g.fillStyle=rgb([4,8,18],.86*k);g.fillRect(-2600,-3200,5200,6400);const V=e.V,A=e.A;drawFig(A,f,{col:[12,18,34],al:.92*k,flat:1});drawFig(V,f,{col:mix([14,34,66],V.col,.16),al:.95*k,flat:1,fat:1.12});const J=V.joints(f),P={};for(const n in J){P[n]=pr(J[n]);if(!P[n])return}const s=P.mid[2],hit=pr(e.p),r=rng(e.seed);g.save();g.globalAlpha=k;g.lineCap='round';
   const bone=(a,b,w)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,near=Math.hypot((a[0]+b[0])/2-hit[0],(a[1]+b[1])/2-hit[1])<.34*s,sh=near?br*.045*s:0,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];for(const[c,q]of[['rgba(110,190,255,.35)',2.3],['#dfe9ee',1]]){g.strokeStyle=c;g.lineWidth=w*s*q;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(m[0]+nx*sh,m[1]+ny*sh);g.moveTo(m[0]-nx*sh,m[1]-ny*sh);g.lineTo(b[0],b[1]);g.stroke()}g.fillStyle='#eef5f7';for(const p of[a,b]){g.beginPath();g.arc(p[0]+nx*w*s*.5,p[1]+ny*w*s*.5,w*s*.72,0,7);g.arc(p[0]-nx*w*s*.5,p[1]-ny*w*s*.5,w*s*.72,0,7);g.fill()}};
   for(const q of['A','B']){bone(P['sh'+q],P['el'+q],.034);bone(P['el'+q],P['hand'+q],.028);bone(P['hp'+q],P['kn'+q],.042);bone(P['kn'+q],P['an'+q],.034);bone(P['an'+q],P['foot'+q],.026)}
   const ax=[P.neck[0]-P.hip[0],P.neck[1]-P.hip[1]],al=Math.hypot(...ax)||1,u1=[ax[0]/al,ax[1]/al],n1=[-u1[1],u1[0]];g.fillStyle='#eef5f7';for(let i=0;i<=11;i++){const t=i/11,c=t<.5?[lerp(P.hip[0],P.mid[0],t*2),lerp(P.hip[1],P.mid[1],t*2)]:[lerp(P.mid[0],P.neck[0],t*2-1),lerp(P.mid[1],P.neck[1],t*2-1)];g.save();g.translate(c[0],c[1]);g.rotate(Math.atan2(u1[1],u1[0]));g.fillRect(-.018*s,-.034*s,.03*s,.068*s);g.restore();if(i>4&&i<11)for(const sd of[-1,1]){const w=(.1+.075*Math.sin((i-4)/7*Math.PI))*s,bk=e.ribs&&i>5&&i<10?br:0,o=bk*.05*s*(r()+.4);for(const[co,q]of[['rgba(110,190,255,.35)',.05],['#e6f0f3',.021]]){g.strokeStyle=co;g.lineWidth=q*s;g.beginPath();g.moveTo(c[0],c[1]);g.quadraticCurveTo(c[0]+n1[0]*sd*w*1.25+u1[0]*.02*s,c[1]+n1[1]*sd*w*1.25+u1[1]*.02*s,c[0]+n1[0]*sd*w*.62-u1[0]*.05*s,c[1]+n1[1]*sd*w*.62-u1[1]*.05*s);if(bk>0){g.moveTo(c[0]+n1[0]*sd*(w*.6+o),c[1]+n1[1]*sd*(w*.6+o)-o);g.lineTo(c[0]+n1[0]*sd*(w*.95+o),c[1]+n1[1]*sd*(w*.95+o)+o*.6)}g.stroke()}}}
   {const h=P.head,R=L.head*h[2],fw=e.fw,up=[P.head[0]-P.neck[0],P.head[1]-P.neck[1]],an=Math.atan2(up[1],up[0])+Math.PI/2;g.save();g.translate(h[0],h[1]);g.rotate(an);g.scale(fw,1);g.fillStyle='rgba(110,190,255,.3)';g.beginPath();g.arc(0,0,R*1.02,0,7);g.fill();g.fillStyle='#e9f2f4';g.beginPath();g.ellipse(-R*.06,-R*.16,R*.76,R*.7,0,0,7);g.fill();g.fillRect(-R*.1,R*.2,R*.66,R*.42);g.fillStyle='#0a1424';g.beginPath();g.ellipse(R*.34,-R*.08,R*.2,R*.23,0,0,7);g.ellipse(-R*.12,-R*.06,R*.17,R*.2,0,0,7);g.fill();g.beginPath();g.moveTo(R*.2,R*.14);g.lineTo(R*.32,R*.32);g.lineTo(R*.1,R*.32);g.fill();g.strokeStyle='#0a1424';g.lineWidth=R*.035;g.beginPath();g.moveTo(-R*.08,R*.45);g.lineTo(R*.56,R*.45);for(let i=0;i<6;i++){g.moveTo(-R*.02+i*R*.1,R*.35);g.lineTo(-R*.02+i*R*.1,R*.56)}g.stroke();if(e.skull&&br>0){g.lineWidth=R*.055;g.beginPath();let x=R*.75,y=-R*.1;g.moveTo(x,y);for(let i=0;i<5*br;i++){x-=R*(.16+r()*.16);y+=R*(r()-.55)*.36;g.lineTo(x,y);g.lineTo(x-R*.1,y-R*(.12+r()*.2));g.moveTo(x,y)}g.stroke()}g.restore()}
   if(br>0){glow(hit[0],hit[1],.75*s*br,[255,50,30],.75);needles(hit[0],hit[1],.55*s*br,20,.4,1.3,.035,[[255,90,60],[255,220,190]],rng(e.seed+Math.floor(hp*14)),1-ss(.6,.95,hp));for(let i=0;i<14;i++){const a=r()*6.283,v=(.2+r()*.75)*s*EASE.out(clamp((hp-.24)/.7)),z=(.02+r()*.045)*s;g.save();g.translate(hit[0]+Math.cos(a)*v,hit[1]+Math.sin(a)*v+hp*hp*.15*s);g.rotate(r()*6+hp*3);g.fillStyle=i%3?'#e9f2f4':'#a50a19';g.beginPath();g.moveTo(-z,0);g.lineTo(0,-z*.7);g.lineTo(z*1.3,0);g.lineTo(0,z*.6);g.fill();g.restore()}}g.restore()},
 // cascotes suspendidos: salen disparados, se frenan, giran despacio y al final caen
 floaters(e,u,f){const r=rng(e.seed),L=[],t=OUTF/24,k=EASE.xo(clamp(u/9)),dn=Math.max(0,f-e.rf)/FPS;for(let i=0;i<e.n;i++){const a=r()*6.283,R=e.s*(.35+r()*1.05),h=e.h*(.15+r()*1.75),z=(i%7==0?.2+r()*.3:.035+r()*.13)*e.sz,w=r()*6,p=[e.p[0]+Math.cos(a)*R*k,e.p[1]+h*k+Math.sin(t*.9+w)*.06-7*dn*dn-dn*.5,e.p[2]+Math.sin(a)*R*k],sp=(r()-.5)*.7;if(p[1]<.03){p[1]=.03;if(dn>.9)continue}const d=toC(p)[2];if(d<1.5||(d<cam.d-.1)!=!!e.front)continue;if(e.front&&z>.09){const q=pr(p);if(q&&Math.abs(q[0])<230+z*q[2]&&Math.abs(q[1])<330+z*q[2])continue}L.push([d,p,z,w+t*sp+dn*sp*8,i])}L.sort((a,b)=>b[0]-a[0]);for(const[,p,z,ro,i]of L)rock(p,z,ro,e.seed+i,i%3?e.col:mix(e.col,[235,225,205],.28),dn>.7?clamp(1-(dn-.7)*5):1)},
 // capa de tierra y ladrillo que se atraviesa subiendo
 tunnel(e,u,f){if(f>=e.end)return;const k=clamp(u/1.2);g.save();g.globalAlpha=k;g.fillStyle='#17110d';g.fillRect(-2600,-3200,5200,6400);const r=rng(41);for(let i=0;i<150;i++){const X=(r()*2-1)*900,sp=700+r()*500,Y=((r()*4200+u*sp)%4200)-2100,s=26+r()*r()*150,c=mix([70,52,38],[128,104,76],r());g.fillStyle=rgb(c);g.beginPath();for(let j=0;j<7;j++){const a=j/7*6.283,q=s*(.7+h1(i*7+j)*.5);g.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q*1.15)}g.closePath();g.fill();g.strokeStyle='rgba(12,8,6,.8)';g.lineWidth=5;g.stroke()}for(let i=0;i<46;i++){const X=(r()*2-1)*620,Y=((r()*4000+u*1500)%4000)-2000;g.fillStyle=`rgba(236,214,170,${.12+r()*.3})`;g.fillRect(X,Y,2+r()*5,260+r()*500)}g.restore()},
 // chispas en corona: enmarcan el impacto sin taparlo
 spark(e,u,f){const D=6;if(u>=D)return;const q=pr(e.p);if(!q)return;const s=q[2]*e.s,k=1-u/D,r=rng(e.seed),c=PAL[e.c],gr=EASE.out(clamp((u+.8)/4));for(let i=0;i<15;i++){const a=(i+r()*.8)/15*6.283,r0=s*(.55+.5*gr),l=s*(.25+r()*.55)*k,w=.035*s*k;const x=Math.cos(a),y=Math.sin(a);g.fillStyle=rgb(i%3?c[i%c.length]:[255,255,255],k);g.beginPath();g.moveTo(q[0]+x*r0,q[1]+y*r0);g.lineTo(q[0]+x*(r0+l*.4)-y*w,q[1]+y*(r0+l*.4)+x*w);g.lineTo(q[0]+x*(r0+l),q[1]+y*(r0+l));g.lineTo(q[0]+x*(r0+l*.4)+y*w,q[1]+y*(r0+l*.4)-x*w);g.fill()}},
 // pua de hielo lanzada: vuela y revienta al llegar
 spear(e,u,f){if(u>=e.T)return;const a=e.a,b=e.b,t=u/e.T,P=w=>[lerp(a[0],b[0],w),lerp(a[1],b[1],w),lerp(a[2],b[2],w)],p=pr(P(t)),q=pr(P(t-.12));if(!p||!q)return;const s=p[2],an=Math.atan2(p[1]-q[1],p[0]-q[0]),l=.62*s,w=.085*s;for(let i=1;i<7;i++){const z=pr(P(t-i*.035));if(z){g.fillStyle=`rgba(200,238,252,${.32*(1-i/7)})`;g.beginPath();g.arc(z[0],z[1],.07*s*(1-i/8),0,7);g.fill()}}glow(p[0],p[1],.5*s,[150,226,250],.5);g.save();g.translate(p[0],p[1]);g.rotate(an);for(const[c,m]of[['#7fc6ea',1],['#e6f8ff',-1]]){g.fillStyle=c;g.beginPath();g.moveTo(l*.6,0);g.lineTo(l*.1,w*m);g.lineTo(-l*.55,w*.35*m);g.lineTo(-l*.4,0);g.fill()}g.strokeStyle='#fff';g.lineWidth=.014*s;g.beginPath();g.moveTo(l*.6,0);g.lineTo(l*.1,-w);g.lineTo(-l*.55,-w*.35);g.moveTo(l*.6,0);g.lineTo(l*.1,w);g.lineTo(-l*.55,w*.35);g.moveTo(l*.6,0);g.lineTo(-l*.4,0);g.stroke();g.restore()},
 // escudo de hielo delante del luchador; se agrieta y revienta en e.brk
 shield(e,u,f){if(f>=e.brk)return;const J=e.F.joints(f),h=e.F.state(f).h*D2R,k=EASE.xo(clamp((u+.6)/3)),c=[J.mid[0]+Math.cos(h)*.62,1.12,J.mid[2]+Math.sin(h)*.62],lx=-Math.sin(h),lz=Math.cos(h),r=rng(e.seed),N=9,P=[];for(let i=0;i<N;i++){const a=i/N*6.283+.2,R=(1.02+r()*.2)*k,x=Math.cos(a)*R*.72,y=Math.sin(a)*R;const q=pr([c[0]+lx*x-Math.cos(h)*.22*Math.abs(Math.cos(a)),Math.max(.03,c[1]+y),c[2]+lz*x-Math.sin(h)*.22*Math.abs(Math.cos(a))]);if(!q)return;P.push(q)}const o=pr([c[0]+Math.cos(h)*.16,c[1],c[2]+Math.sin(h)*.16]);if(!o)return;glow(o[0],o[1],1.5*o[2],[150,226,250],.4);for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N];g.fillStyle=i%2?'rgba(176,228,248,.62)':'rgba(226,247,255,.66)';g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.fill();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=.02*o[2];g.stroke()}},
 // hojas que se sueltan
 leaves(e,u,f){const D=60;if(u>=D)return;const r=rng(e.seed);for(let i=0;i<e.n;i++){const t=u/24,x=e.p[0]+(r()-.5)*4.4,z=e.p[2]+(r()-.5)*2,v=.7+r()*1.1,w=r()*6,q=pr([x+Math.sin(t*2.6+w)*.35,Math.max(.03,e.p[1]+(r()-.3)*.9-v*t-.3*t*t),z+Math.cos(t*2+w)*.2]);if(q)leaf(q[0],q[1],q[2]*(.1+r()*.07),t*3+w,i)}},
 // arbol protagonista
 tree(e,u,f){drawTree(e,f)},
 // rama gruesa sobre la que pasa la cadena
 branch(e,u,f){if(f>=e.end)return;const r=rng(e.seed),P=[];for(let i=0;i<=10;i++)P.push([e.a[0]+(e.b[0]-e.a[0])*i/10,e.a[1]+(e.b[1]-e.a[1])*i/10+Math.sin(i*.9)*.12-(f>e.pull&&f<e.off?.1*Math.sin(i/10*Math.PI):0),e.a[2]]);for(const[c,w,o]of[[[8,16,22],.42,0],[[26,44,52],.32,.02],[[112,152,160],.09,.12]])for(let i=1;i<P.length;i++)line3([P[i-1],P[i]].map(p=>[p[0],p[1]+o,p[2]]),c,w*(.22+.78*i/10),1);for(let i=0;i<9;i++){const p=P[1+Math.floor(r()*9)],s=r()<.6?1:-1;line3([p,[p[0]+(r()-.5)*.8,p[1]+s*(.3+r()*.5),p[2]],[p[0]+(r()-.5)*1.5,p[1]+s*(.6+r()*.8),p[2]]],[10,20,26],.06,1)}},
 // clon de hielo: estatua translucida con la pose del luchador
 clone(e,u,f){if(f>=e.end)return;const J=e.F.joints(e.at),q=pr(J.mid);if(!q)return;drawFig(e.F,e.at,{al:.92,col:[150,212,236],gh:1,flat:1,fat:1.12});drawFig(e.F,e.at,{al:.75,col:[226,247,253],gh:1,flat:1,fat:.55});const r=rng(e.seed);for(const n of['head','handA','handB','elA','elB','knA','knB','footA','footB','neck','sho']){const p=pr(J[n]);if(!p)continue;for(let i=0;i<4;i++){const a=r()*6.283,l=(.1+r()*.2)*p[2],w=.035*p[2];g.fillStyle=i%2?'rgba(255,255,255,.92)':'rgba(170,222,243,.92)';g.beginPath();g.moveTo(p[0]-Math.sin(a)*w,p[1]+Math.cos(a)*w);g.lineTo(p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l);g.lineTo(p[0]+Math.sin(a)*w,p[1]-Math.cos(a)*w);g.fill()}}glow(q[0],q[1],1.3*q[2],[170,226,250],.4)},
 // remolino de fuego alrededor del luchador
 whirl(e,u,f){if(u>=e.dur)return;const k=EASE.out(clamp(u/5))*clamp((e.dur-u)/6),J=e.F.joints(f),c=[J.hip[0],0,J.hip[2]];for(const[co,m]of[[[226,70,18],1],[[255,140,28],.68],[[255,220,90],.36]]){const r=rng(Math.floor(f)*3+e.seed);for(let i=0;i<64;i++){const t=i/64,a=t*12.6+u*.75,h=.15+t*2.1,R=(1.05+.35*Math.sin(t*5+u*.3))*k,p=pr([c[0]+Math.cos(a)*R,h,c[2]+Math.sin(a)*R]);if(!p)continue;const s=p[2]*(.1+.13*r())*m*k*(1.2-Math.abs(t-.5));g.fillStyle=rgb(co,.8*k);g.beginPath();g.arc(p[0],p[1],s,0,7);g.moveTo(p[0]-s*.7,p[1]);g.lineTo(p[0]+(r()-.5)*s,p[1]-s*2.8);g.lineTo(p[0]+s*.7,p[1]);g.fill()}}const q=pr([c[0],1.1,c[2]]);if(q)glow(q[0],q[1],2*q[2],[255,130,30],.5*k)},
 // bocanada de humo
 puff(e,u,f){const D=e.dur||40;if(u>=D)return;const r=rng(e.seed),k=u/D;for(let i=0;i<9;i++){const d=e.d||[1,0,0],v=(.25+r()*.75)*EASE.out(k)*1.1,q=pr([e.p[0]+d[0]*v+(r()-.5)*.25*k,e.p[1]+k*(.25+r()*.5)+(r()-.5)*.15*k,e.p[2]+d[2]*v+(r()-.5)*.25*k]);if(!q)continue;const R=(.05+k*(.16+r()*.16))*q[2];g.fillStyle=rgb([240,236,230],.34*(1-k));g.beginPath();g.arc(q[0],q[1],R,0,7);g.arc(q[0]+R*.7,q[1]-R*.3,R*.7,0,7);g.fill()}},
 // cigarro volando: balistica con giro y rastro de brasa
 cigfly(e,u,f){if(f>e.end)return;const P=v=>{const t=Math.min(v,e.T)/e.T;return[lerp(e.a[0],e.b[0],t),lerp(e.a[1],e.b[1],t)+e.h*4*t*(1-t),lerp(e.a[2],e.b[2],t)]},w=e.map?e.map(f):u,p=P(w),q=pr(p);if(!q)return;const land=w>=e.T,an=land?.12:w*.55,s=q[2],l=.12*s;for(let i=1;i<10&&!land;i++){const z=pr(P(Math.max(0,w-i*.5)));if(z){g.fillStyle=rgb([255,130,40],.5*(1-i/10));g.beginPath();g.arc(z[0],z[1],.03*s*(1-i/12),0,7);g.fill()}}const c=Math.cos(an)*l,d=Math.sin(an)*l;g.lineCap='butt';g.strokeStyle='#4a382c';g.lineWidth=.066*s;g.beginPath();g.moveTo(q[0]-c*1.02,q[1]-d*1.02);g.lineTo(q[0]+c*1.02,q[1]+d*1.02);g.stroke();g.strokeStyle='#fdfaf0';g.lineWidth=.048*s;g.beginPath();g.moveTo(q[0]-c,q[1]-d);g.lineTo(q[0]+c,q[1]+d);g.stroke();g.strokeStyle='#d99a4e';g.beginPath();g.moveTo(q[0]-c,q[1]-d);g.lineTo(q[0]-c*.4,q[1]-d*.4);g.stroke();const hot=e.out?1-ss(e.out,e.out+14,f):1;if(hot>0){glow(q[0]+c,q[1]+d,.24*s,[255,120,30],.85*hot);g.fillStyle=rgb([255,120,34],hot);g.beginPath();g.arc(q[0]+c,q[1]+d,.032*s,0,7);g.fill()}if(land)for(let i=0;i<14;i++){const y=q[1]-i*.05*s,x=q[0]+c+Math.sin(i*.6-f*.12)*.012*s*i*.5;g.fillStyle=rgb([238,234,228],.3*(1-i/14)*(.3+.7*hot));g.beginPath();g.arc(x,y,(.012+i*.006)*s,0,7);g.fill()}g.lineCap='round'},
 // cadena con kunai: sale de la mano, se clava y tira
 chain(e,u,f){if(f>=e.end)return;const h=e.o?e.o(f):e.F.joints(f)[e.j||'handA'],to=e.to(f),k=EASE.out2(clamp(u/e.out)),ret=e.ret&&f>e.ret?1-clamp((f-e.ret)/(e.end-e.ret)):1,tip=[0,1,2].map(i=>lerp(h[i],to[i],k*ret)),len=Math.hypot(tip[0]-h[0],tip[1]-h[1],tip[2]-h[2]);if(len<.05)return;const a0=pr(h),b0=pr(tip);if(!a0||!b0)return;
   const wav=(e.wave??.34)*(1-ss(e.out*.7,e.out+3,u))+(e.sag?e.sag(f):0),n=Math.min(150,Math.max(6,Math.round(len/.11))),pts=[];for(let i=0;i<=n;i++){const t=i/n,s=Math.sin(t*Math.PI);const q=pr([lerp(h[0],tip[0],t),lerp(h[1],tip[1],t)+Math.sin(t*13-u*1.4)*wav*s*.7-(e.sag?e.sag(f):0)*s,lerp(h[2],tip[2],t)+Math.cos(t*11-u*1.2)*wav*s*.5]);if(!q)return;pts.push(q)}
   g.lineCap='round';for(const[c,w,al]of[[[255,120,20],.3,.16],[[255,150,40],.15,.3]]){g.strokeStyle=rgb(c,al);g.lineWidth=w*(a0[2]+b0[2])/2;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
   for(let i=0;i<n;i++){const p=pts[i],q=pts[i+1],an=Math.atan2(q[1]-p[1],q[0]-p[0]),l=Math.hypot(q[0]-p[0],q[1]-p[1])*.72,s=p[2];g.save();g.translate((p[0]+q[0])/2,(p[1]+q[1])/2);g.rotate(an);const rr=i%2?.056*s:.02*s;g.lineWidth=.044*s;g.strokeStyle='#2a1d1a';g.beginPath();g.ellipse(0,0,l,rr,0,0,7);g.stroke();g.lineWidth=.022*s;g.strokeStyle=i%2?'#ffb04a':'#e9dccb';g.beginPath();g.ellipse(0,0,l,rr,0,0,7);g.stroke();g.restore()}
   if(e.noTip)return;const p=pts[n-1],q=pts[n],an=Math.atan2(q[1]-p[1],q[0]-p[0]),s=q[2];g.save();g.translate(q[0],q[1]);g.rotate(an);g.fillStyle='#f4efe6';g.strokeStyle='#2a1d1a';g.lineWidth=.014*s;g.beginPath();g.moveTo(.42*s,0);g.lineTo(.1*s,-.11*s);g.lineTo(-.05*s,0);g.lineTo(.1*s,.11*s);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(-.07*s,0,.035*s,0,7);g.stroke();g.restore();glow(q[0],q[1],.4*s,[255,130,30],.4);
   const r=rng(bf()*3+e.seed);for(let i=0;i<Math.min(16,n/3);i++){const p=pts[Math.floor(r()*n)],s=p[2],hh=(.05+r()*.14)*s;g.fillStyle=rgb(r()<.5?[255,150,30]:[255,214,80],.8);g.beginPath();g.moveTo(p[0]-.025*s,p[1]);g.quadraticCurveTo(p[0]-.02*s,p[1]-hh*.6,p[0]+(r()-.5)*.06*s,p[1]-hh);g.quadraticCurveTo(p[0]+.03*s,p[1]-hh*.4,p[0]+.025*s,p[1]);g.fill()}},
 // columna de rabia: llamas que envuelven al personaje
 rage(e,u,f){if(f>=e.end)return;const J=e.F.joints(f),b=pr([J.hip[0],0,J.hip[2]]);if(!b)return;const k=EASE.out(clamp(u/12))*clamp((e.end-f)/16)*(e.k||1),s=b[2];glow(b[0],b[1]-.9*s,2.1*s*k,[255,110,20],.6*k);for(const[c,m]of[[[206,44,18],1],[[255,118,22],.78],[[255,196,56],.5]]){const r=rng(Math.floor(OUTF/1.5)*7+e.seed+1);g.fillStyle=rgb(c,.62);for(let i=0;i<15;i++){const x=(r()-.5)*1.5*m,hh=(.7+r()*1.9)*m*k*(1-Math.abs(x)*.55),w=(.1+r()*.14)*m,sw=(r()-.5)*.5;const X=b[0]+x*s,Y=b[1]+.05*s;g.beginPath();g.moveTo(X-w*s,Y);g.bezierCurveTo(X-w*1.3*s,Y-hh*.4*s,X+(sw-.12)*s,Y-hh*.6*s,X+sw*s,Y-hh*s);g.bezierCurveTo(X+(sw*.6+.1)*s,Y-hh*.5*s,X+w*1.4*s,Y-hh*.35*s,X+w*s,Y);g.fill()}}},
};
function leaf(x,y,s,a,i){const c=[[30,56,52],[44,78,68],[66,106,88],[96,138,112],[36,64,66]][i%5];g.save();g.translate(x,y);g.rotate(a);g.fillStyle=rgb(c);g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.62,s,0);g.quadraticCurveTo(0,s*.62,-s,0);g.fill();if(s>7){g.strokeStyle=rgb(mix(c,[200,228,206],.35));g.lineWidth=s*.07;g.beginPath();g.moveTo(-s*.9,0);g.lineTo(s*.8,0);g.stroke()}g.restore()}
// arbol 3D ramificado: tronco con raices, rama principal que pasa por el punto de la cadena, ramas menores y follaje
let TREE=null;
function buildTree(e){const r=rng(2718),G=[],Lf=[],add=(a,b,ra,rb)=>G.push({a,b,ra,rb,s:r()}),rnd=(a,b)=>a+(b-a)*r();
  const grow=(p,d,l,ra,lev)=>{let q=p,dir=d.slice(),R=ra;const n=3;for(let i=0;i<n;i++){dir=dir.map((v,k)=>v+rnd(-.28,.28)+(k==1?.06:0));const m=Math.hypot(...dir);dir=dir.map(v=>v/m);const w=q.map((v,k)=>v+dir[k]*l/n),R2=R*.76;add(q,w,R,R2);if(lev<3&&(i>0||lev==0)&&r()<.95){const s=[dir[0]+rnd(-.95,.95),dir[1]+rnd(-.35,.8),dir[2]+rnd(-.95,.95)];grow(w,s,l*rnd(.5,.74),R2*.68,lev+1)}q=w;R=R2}if(lev>=1)for(let i=0;i<(lev>1?9:6);i++)Lf.push({p:q.map(v=>v+rnd(-.34,.34)),s:rnd(.075,.14),a:r()*6.28,i:Lf.length})};
  const B=e.base,T=[[B[0],0,B[1]],[B[0]-.1,1.5,B[1]+.06],[B[0]+.08,3,B[1]-.04],[B[0]-.06,4.5,B[1]+.1],[B[0]+.12,6.4,B[1]],[B[0]-.1,8.4,B[1]+.12],[B[0]+.2,10.6,B[1]]],tr=[.62,.5,.45,.42,.32,.22,.12];const smooth=(Q,R)=>{for(let i=1;i<Q.length;i++){const a=Q[Math.max(0,i-2)],b=Q[i-1],c=Q[i],d=Q[Math.min(Q.length-1,i+1)],n=4;let p=b;for(let k=1;k<=n;k++){const t=k/n,q=b.map((v,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t));add(p,q,lerp(R[i-1],R[i],(k-1)/n),lerp(R[i-1],R[i],t));p=q}}};smooth(T,tr);
  for(let i=0;i<7;i++){const a=i/7*6.283+.3,m=[B[0]+Math.cos(a)*.62,.16,B[1]+Math.sin(a)*.62];add([B[0]+Math.cos(a)*.25,.62,B[1]+Math.sin(a)*.25],m,.24,.15);add(m,[B[0]+Math.cos(a+.2)*1.35,.01,B[1]+Math.sin(a+.2)*1.35],.15,.03)}
  const V=e.pv,M=[T[3],[lerp(B[0],V[0],.3),V[1]-.42,lerp(B[1],V[2],.3)],[lerp(B[0],V[0],.64),V[1]+.1,lerp(B[1],V[2],.64)],[V[0],V[1]-.1,V[2]],[V[0]-1.5,V[1]+.22,V[2]+.35],[V[0]-3,V[1]+.85,V[2]+.5]],mr=[.33,.27,.215,.175,.12,.05];smooth(M,mr);for(let i=1;i<M.length;i++){for(let k=0;k<(i==1?2:3);k++){const t=rnd(.3,.95),p=M[i-1].map((v,j)=>lerp(v,M[i][j],t));if(Math.abs(p[0]-V[0])<.35)continue;const upw=k<2;grow(p,[rnd(-.8,.5),upw?rnd(.5,1.1):rnd(-.45,-.1),rnd(-.8,.8)],rnd(1.1,1.9)*(upw?1:.55),lerp(mr[i-1],mr[i],t)*.55,1)}}grow(M[5],[-1,.4,.1],1.4,.05,1);
  for(const[h,a,l]of[[5.6,2.6,3],[6.3,-.7,3.2],[7.2,1.4,2.8],[8,3.6,2.6],[8.9,.4,2.2],[9.8,2.2,2],[4.9,-1.9,2.4]])grow([B[0],h,B[1]],[Math.cos(a),.42,Math.sin(a)],l,.2-.012*h,0);
  return{G,Lf}}
function drawTree(e,f){if(!TREE)TREE=buildTree(e);const V=e.pv,t=OUTF/24,pl=e.pull(f),mv=p=>{const h=Math.max(0,p[1]-3)/8,w=Math.exp(-(((p[0]-V[0])/2.1)**2))*(p[1]>3.4&&p[1]<7.6?1:0);return[p[0]+Math.sin(t*1.1+p[1])*.018*h,p[1]-pl*w+Math.sin(t*1.7+p[0]*2)*.012*h,p[2]]};
  const L1=[];for(const s of TREE.G){const a=pr(mv(s.a)),b=pr(mv(s.b));if(!a||!b||a[3]<1.1||b[3]<1.1)continue;if(Math.max(a[1],b[1])<-1500||Math.min(a[1],b[1])>1400||Math.max(a[0],b[0])<-1100||Math.min(a[0],b[0])>1100)continue;L1.push([a[3]+b[3],s,a,b])}for(const l of TREE.Lf){const q=pr(mv(l.p));if(q&&q[3]>1.1&&Math.abs(q[0])<900&&q[1]>-1300&&q[1]<1200)L1.push([q[3]*2-.1,l,q])}L1.sort((a,b)=>b[0]-a[0]);
  // primero todos los contornos, para que las uniones queden limpias
  g.fillStyle='rgb(12,14,18)';for(const[,s,a,b]of L1){if(!b)continue;const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,ol=Math.max(1.4,s.ra*a[2]*.1),wa=s.ra*a[2]+ol,wb=s.rb*b[2]+ol;g.beginPath();g.moveTo(a[0]+nx*wa,a[1]+ny*wa);g.lineTo(b[0]+nx*wb,b[1]+ny*wb);g.lineTo(b[0]-nx*wb,b[1]-ny*wb);g.lineTo(a[0]-nx*wa,a[1]-ny*wa);g.fill();g.beginPath();g.arc(b[0],b[1],wb,0,7);g.arc(a[0],a[1],wa*.99,0,7);g.fill()}
  for(const[,s,a,b]of L1){if(!b){leaf(a[0],a[1],a[2]*s.s,s.a+Math.sin(t*2.2+s.i)*.22,s.i);continue}const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,wa=s.ra*a[2],wb=s.rb*b[2],fg=clamp((a[3]-7)/26),base=mix(mix([40,35,34],[50,43,40],s.s),[92,122,128],fg*.8);
   const Q=(o1,o2,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(a[0]+nx*wa*o1,a[1]+ny*wa*o1);g.lineTo(b[0]+nx*wb*o1,b[1]+ny*wb*o1);g.lineTo(b[0]+nx*wb*o2,b[1]+ny*wb*o2);g.lineTo(a[0]+nx*wa*o2,a[1]+ny*wa*o2);g.fill()};
   Q(-1,1,rgb(base));g.fillStyle=rgb(base);if(wa<14||s.rb<s.ra*.8){g.beginPath();g.arc(b[0],b[1],wb*.98,0,7);g.fill()}g.beginPath();g.arc(a[0],a[1],wa*.96,0,7);g.fill();const lt=ny<0?1:-1; // luz por arriba/izquierda
   Q(lt*.15,lt*.98,rgb(mix(base,[132,150,150],.34)));Q(-lt*.98,-lt*.45,rgb(mix(base,[4,6,10],.42)));
   if(wa>7){const r=rng(Math.floor(s.s*1e6)),n=Math.min(16,Math.round(wa/5)+3);g.lineCap='round';for(let i=0;i<n;i++){const o=r()*1.8-.9,t0=r()*.7,t1=Math.min(1,t0+.18+r()*.4),w=lerp(wa,wb,.5);g.strokeStyle=i%3?rgb(mix(base,[2,4,8],.66),.85):rgb(mix(base,[170,186,180],.4),.7);g.lineWidth=Math.max(1,w*(.025+r()*.05));g.beginPath();for(let k=0;k<=4;k++){const q=lerp(t0,t1,k/4),oo=(o+Math.sin(q*14+i)*.07)*lerp(wa,wb,q),X=lerp(a[0],b[0],q)+nx*oo,Y=lerp(a[1],b[1],q)+ny*oo;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}if(wa>26&&s.s>.62){const X=lerp(a[0],b[0],.5),Y=lerp(a[1],b[1],.5);for(let k=3;k>0;k--){g.strokeStyle=rgb(mix(base,[2,4,8],.7),.9);g.lineWidth=wa*.05;g.beginPath();g.ellipse(X,Y,wa*.11*k,wa*.2*k,Math.atan2(dy,dx)+1.57,0,7);g.stroke()}}}
   if(Math.abs(dx)>Math.abs(dy)*.9&&wa>3&&s.a[1]>1.2){const up=ny<0?1:-1,r=rng(Math.floor(s.s*9e5));g.fillStyle='rgba(226,238,242,.94)';g.beginPath();const N=8;for(let k=0;k<=N;k++){const q=k/N,w=lerp(wa,wb,q)*up*(1.02+.22*Math.sin(q*3.14)*(.6+r()*.6));g.lineTo(lerp(a[0],b[0],q)+nx*w,lerp(a[1],b[1],q)+ny*w)}for(let k=N;k>=0;k--){const q=k/N,w=lerp(wa,wb,q)*up*(.62-.2*r());g.lineTo(lerp(a[0],b[0],q)+nx*w,lerp(a[1],b[1],q)+ny*w)}g.fill()}}}
function crystal(p,h,tl,w,al,sd){const a=pr([p[0]-w,p[1],p[2]]),b=pr([p[0]+w,p[1],p[2]]),t=pr([p[0]+tl*h,p[1]+h,p[2]]),m=pr([p[0]+w*.15,p[1],p[2]-w]);if(!a||!b||!t||!m)return;const F=(P,c,l)=>{g.fillStyle=rgb(c,l*al);g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};F([a,t,m],[166,220,242],.9);F([m,t,b],[222,246,253],.92);g.strokeStyle=rgb([255,255,255],al);g.lineWidth=Math.max(1.2,.018*a[2]);g.lineJoin='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(t[0],t[1]);g.lineTo(b[0],b[1]);g.moveTo(t[0],t[1]);g.lineTo(m[0],m[1]);g.stroke()}
function rock(p,z,rot,seed,col,al=1){const q=pr(p);if(!q||p[1]<-.2)return;const r=rng(seed),s=Math.min(z*q[2],900),n=7,ps=[];for(let i=0;i<n;i++){const a=i/n*6.283+rot,R=s*(.65+r()*.55);ps.push([q[0]+Math.cos(a)*R,q[1]+Math.sin(a)*R*.85])}const c=col||[150,144,134];g.globalAlpha=al;g.fillStyle=rgb(c);g.beginPath();ps.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();g.strokeStyle=rgb(mix(c,[40,34,28],.45),.8);g.lineWidth=Math.max(1,s*.04);g.stroke();g.fillStyle=rgb(mix(c,[255,250,240],.3));g.beginPath();g.moveTo(...ps[0]);g.lineTo(...ps[1]);g.lineTo(...ps[2]);g.lineTo(q[0],q[1]);g.fill();g.globalAlpha=1}
function circ3(p,n,R,c,gc,k,w,seed){const l=Math.hypot(...n);n=n.map(v=>v/l);let a=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];const u=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],ul=Math.hypot(...u),U=u.map(v=>v/ul),V=[n[1]*U[2]-n[2]*U[1],n[2]*U[0]-n[0]*U[2],n[0]*U[1]-n[1]*U[0]],r=rng(seed),ps=[];
  for(let i=0;i<=56;i++){const t=i/56*6.283,q=R*(1+(i%56?(r()-.5)*.022:0));ps.push([0,1,2].map(j=>p[j]+(U[j]*Math.cos(t)+V[j]*Math.sin(t))*q))}
  line3(ps,gc,w*6,.13*k);line3(ps,gc,w*3.2,.22*k);line3(ps,c,w*(.5+k*.7),k)}
function boltPts(a,b,seed,amp){let ps=[a,b];const r=rng(seed);for(let d=0;d<5;d++){const o=[ps[0]];for(let i=1;i<ps.length;i++){const p=ps[i-1],q=ps[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);const nx=-(q[1]-p[1])/(l||1),ny=(q[0]-p[0])/(l||1),k=(r()-.5)*l*amp;o.push([(p[0]+q[0])/2+nx*k,(p[1]+q[1])/2+ny*k],q)}ps=o}return ps}
function bolt2(a,b,seed,w,al=1,br=2,c=[60,225,255]){const ps=boltPts(a,b,seed,.62),st=(p,w,c,al)=>{g.strokeStyle=rgb(c,al);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
  st(ps,w*5,c,.16*al);st(ps,w*2.4,c,.4*al);st(ps,w,[225,255,255],al);const r=rng(seed+5);for(let i=0;i<br;i++){const p=ps[4+Math.floor(r()*(ps.length-8))],l=Math.hypot(b[0]-a[0],b[1]-a[1])*(.12+r()*.22),an=Math.atan2(b[1]-a[1],b[0]-a[0])+(r()-.5)*2.4;const q=boltPts(p,[p[0]+Math.cos(an)*l,p[1]+Math.sin(an)*l],seed+i*9,.7);st(q,w*1.6,c,.35*al);st(q,w*.5,[210,255,255],al)}}
function bolt3(a,b,seed,s,al,br){const p=pr(a),q=pr(b);if(p&&q)bolt2(p,q,seed,Math.max(2,s*(p[2]+q[2])/2),al,br)}
function aura(F,f,k){if(k<=0)return;const J=F.joints(f),r=rng(bf()*17+3),B=[['hip','neck'],['shA','elA'],['elA','handA'],['shB','elB'],['elB','handB'],['hpA','knA'],['knA','footA'],['hpB','knB'],['knB','footB'],['neck','head']];
  const h=pr(J.mid);if(!h)return;if(k>.5)glow(h[0],h[1],h[2]*1.3,F.acc,.3*(k-.4));const n=Math.round(k*7);
  for(let i=0;i<n;i++){const[a,b]=B[Math.floor(r()*B.length)],p=pr(J[a]),q=pr(J[b]);if(!p||!q)continue;const j=.13*p[2];bolt2([p[0]+(r()-.5)*j,p[1]+(r()-.5)*j],[q[0]+(r()-.5)*j,q[1]+(r()-.5)*j],Math.floor(r()*1e6),.012*p[2],.9,0)}
  if(k>.8)for(let i=0;i<4;i++){const p=pr(J[B[Math.floor(r()*10)][1]]);if(!p)continue;const a=r()*6.28,l=(.3+r()*.7)*p[2];bolt2(p,[p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l],Math.floor(r()*1e6),.014*p[2],.9,1)}}
function flames(F,f,k){if(k<=.02)return;const J=F.joints(f),J2=F.joints(F.past(f,1.5)),ft=pr(J.footA),kn=pr(J.knA);if(!ft||!kn)return;glow(ft[0],ft[1],ft[2]*.95*k,[255,130,20],.5*k);const v=[J2.footA[0]-J.footA[0],J2.footA[1]-J.footA[1]],sp=Math.hypot(...v);
  for(const[c,m]of[[[236,88,18],1],[[255,152,28],.7],[[255,226,90],.4]]){const r=rng(bf()*5+1);for(let i=0;i<15;i++){const t=r()*r(),x=lerp(ft[0],kn[0],t*k),y=lerp(ft[1],kn[1],t*k),s=ft[2],l=(.12+r()*.34)*s*k*m*(1+clamp(sp)),w=.075*s*(1-t*.5)*m*k;let dx=v[0]*1.4+(r()-.5)*.5,dy=-v[1]*1.4-.55;const q=Math.hypot(dx,dy);dx/=q;dy/=q;const ox=(r()-.5)*.1*s,oy=(r()-.5)*.08*s;g.fillStyle=rgb(c,.85);g.beginPath();g.moveTo(x+ox-dy*w,y+oy+dx*w);g.quadraticCurveTo(x+ox+dx*l*.4-dy*w,y+oy+dy*l*.4+dx*w,x+ox+dx*l,y+oy+dy*l);g.quadraticCurveTo(x+ox+dx*l*.4+dy*w,y+oy+dy*l*.4-dx*w,x+ox+dy*w,y+oy-dx*w);g.arc(x+ox,y+oy,w,0,7);g.fill()}}}

/* ---------- ESCENARIOS ---------- */
function voidBG(E){const sky=hex('#ebe4dd'),gd=hex('#aca69b'),dk=hex('#88837a');BG.draw(g,'void',bgQ);
  const pit=Math.asin(clamp(-cam.F[1],-1,1)),hy=pit>1.45?-1e5:-cam.fl*Math.tan(pit)+Math.max(0,cam.pos[1]-2.2)*95*(1-ss(.35,.9,pit));const q=g.createLinearGradient(0,hy-30,0,hy+1500);q.addColorStop(0,rgb(sky,0));q.addColorStop(.035,rgb(mix(sky,gd,.6),.6));q.addColorStop(.1,rgb(gd,.7));q.addColorStop(1,rgb(dk,.72));g.fillStyle=q;g.fillRect(-2400,Math.max(hy-30,-3000),4800,6000)}
const SW=12;
let bgQ=1;
function city(E,f){const wd=E.world&&E.world(f);if(wd){BG.world(g,wd,bgQ);return}const mx=E.mix??(E.storm?1:0);BG.holes=E.holes?E.holes(f):[];BG.hy=E.hy?E.hy(f):null;if(mx<1)BG.draw(g,'day',bgQ);if(mx>0){g.save();g.globalAlpha=mx;BG.draw(g,'dusk',bgQ);g.restore()}if(E.mix!=null)E={...E,storm:mx>.5,lit:mx>.5};if(E.inside&&E.inside(f))return;const I=E.storm?[34,38,50]:[84,90,102],fc=E.storm?[150,160,180]:[226,231,238];
  const near=(p)=>toC(p)[2];
  for(let x=-39.5;x<70;x+=13){const s=(Math.round((x+39.5)/13)&1)?1:-1,z=s*(SW-2.2);if(s*cam.pos[2]>SW-3||(E.holes&&cam.pos[2]>9))continue;const d=near([x,2,z]);if(d<1.2)continue;const fg=clamp((d-7)/70),c=mix(I,fc,fg*.8),al=.95;
    line3([[x,0,z],[x+.02,2.4,z],[x-.01,4.7,z],[x+.06,5.1,z-s*.25],[x+.1,5.3,z-s*.7],[x+.1,5.22,z-s*1.35]],c,.085,al);line3([[x,0,z],[x,.7,z]],c,.17,al);line3([[x+.1,5.22,z-s*1.1],[x+.1,5.14,z-s*1.6]],c,.17,al);
    const a=pr([x+.1,5.1,z-s*1.4]),L=pr([x-1.2,.05,z-s*1.4]),Q=pr([x+1.4,.05,z-s*1.4]);if(E.lit&&a&&L&&Q){glow(a[0],a[1],a[2]*1.5,[255,220,140],.55);const gr=g.createLinearGradient(a[0],a[1],(L[0]+Q[0])/2,L[1]);gr.addColorStop(0,'rgba(255,226,150,.42)');gr.addColorStop(1,'rgba(255,226,150,0)');g.fillStyle=gr;g.beginPath();g.moveTo(a[0]-4,a[1]);g.lineTo(L[0],L[1]);g.lineTo(Q[0],Q[1]);g.lineTo(a[0]+4,a[1]);g.fill()}}
  for(const[x0,x1,h]of[[-30,-24,9],[-19,-14,8.2],[14,20,8.6],[27,31,9.4]]){if(cam.pos[2]>10)continue;const n=18,ps=[];for(let i=0;i<=n;i++){const t=i/n;ps.push([lerp(x0,x1,t),h-Math.sin(t*Math.PI)*1.5+Math.sin(f*.05+x0)*.05,lerp(-SW,SW,t)])}line3(ps.filter(p=>near(p)>1),I,.035,.6)}}

/* ---------- COMPOSICION ---------- */
const paper=(()=>{const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d'),d=x.createImageData(540,960),r=rng(5);for(let i=0;i<d.data.length;i+=4){const v=118+r()*20;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c})();
const BACKFX={burst:1,tree:1,rage:1,branch:1,tunnel:1};
const TOPFX={xray:1};
const DEC={stain:1,crack:1,hole:1,frost:1,wcrack:1};
function world(S,f){camAt(S,f);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);setT(g);const E=S.env(f);E.kind=='void'?voidBG(E):city(E,f);
  if(E.dark){g.fillStyle=rgb([14,10,16],E.dark);g.fillRect(-2600,-3200,5200,6400)}
  const live=S.fx.filter(e=>f>=e.f&&(!E.world||TOPFX[e.t]||e.t=='blink'||E.world(e.f)===E.world(f)));const wn=E.world?E.world(f):null,ow=e=>!E.world||E.world(e.f)===wn;const pz=e=>e.p&&!Array.isArray(e.p)?0:e.p?e.p[2]:0;for(const e of live)if(DEC[e.t]&&ow(e)&&!(E.holes&&((pz(e)>21.5&&cam.pos[2]<11)||(pz(e)<11&&cam.pos[2]>21.5))))FX[e.t](e,f-e.f,f);
  for(const F of S.ch)if(!F.hidden(f)){const h=F.joints(f).hip,ps=[],k=clamp(1-h[1]/5);for(let i=0;i<20;i++){const a=i/20*6.283;ps.push([h[0]+Math.cos(a)*.5*(1.4-k*.4),.005,h[2]+Math.sin(a)*.2])}if(poly(ps)){g.fillStyle=rgb([50,42,34],.2*k);g.fill()}}
  for(const e of live)if(e.back||BACKFX[e.t])FX[e.t](e,f-e.f,f);
  figs(S,f,{});for(const e of live)if(!e.back&&!BACKFX[e.t]&&!DEC[e.t]&&!TOPFX[e.t])FX[e.t](e,f-e.f,f);for(const e of live)if(TOPFX[e.t])FX[e.t](e,f-e.f,f);if(S.over)S.over(f);
  // copos y ceniza en el aire del bosque
  if(wn=='forest'){const t=OUTF/24,r=rng(612);for(let i=0;i<90;i++){const m=(v,n)=>((v%n)+n)%n,X=cam.T[0]+m(r()*14+Math.sin(t*.5+i)*.4-cam.T[0],14)-7,Yy=m(r()*7-t*(.25+r()*.4),7),Z=cam.T[2]+m(r()*14+t*.2-cam.T[2],14)-7,q=pr([X,Yy,Z]);if(!q||q[3]<.8)continue;g.fillStyle=`rgba(222,240,244,${.25+.5*r()})`;g.beginPath();g.arc(q[0],q[1],Math.min(9,(.008+r()*.012)*q[2]),0,7);g.fill()}}}
function figs(S,f,o){const A=[...S.ch].filter(F=>!F.hidden(f)).sort((a,b)=>toC(b.joints(f).hip)[2]-toC(a.joints(f).hip)[2]);
  for(const F of A){const fi=F.fire?F.fire(f):0;if(!o.flat)ghosts(F,f);
    if(!o.noTrail){for(const j of['handA','handB','footB'])if(!(F.armed(f)&&j=='handA'))trail(F,j,f,{seed:j.charCodeAt(4)||3});trail(F,'footA',f,fi>.4?{kind:'fire',dur:7,w:.13,min:.8}:{w:.1});if(F.armed(f)&&(F.sl?F.sl.some(x=>f>x-3.5&&f<x+3.5):1))trail(F,'tip',f,{kind:'blade',dur:4,w:.1,min:1.1})}
    if(!o.flat){const sl=S.slow||0;if(sl>0){drawFig(F,f,{col:F.acc,flat:1,pad:.075,al:.22*sl});drawFig(F,f,{col:[255,255,255],flat:1,pad:.032,al:.95*sl})}drawFig(F,f,{col:mix(F.col,[8,8,16],.72),flat:1,pad:.011,al:1})}
    drawFig(F,f,o);if(!o.flat){if(F.ice){const k=F.ice(f);if(k>0)iceFist(F,f,k)}if(fi)flames(F,f,fi);if(F.el)aura(F,f,F.el(f))}}}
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
  if(e.c=='rd')for(let i=0;i<3;i++){g.strokeStyle=rgb([226,40,56],.85);g.lineWidth=6;g.beginPath();g.ellipse(q[0],q[1],q[2]*(.4+i*.3),q[2]*(.7+i*.5),.3,0,7);g.stroke()}}
function camSpeed(S,f){const o=(q)=>{camAt(S,q,false);return{T:cam.T,F:cam.F,d:cam.d}};const a=o(f),b=o(f+.5);for(const k of S.cam)if(k.cut&&k.f>f&&k.f<=f+.5)return 0;return Math.hypot(a.F[0]-b.F[0],a.F[1]-b.F[1],a.F[2]-b.F[2])*1450+Math.hypot(...a.T.map((v,i)=>v-b.T[i]))*1450/a.d}
function render(S,f){if(!S.map)OUTF=f;const im=S.imp.find(e=>f>=e.f&&f<e.f+e.n);
  if(im){g=main;impact(S,f,{...im,inv:(Math.floor((f-im.f)/(im.each||1))+(im.inv?1:0))%2})}
  else{const v=camSpeed(S,f)*(S.rate&&S.rate<1?S.rate:1),n=v<5?1:clamp(Math.ceil(v/5),2,12);main.setTransform(1,0,0,1,0,0);
    bgQ=n>3?.5:n>1?.7:1;for(let i=0;i<n;i++){g=layer;world(S,f+(n>1?i/n*.38*(S.rate&&S.rate<1?S.rate:1):0));main.globalAlpha=1/(i+1);main.drawImage(layer.canvas,0,0)}main.globalAlpha=1}
  g=main;g.setTransform(1,0,0,1,0,0);
  // tiempo congelado: todo en gris y oscuro. Camara lenta: borde frio
  if(S.gray>0){outc.setTransform(1,0,0,1,0,0);outc.filter=`grayscale(${S.gray}) brightness(${1+.35*S.gray}) contrast(${1+.1*S.gray})`;outc.drawImage(main.canvas,0,0);outc.filter='none';g.drawImage(outc.canvas,0,0)}
  else if(S.slow>0){const q=g.createRadialGradient(W/2,H*.5,420,W/2,H*.5,1150);q.addColorStop(0,'rgba(20,40,70,0)');q.addColorStop(1,`rgba(14,26,52,${.42*S.slow})`);g.fillStyle=q;g.fillRect(0,0,W,H)}
  for(const e of S.fla){const u=f-e.f;if(u>=0&&u<e.d){g.fillStyle=rgb(e.c||[255,255,255],(e.a||.8)*Math.pow(1-u/e.d,1.6));g.fillRect(0,0,W,H)}}
  if(!im){const q=g.createRadialGradient(W/2,H*.5,500,W/2,H*.5,1250);q.addColorStop(0,'rgba(16,20,32,0)');q.addColorStop(1,'rgba(16,20,32,.24)');g.fillStyle=q;g.fillRect(0,0,W,H);g.globalCompositeOperation='overlay';g.globalAlpha=.55;const j=Math.floor(f/2)%4;g.drawImage(paper,-j*13,-j*17,W+80,H+80);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  if(S.hud)S.hud(f);
  const b=S.fade?S.fade(f):0;if(b>0){g.fillStyle=`rgba(0,0,0,${b})`;g.fillRect(0,0,W,H)}}
