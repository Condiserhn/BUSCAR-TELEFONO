'use strict';
// Vestuario sobre el monigote: capucha, mascara, chaleco, fajin, faldon, brazales y espinilleras. Todo sigue al esqueleto 3D.
// F.traje: 'alakram' (oro y negro, aguijon) o 'zero' (azul y negro, cristal de hielo). Otro personaje: aniade su paleta a TRAJES.
const TRAJES={
alakram:{tela:'#2b2024',tela2:'#463238',color:'#f2b01e',luz:'#ffd75e',sombra:'#b36f0c',piel:'#d01f38',ojo:'#fff6e0',brillo:[255,150,40]},
zero:{tela:'#141d33',tela2:'#2b4066',color:'#2f86e6',luz:'#79bdff',sombra:'#1a4d96',piel:'#a9cdea',ojo:'#e8fbff',brillo:[90,220,255]}};
const TINTA='#0c0d14';
const TR=(()=>{
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(p,...m)=>p.map((v,i)=>m.reduce((s,[u,k])=>s+u[i]*k,v));
const base=(F,f,J)=>{const s=F.state(f),h=s.h*D2R,up=nrm(sub(J.neck,J.hip)),c=nrm(sub(cam.pos,J.mid)),inv=Math.cos(s.rot*D2R)<0?-1:1;let fw=[Math.cos(h)*inv,0,Math.sin(h)*inv];fw=nrm(add(fw,[up,-dot(fw,up)]));const rt=crs(up,fw);return{s,up,c,fw,rt,C:TRAJES[F.traje]||{}}};
const path=(o,cl)=>{g.beginPath();o.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(cl)g.closePath()};
// centro del tronco a la altura u (0 cadera, 1 cuello), curvado como el cuerpo
const axis=(J,u)=>{const m=J.mid.map((v,i)=>v*2-(J.hip[i]+J.neck[i])/2);return[0,1,2].map(i=>(1-u)*(1-u)*J.hip[i]+2*u*(1-u)*m[i]+u*u*J.neck[i])};
const aW=u=>u<.12?.112+u*.12:u<.8?lerp(.126,.186,(u-.12)/.68):lerp(.186,.15,(u-.8)/.24),bW=u=>.098+.018*Math.sin(u*3);
const sil=(J,B,u0,u1,ex=0)=>{const cr=nrm(crs(B.up,B.c)),k=Math.abs(dot(B.rt,cr)),L1=[],R1=[];for(let i=0;i<=10;i++){const u=lerp(u0,u1,i/10),p=axis(J,u),w=Math.hypot(aW(u)*k,bW(u)*Math.sqrt(Math.max(0,1-k*k)))+ex,a=pr(add(p,[cr,w])),b=pr(add(p,[cr,-w]));if(!a||!b)return null;L1.push(a);R1.unshift(b)}return[...L1,...R1]};
// panel pegado al tronco: entre alturas y angulos (0 = pecho). fa/fb admiten funcion de u
const patch=(J,B,u0,u1,fa,fb,n=6)=>{const vc=Math.atan2(dot(B.c,B.rt),dot(B.c,B.fw)),A=[],Q=[];let vis=0;const at=(u,a)=>{let d=a*D2R-vc;d=Math.atan2(Math.sin(d),Math.cos(d));const e=clamp(d,-1.5,1.5);if(Math.abs(d)<1.45)vis++;const t=e+vc,p=axis(J,u);return pr(add(p,[B.rt,Math.sin(t)*aW(u)*1.02],[B.fw,Math.cos(t)*bW(u)*1.02]))};
  for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n),x=typeof fa=='function'?fa(u):fa,y=typeof fb=='function'?fb(u):fb;A.push(at(u,x));Q.unshift(at(u,y))}const o=[...A,...Q];return vis&&o.every(Boolean)?o:null};
const fillP=(o,c,lw,s,ink=TINTA)=>{if(!o)return;path(o,1);g.fillStyle=c;g.fill();if(lw){g.strokeStyle=ink;g.lineWidth=lw*s;g.stroke()}};
const seg=(a,b,t0,t1,w,c,s)=>{g.lineCap='butt';g.strokeStyle=c;g.lineWidth=w*s;g.beginPath();g.moveTo(lerp(a[0],b[0],t0),lerp(a[1],b[1],t0));g.lineTo(lerp(a[0],b[0],t1),lerp(a[1],b[1],t1));g.stroke();g.lineCap='round'};
const cuff=(a,b,t0,t1,w,s,C,rows)=>{const d=.012/Math.max(.05,Math.hypot(a[0]-b[0],a[1]-b[1])/s);seg(a,b,t0-d,t1+d,w+.026,TINTA,s);seg(a,b,t0,t1,w,C.color,s);
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,sg=nx>0||(nx==0&&ny<0)?1:-1,off=(k)=>[[a[0]+nx*k*s*sg,a[1]+ny*k*s*sg],[b[0]+nx*k*s*sg,b[1]+ny*k*s*sg]];let q=off(-w*.33);seg(q[0],q[1],t0,t1,w*.34,C.sombra,s);q=off(w*.27);seg(q[0],q[1],t0+.03,t1-.03,w*.16,C.luz,s);for(let i=1;i<rows;i++){const t=lerp(t0,t1,i/rows);seg(a,b,t-d*.55,t+d*.55,w,TINTA,s)}};
return{U:{sub,dot,nrm,crs,add,path,axis,fillP,seg,cuff},base,
silueta(F,f,J,pts,col,pad){const B=base(F,f,J),o=sil(J,B,0,1.03,.004+pad);if(o){path(o,1);g.fillStyle=col;g.fill()}},
pierna(F,f,J,p,n,fire){const C=TRAJES[F.traje],s=p['kn'+n][2],k=1-clamp(fire*1.4),W=L.w;const H=p['hp'+n],K=p['kn'+n],A=p['an'+n],T=p['foot'+n];g.save();const a0=g.globalAlpha;
  const line=(q,w,c)=>{g.strokeStyle=c;g.lineWidth=w*s;path(q);g.stroke()};g.globalAlpha=a0*(n=='A'?Math.max(k,0):1);if(g.globalAlpha>.02){line([H,K,A,T],W*1.03,C.tela);const nx=.034*s;line([[H[0]-nx,H[1]],[K[0]-nx,K[1]],[A[0]-nx,A[1]]],W*.16,C.tela2);cuff(K,A,.2,.93,W*1.12,s,C,F.traje=='zero'?4:2);
   if(F.traje=='zero'){g.fillStyle=TINTA;g.beginPath();g.arc(K[0],K[1],.098*s,0,7);g.fill();g.fillStyle=C.color;g.beginPath();g.arc(K[0],K[1],.084*s,0,7);g.fill();g.fillStyle=C.luz;g.beginPath();g.ellipse(K[0]+.02*s,K[1]-.025*s,.04*s,.022*s,.4,0,7);g.fill()}
   else{const dx=A[0]-K[0],dy=A[1]-K[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;g.fillStyle=C.color;g.strokeStyle=TINTA;g.lineWidth=.014*s;g.beginPath();g.moveTo(K[0]-ux*.05*s,K[1]-uy*.05*s);g.lineTo(K[0]+ux*.1*s-uy*.088*s,K[1]+uy*.1*s+ux*.088*s);g.lineTo(K[0]+ux*.1*s+uy*.088*s,K[1]+uy*.1*s-ux*.088*s);g.closePath();g.fill();g.stroke()}}g.restore()},
brazo(F,f,J,p,n){const C=TRAJES[F.traje],E=p['el'+n],H=p['hand'+n],Q=p['sh'+n],s=E[2];g.save();g.strokeStyle=C.piel;g.lineWidth=L.w*.92*s;path([Q,E,H]);g.stroke();{const l=Math.hypot(E[0]-Q[0],E[1]-Q[1])/s;if(l>.06){const m=[lerp(Q[0],E[0],.62),lerp(Q[1],E[1],.62)];g.strokeStyle='rgba(20,10,20,.18)';g.lineWidth=L.w*.28*s;path([[m[0]+.03*s,m[1]+.03*s],[E[0]+.03*s,E[1]+.02*s]]);g.stroke()}}if(F.traje=='zero')cuff(Q,E,.62,.78,L.w*.98,s,{color:C.tela2,sombra:C.tela,luz:C.tela2},1);seg(E,H,.12,.86,L.w*1.08+.026,TINTA,s);seg(E,H,.14,.84,L.w*1.08,C.tela,s);cuff(E,H,.24,.72,L.w*.72,s,C,F.traje=='zero'?3:2);TR.hombrera(F,p,n);g.restore()},
hombrera(F,p,n){const C=TRAJES[F.traje],E=p['el'+n],Q=p['sh'+n],s=Q[2];g.save();{const dx=E[0]-Q[0],dy=E[1]-Q[1],l=Math.hypot(dx,dy)||1,ux=l>.05*s?dx/l:0,uy=l>.05*s?dy/l:1,P=(a,b)=>[Q[0]+(ux*a-uy*b)*s,Q[1]+(uy*a+ux*b)*s],o=F.traje=='zero'?[P(-.09,-.085),P(-.09,.085),P(.1,.112),P(.135,0),P(.1,-.112)]:[P(-.085,-.1),P(-.085,.1),P(.05,.128),P(.17,0),P(.05,-.128)];fillP(o,C.color,.024,s);fillP([P(-.06,-.07),P(-.06,.07),P(-.02,.08),P(-.02,-.08)],C.luz,0,s);g.strokeStyle=C.sombra;g.lineWidth=.014*s;path([P(.035,-.1),P(.07,0),P(.035,.1)]);g.stroke()}g.restore()},
de_frente(F,f,J){const B=base(F,f,J);return Math.abs(dot(B.fw,B.c))>.5},
torso(F,f,J,p){const B=base(F,f,J),C=B.C,s=p.mid[2],Z=F.traje=='zero';g.save();fillP(sil(J,B,-.02,1.03),C.tela,.026,s);
  for(const m of[1,-1])for(const bk of[0,1]){const an=(a)=>m*(bk?180-a:a),P=(u0,u1,a,b,c=C.color)=>patch(J,B,u0,u1,typeof a=='function'?u=>an(a(u)):an(a),typeof b=='function'?u=>an(b(u)):an(b));
    if(Z){const o=P(.17,1.02,u=>lerp(8,40,(u-.17)/.85),86);fillP(o,C.color,.02,s);if(o){g.save();path(o,1);g.clip();g.strokeStyle=C.sombra;g.lineWidth=.009*s;for(let i=-6;i<16;i++)for(const d of[-1,1]){const q=[];for(let k=0;k<=5;k++){const a=k*18,u=.17+i*.1+d*a*.0062;const t=patch(J,B,u,u+.001,an(a),an(a),1);if(t)q.push(t[0])}if(q.length>1){path(q);g.stroke()}}g.restore();const e=P(.17,1.02,u=>lerp(8,40,(u-.17)/.85),u=>lerp(8,40,(u-.17)/.85)+9);fillP(e,C.luz,0,s)}}
    else for(const[u0,u1,a,b]of[[.8,1.02,30,88],[.52,.76,24,88],[.16,.48,16,50]]){const o=P(u0,u1,a,b);fillP(o,C.color,.018,s);const h=P(u1-.055,u1-.02,a+5,b-6);fillP(h,C.luz,0,s);const d=P(u0+.01,u0+.05,a+2,b-2);fillP(d,C.sombra,0,s)}}
  g.restore()},
fajin(F,f,J,p){const B=base(F,f,J),C=B.C,s=p.mid[2],Z=F.traje=='zero';g.save();
  const w=sil(J,B,-.03,.15,.008);fillP(w,Z?C.color:C.tela2,.022,s);for(const u of Z?[.03,.09]:[.06]){const q=sil(J,B,u-.008,u+.008,.004);fillP(q,Z?C.sombra:C.color,0,s)}
  const vf=dot(B.fw,B.c);if(vf>.05){const q=pr(add(axis(J,.06),[B.fw,.12]));if(q){const k=clamp(vf*1.6),r=.062*s;g.translate(q[0],q[1]);const up=[p.neck[0]-p.hip[0],p.neck[1]-p.hip[1]];g.rotate(Math.atan2(up[1],up[0])+Math.PI/2);g.scale(Math.max(.3,k),1);g.lineJoin='round';g.strokeStyle=TINTA;
     if(Z){g.fillStyle='#dff6ff';g.lineWidth=.014*s;g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;g.lineTo(Math.sin(a)*r*1.15,-Math.cos(a)*r*1.35)}g.closePath();g.fill();g.stroke();g.strokeStyle=C.color;g.lineWidth=.008*s;g.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;g.moveTo(Math.sin(a)*r,-Math.cos(a)*r);g.lineTo(-Math.sin(a)*r,Math.cos(a)*r)}g.stroke()}
     else{g.fillStyle='#c81e30';g.lineWidth=.014*s;g.beginPath();g.arc(0,0,r*1.15,0,7);g.fill();g.stroke();g.strokeStyle=C.luz;g.lineWidth=.017*s;g.beginPath();g.arc(-r*.08,r*.1,r*.55,2.4,6.0);g.stroke();g.fillStyle=C.luz;g.beginPath();g.moveTo(r*.68,r*.28);g.lineTo(r*.2,-r*.12);g.lineTo(r*.62,-r*.3);g.fill()}}}
  g.restore()},
// faldon: cuelga por la gravedad y se retrasa con el movimiento
faldon(F,f,J,p,cara){const B=base(F,f,J),C=B.C,s=p.hip[2],Z=F.traje=='zero';for(const sd of[1,-1]){const v=dot(B.fw,B.c)*sd;if((v>-.12)!==!!cara)continue;const o=F.joints(F.past(f,2.2)).hip,vel=sub(J.hip,o).map(x=>clamp(x*.55,-.2,.2)),dn=nrm(add([0,-1,0],[B.up,-.7])),len=(Z?.4:.36)*(sd<0?.85:1),A=[],Q=[],cN=Math.sin(OUTF*.21+sd)*.012;
   for(let i=0;i<=6;i++){const t=i/6,c=add(axis(J,0),[B.fw,sd*(.1+.05*t)],[dn,len*t],[vel,-t*t*1.3]);c[1]=Math.max(.05,c[1]);const w=(Z?.078:.082)+.012*t,k=i==6?(Z?.55:.86):1,a=pr(add(c,[B.rt,w*k],[B.fw,cN*t*3])),b=pr(add(c,[B.rt,-w*k],[B.fw,-cN*t*3]));if(!a||!b)return;A.push(a);Q.unshift(b)}
   const O=[...A,...Q];fillP(O,sd>0?C.color:C.sombra,.024,s);g.save();path(O,1);g.clip();const md=A.map((a,i)=>[(a[0]+Q[6-i][0])/2,(a[1]+Q[6-i][1])/2]);if(Z){g.strokeStyle=C.sombra;g.lineWidth=.009*s;for(let i=-3;i<9;i++)for(const d of[0,1]){const j=clamp(i,0,6),k=clamp(i+2,0,6),a=d?A[j]:Q[6-j],b=d?Q[6-k]:A[k];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}else{g.strokeStyle=C.sombra;g.lineWidth=.03*s;path(Q);g.stroke();g.strokeStyle=C.luz;g.lineWidth=.012*s;path(md);g.stroke()}g.restore()}},
cabeza(F,f,J,p){const B=base(F,f,J),C=B.C,s=p.head[2],R=L.head,Z=F.traje=='zero',up=nrm(sub(J.head,J.neck)),c=nrm(sub(cam.pos,J.head));let fw=nrm(add(B.fw,[up,-dot(B.fw,up)]));const vis=dot(fw,c);fw=vis<-.42?fw:nrm(fw.map((v,i)=>v*.7+c[i]*.5));const rt=crs(up,fw),pt=(a,b)=>{let n=[0,1,2].map(i=>fw[i]*Math.cos(a)*Math.cos(b)+rt[i]*Math.sin(a)*Math.cos(b)+up[i]*Math.sin(b));const d=dot(n,c);if(d<.02)n=nrm(add(n,[c,-d+.02]));return pr(add(J.head,[n,R*1.005]))},poly2=(e)=>{const o=e.map(q=>pt(...q));return o.every(Boolean)?o:null},H=p.head;
  g.save();g.lineJoin='round';const gr=g.createRadialGradient(H[0]-R*.35*s,H[1]-R*.45*s,R*.1*s,H[0],H[1],R*s);gr.addColorStop(0,C.tela2);gr.addColorStop(1,C.tela);g.fillStyle=gr;g.beginPath();g.arc(H[0],H[1],R*s,0,7);g.fill();
  if(vis>-.42){g.beginPath();g.arc(H[0],H[1],R*s,0,7);g.clip();const xs=[];for(let i=-9;i<=9;i++)xs.push(i/9);
   // costuras de la capucha
   g.strokeStyle=Z?C.color:C.tela2;g.lineWidth=.014*s;for(const a of Z?[-.55,0,.55]:[0]){const o=[];for(let b=.62;b<1.5;b+=.12)o.push(pt(a,b));if(o.every(Boolean)){path(o);g.stroke()}}
   // franja de los ojos
   fillP(poly2([...xs.map(x=>[x*1.12,.36+.16*Math.abs(x)-.05]),...xs.slice().reverse().map(x=>[x*1.12,-.12])]),C.piel,.02,s);
   const fire=F.fire?F.fire(f):0,el=F.el?clamp(F.el(f)):0,pw=Z?el:fire;for(const m of[-1,1]){const o=poly2([[m*.14,.1],[m*.62,.3],[m*.66,.12],[m*.4,.02]]);if(o){if(pw>.15){const e=pt(m*.4,.14);glow(e[0],e[1],.16*s,C.brillo,.75*pw)}fillP(o,C.ojo,.016,s)}}
   // mascara
   const top=x=>.0+.2*Math.exp(-Math.pow(x/.2,2))-.02*Math.abs(x),bot=x=>-1.18+.42*x*x;const M=poly2([...xs.map(x=>[x*1.22,top(x)]),...xs.slice().reverse().map(x=>[x*1.22,bot(x)])]);fillP(M,C.color,.024,s);if(M){g.save();path(M,1);g.clip();
     fillP(poly2([...xs.map(x=>[x*1.22,bot(x)+.24]),...xs.slice().reverse().map(x=>[x*1.22,bot(x)-.1])]),C.sombra,0,s);fillP(poly2([[-.1,.14],[.1,.14],[.06,-.12],[-.06,-.12]]),C.luz,0,s);g.strokeStyle=TINTA;g.lineCap='round';
     if(Z){g.lineWidth=.017*s;for(const m of[-1,1])for(const b of[-.16,-.32,-.72,-.86]){const o=[pt(m*.62,b),pt(m*(b<-.5?.3:.86),b+.02)];if(o.every(Boolean)){path(o);g.stroke()}}}
     else{g.lineWidth=.02*s;for(const m of[-1,1]){const o=[[.98,-.06],[.74,-.28],[.7,-.58],[.46,-.92]].map(([a,b])=>pt(m*a,b));if(o.every(Boolean)){path(o);g.stroke()}fillP(poly2([[m*.13,-.05],[m*.21,-.12],[m*.1,-.2]]),TINTA,0,s)}}
     g.restore()}}
  g.restore()}}})();
