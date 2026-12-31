'use strict';
// Rotura de hueso en primerisimo plano: la camara entra en el cuerpo, el hueso llena la pantalla, cruje y los trozos quedan flotando.
// Tipos: 'craneo', 'costillas', 'columna', 'pierna'. Todo es funcion pura del avance hp (0..1) del tramo de rayos X.
const HU=(()=>{
const N=1200,OY=350,NH=1900,INK='#00ff00',cache={};
const cnv=()=>{const c=document.createElement('canvas');c.width=N;c.height=NH;return c.getContext('2d')};
const iv=(c,x0,y0,x1,y1,a='#fff6e0',b='#e6d3ae',d='#9c7d58')=>{const q=c.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,a);q.addColorStop(.5,b);q.addColorStop(1,d);return q};
const shape=(c,f,fill,lw=9)=>{c.beginPath();f(c);c.fillStyle=fill;c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke()};
// tubo de hueso con contorno, sombra y brillo; pts=[[x,y,grosor],...]
const tube=(c,P,dk=0)=>{const M=[];for(let i=1;i<P.length;i++){const a=P[Math.max(0,i-2)],b=P[i-1],d=P[i],e=P[Math.min(P.length-1,i+1)];for(let k=0;k<14;k++){const t=k/14;M.push([0,1,2].map(j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t*t*t)))}}M.push(P[P.length-1]);
  const run=(col,w,ox,oy)=>{c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';for(let i=1;i<M.length;i++){c.lineWidth=Math.max(1,w(M[i][2]));c.beginPath();c.moveTo(M[i-1][0]+ox*M[i-1][2],M[i-1][1]+oy*M[i-1][2]);c.lineTo(M[i][0]+ox*M[i][2],M[i][1]+oy*M[i][2]);c.stroke()}};
  run(INK,w=>w+15,0,0);run(dk?'#5d4a3c':'#a5835c',w=>w,0,0);run(dk?'#7c6650':'#e4cfa8',w=>w*.7,-.06,-.12);if(!dk)run('#fff7e4',w=>w*.24,-.12,-.24)};
const hatch=(c,r,n,x,y,w,h,a=.35)=>{c.strokeStyle=`rgba(70,44,28,${a})`;c.lineCap='round';for(let i=0;i<n;i++){const X=x+r()*w,Y=y+r()*h,l=14+r()*38;c.lineWidth=1.5+r()*2.5;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+l*.5,Y+4,X+l*.9,Y+l*.35);c.stroke()}};
const DRAW={
craneo(c,r){
  shape(c,c=>{c.moveTo(690,735);c.bezierCurveTo(700,790,712,860,700,925);c.bezierCurveTo(690,975,640,985,590,990);c.bezierCurveTo(500,1010,420,1045,345,1035);c.bezierCurveTo(290,1028,292,985,305,945);c.lineTo(318,893);c.lineTo(480,893);c.bezierCurveTo(560,880,600,840,610,790);c.lineTo(622,730);c.closePath()},iv(c,300,880,690,1040));
  hatch(c,r,26,560,900,110,70);
  shape(c,c=>{c.moveTo(352,470);c.bezierCurveTo(328,440,322,420,334,396);c.bezierCurveTo(330,250,450,120,640,118);c.bezierCurveTo(850,116,985,262,982,450);c.bezierCurveTo(980,560,925,650,850,690);c.bezierCurveTo(800,716,752,722,718,730);c.bezierCurveTo(712,772,682,790,660,768);c.bezierCurveTo(646,742,622,716,604,696);c.bezierCurveTo(560,700,528,716,508,740);c.bezierCurveTo(500,770,494,790,484,806);c.lineTo(322,806);c.bezierCurveTo(306,776,300,742,296,716);c.bezierCurveTo(318,690,336,660,336,626);c.bezierCurveTo(322,612,306,596,300,580);c.bezierCurveTo(316,540,340,508,352,470);c.closePath()},iv(c,420,130,900,760));
  c.save();c.beginPath();c.arc(680,420,330,0,7);c.clip();c.fillStyle='rgba(120,84,54,.28)';c.beginPath();c.ellipse(860,560,230,180,-.6,0,7);c.fill();c.restore();
  c.fillStyle='rgba(255,252,240,.75)';c.beginPath();c.ellipse(560,220,130,46,-.35,0,7);c.fill();
  c.strokeStyle='rgba(80,52,34,.55)';c.lineWidth=4;c.beginPath();c.moveTo(700,122);for(let i=1;i<=16;i++)c.lineTo(700+i*7+(i%2?9:-9),122+i*27);c.stroke();c.beginPath();c.moveTo(812,554);for(let i=1;i<=12;i++)c.lineTo(812+i*12,554-i*8+(i%2?9:-9));c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(500,330);c.bezierCurveTo(590,250,760,270,820,420);c.stroke();
  shape(c,c=>c.ellipse(446,545,84,76,-.12,0,7),'#120a0c',12);c.fillStyle='rgba(120,20,24,.55)';c.beginPath();c.ellipse(462,562,48,40,0,0,7);c.fill();
  shape(c,c=>{c.moveTo(336,628);c.bezierCurveTo(360,640,372,680,350,712);c.bezierCurveTo(330,722,312,718,300,714);c.closePath()},'#120a0c',9);
  shape(c,c=>{c.moveTo(430,640);c.bezierCurveTo(520,650,600,640,690,652);c.lineTo(692,690);c.bezierCurveTo(610,684,540,700,452,700);c.closePath()},iv(c,430,640,440,700),8);
  shape(c,c=>c.ellipse(712,700,17,20,0,0,7),'#120a0c',6);
  for(let i=0;i<8;i++){const w=i<3?19:25,x=[322,342,362,383,405,428,453,478][i]-8;shape(c,c=>c.roundRect(x,800,w-1,44,8),iv(c,x,800,x,844,'#fffdf2','#f3e8cc','#c8b083'),5);shape(c,c=>c.roundRect(x+3,852,w-1,44,8),iv(c,x,850,x,896,'#f3e8cc','#fffaf0','#c8b083'),5)}
  hatch(c,r,40,800,470,140,170);hatch(c,r,18,540,700,70,40)},
costillas(c,r){const X=600,rib=(i,s,fr)=>{const y=150+i*98,w=[215,300,352,380,390,378,340][i],e=i>5?.45:1;if(!fr)tube(c,[[X+s*34,y,30],[X+s*w*.55,y-46,30],[X+s*w*.95,y+20,32],[X+s*w,y+96,30]],1);else tube(c,i<6?[[X+s*w*.97,y+30,32],[X+s*w,y+104,34],[X+s*w*.78,y+184,34],[X+s*w*.42,y+186-i*4,32],[X+s*46,y+128-i*7,30]]:[[X+s*w*.97,y+30,32],[X+s*w,y+104,32],[X+s*w*.74,y+160,22]])};
  for(let i=0;i<7;i++)for(const s of[-1,1])rib(i,s,0);
  for(let i=-5;i<18;i++){const y=60+i*86;shape(c,c=>c.roundRect(X-48,y,96,62,16),iv(c,X-48,y,X+48,y+62,'#cdb48c','#9f8260','#5c4634'),8);shape(c,c=>c.roundRect(X-40,y+62,80,24,9),'#54708a',6)}
  for(let i=6;i>=0;i--)for(const s of[-1,1])rib(i,s,1);
  shape(c,c=>{c.moveTo(X-62,130);c.lineTo(X+62,130);c.lineTo(X+50,240);c.bezierCurveTo(X+44,420,X+58,560,X+44,660);c.lineTo(X,740);c.lineTo(X-44,660);c.bezierCurveTo(X-58,560,X-44,420,X-50,240);c.closePath()},iv(c,X-60,130,X+70,700));hatch(c,r,26,X-8,200,40,430)},
columna(c,r){const n=17,at=t=>{const y=-360+t*1920,q=(y-40)/1120*4.4-.5;return[600+96*Math.sin(q),y,Math.cos(q)*-.34]};
  for(let i=0;i<n;i++){const[x,y,a]=at((i+.5)/n);c.save();c.translate(x,y);c.rotate(a);shape(c,c=>{c.moveTo(80,-26);c.bezierCurveTo(170,-34,240,10,318,62);c.bezierCurveTo(330,92,300,104,276,94);c.bezierCurveTo(210,66,150,50,84,34);c.closePath()},iv(c,80,-30,300,100,'#e9d6b2','#b8976c','#6e5239'),9);shape(c,c=>{c.moveTo(56,-40);c.bezierCurveTo(110,-88,146,-66,138,-26);c.lineTo(134,22);c.lineTo(66,34);c.closePath()},iv(c,60,-70,130,30),8);c.restore()}
  for(let i=0;i<=n;i++){const[x,y,a]=at(i/n);c.save();c.translate(x,y);c.rotate(a);shape(c,c=>c.roundRect(-104,-19,204,38,18),iv(c,0,-19,0,19,'#a9c8dc','#6f97b4','#3d5a74'),8);c.restore()}
  for(let i=0;i<n;i++){const[x,y,a]=at((i+.5)/n);c.save();c.translate(x,y);c.rotate(a);shape(c,c=>{c.moveTo(-112,-44);c.bezierCurveTo(-40,-34,40,-34,106,-44);c.bezierCurveTo(88,-12,88,12,106,44);c.bezierCurveTo(40,34,-40,34,-112,44);c.bezierCurveTo(-90,12,-90,-12,-112,-44)},iv(c,-100,-40,110,44),10);c.fillStyle='rgba(255,252,240,.8)';c.beginPath();c.ellipse(-44,-14,34,8,0,0,7);c.fill();hatch(c,r,8,20,-14,50,28,.45);c.restore()}},
pierna(c,r){tube(c,[[640,-60,120],[620,120,96],[600,330,84],[592,560,82],[600,800,88],[618,1010,104],[640,1260,130]]);tube(c,[[470,-40,56],[462,240,42],[470,600,38],[474,900,44],[478,1240,62]]);hatch(c,r,60,600,60,50,1080,.4)}};
const IMP={craneo:[350,640],costillas:[285,560],columna:[500,600],pierna:[540,600]};
const get=(kind,seed)=>{const id=kind+seed;if(cache[id])return cache[id];const r=rng(seed+7),a=cnv();a.translate(0,OY);DRAW[kind](a,r);// revelado: el dibujo pasa a placa de rayos X (borde del hueso claro, interior translucido, huecos negros)
  {const D=a.getImageData(0,0,N,NH),d=D.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const R=d[i],G=d[i+1],B=d[i+2],k=Math.min(1,Math.max(0,(G-Math.max(R,B)-12)/200)),Lm=(R*.3+B*.35+(k>0?Math.max(R,B):G)*.35)/255,t=Math.pow(Math.max(0,(Lm-.1)/.9),1.45);d[i]=lerp(lerp(3,150,t),206,k);d[i+1]=lerp(lerp(8,196,t),234,k);d[i+2]=lerp(lerp(16,226,t),250,k);d[i+3]*=lerp(lerp(.9,.86,t),.92,k)}a.putImageData(D,0,0)}
  const gl=cnv();gl.filter='blur(22px)';gl.drawImage(a.canvas,0,0);gl.filter='none';
  const b=cnv();b.drawImage(a.canvas,0,0);b.globalCompositeOperation='source-in';b.fillStyle='#2f5f82';b.fillRect(0,0,N,NH);
  // trozos: Voronoi mas fino cerca del golpe
  const I=IMP[kind],P=[];for(let i=0;i<66;i++){const an=r()*6.283,R=i<40?30+430*Math.pow(r(),1.35):0;P.push(i<40?[I[0]+Math.cos(an)*R,I[1]+Math.sin(an)*R]:[r()*N,r()*NH-OY])}
  const SH=P.map((p,i)=>{let q=[[0,-OY],[N,-OY],[N,NH-OY],[0,NH-OY]];P.forEach((o,j)=>{if(i==j)return;const nx=o[0]-p[0],ny=o[1]-p[1],m=(o[0]*o[0]+o[1]*o[1]-p[0]*p[0]-p[1]*p[1])/2,D=v=>v[0]*nx+v[1]*ny-m,out=[];for(let k=0;k<q.length;k++){const u=q[k],v=q[(k+1)%q.length],du=D(u),dv=D(v);if(du<=0)out.push(u);if(du*dv<0){const t=du/(du-dv);out.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t])}}q=out});const dx=p[0]-I[0],dy=p[1]-I[1],d=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx)+(r()-.5)*.7;return{q,p,d,ux:Math.cos(an),uy:Math.sin(an),w:r()-.5,z:r(),v:.6+r()*.8}}).filter(s=>s.q.length>2).sort((a,b)=>b.d-a.d);
  return cache[id]={img:a.canvas,glow:gl.canvas,dark:b.canvas,SH,I}};
const L=cnv();
// avance real desde cada crujido: salida violenta y despues deriva lenta (camara lenta)
const fly=t=>t<=0?0:(1-Math.exp(-t*11))*.7+t*.3;
const chip=(x,y,z,ro,i,sq)=>{g.save();g.translate(x,y);g.rotate(ro);g.scale(1,.35+.65*Math.abs(sq));g.beginPath();const n=5+i%3;for(let k=0;k<n;k++){const a=k/n*6.283,q=z*(.55+.6*h1(i*7+k));k?g.lineTo(Math.cos(a)*q*1.35,Math.sin(a)*q):g.moveTo(Math.cos(a)*q*1.35,Math.sin(a)*q)}g.closePath();g.fillStyle=sq>0?(i%3?'rgba(150,196,224,.82)':'rgba(206,234,250,.92)'):'rgba(70,116,148,.8)';g.fill();g.lineWidth=Math.max(1.2,z*.1);g.strokeStyle='rgba(226,245,255,.95)';g.stroke();g.restore()};
return{get,L,fly,chip,N,NH,OY,INK}})();
// B1 y B2: momentos de los dos crujidos dentro del tramo (0..1)
const HB1=.3,HB2=.56;
FX.xray=(e,u,f)=>{const S=e.S,hp=S.hp||0;if(hp<=0||Math.abs(f-e.f)>1.2)return;const dur=e.dur||2.7,t=hp*dur,t1=(hp-HB1)*dur,t2=(hp-HB2)*dur,kind=e.kind||(e.skull?'craneo':'costillas'),V=e.V,A=e.A,hit=pr(e.p)||[0,0,300],ap=pr(A.joints(f).mid)||[-300,0,300],vp=pr(V.joints(f).mid)||[300,0,300],sd=e.lado||(ap[0]<=vp[0]?1:-1),q=HU.get(kind,e.seed||1),N=HU.N,NH=HU.NH,OY=HU.OY,KZ={craneo:1,costillas:1.2,columna:1.05,pierna:1}[kind];
  // la camara entra: el cuerpo crece desde el punto del golpe hasta llenar la pantalla
  const inn=ss(.015,.13,hp),out=ss(.94,1,hp),al=ss(.035,.1,hp)*(1-out),zz=Math.exp(lerp(Math.log(.12),0,EASE.out(inn)))*(1+.13*ss(.13,HB1,hp)+(t1>0?.1*(1-Math.exp(-t1*9)):0)+(t2>0?.1*(1-Math.exp(-t2*9)):0)+.05*hp)*(1-.45*out),sh=(t1>0?Math.exp(-t1*8):0)+(t2>0?1.3*Math.exp(-t2*7):0),n=bf(),cx=lerp(hit[0],0,EASE.out(inn))+(h1(n*3.1)-.5)*70*sh,cy=lerp(hit[1],-10,EASE.out(inn))+(h1(n*5.7)-.5)*70*sh;
  g.save();const bg=g.createRadialGradient(0,-10,80,0,-10,1150);bg.addColorStop(0,rgb([9,20,32],.99*al));bg.addColorStop(1,rgb([1,3,7],al));g.fillStyle=bg;g.fillRect(-2600,-3200,5200,6400);
  // lineas de zoom al entrar
  if(inn<1||sh>.05){const k=Math.max(inn>0&&inn<1?Math.sin(inn*Math.PI):0,Math.min(1,sh)),r=rng(n+3);g.strokeStyle=`rgba(225,238,255,${.5*k})`;for(let i=0;i<46;i++){const a=r()*6.283,R=520+r()*260;g.lineWidth=2+r()*7;g.beginPath();g.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R*1.25);g.lineTo(cx+Math.cos(a)*(R+500+r()*500),cy+Math.sin(a)*(R+500+r()*500)*1.25);g.stroke()}}
  g.globalAlpha=al;g.translate(cx,cy);g.rotate((e.rot||0)*D2R);g.scale(zz*sd*.98*KZ,zz*.98*KZ);const c0=N/2;g.translate(-(kind=='costillas'?570:c0),-c0);
  // silueta del cuerpo con contorno de su color
  const bend=t1>0?.03*(1-Math.exp(-t1*8)):0,sil=()=>{g.beginPath();if(kind=='craneo'){g.arc(655,560,545,0,7)}else if(kind=='pierna')g.roundRect(290,-900,620,3000,300);else g.roundRect(70,-250,1060,2400,460)};
  const nk=(w,c,y=940)=>{g.lineCap='butt';g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(790,y);g.quadraticCurveTo(820,1300,900,2100);g.stroke()};if(kind=='craneo'){nk(350,'rgba(120,180,215,.12)');nk(318,'rgba(150,205,235,.5)')}
  sil();g.lineWidth=46;g.strokeStyle='rgba(120,180,215,.1)';g.stroke();g.lineWidth=16;g.strokeStyle='rgba(150,205,235,.5)';g.stroke();const sg=g.createRadialGradient(q.I[0]+200,q.I[1],60,600,600,760);sg.addColorStop(0,rgb(mix([9,20,31],V.col,.05)));sg.addColorStop(1,rgb(mix([24,46,64],V.col,.1)));g.fillStyle=sg;g.fill();
  if(kind=='craneo'){g.save();g.beginPath();g.rect(-3000,-3000,8000,8000);g.arc(655,560,552,0,7,true);g.clip('evenodd');nk(302,rgb(mix([24,46,64],V.col,.1)));g.restore()}
  // brillo rojo por dentro en cada crujido
  const fl=(t1>0?Math.exp(-t1*5):0)+(t2>0?Math.exp(-t2*4):0);{const rg=g.createRadialGradient(q.I[0],q.I[1],10,q.I[0],q.I[1],520);rg.addColorStop(0,`rgba(190,230,255,${Math.min(.8,.1+.6*fl)*ss(.2,.3,hp)})`);rg.addColorStop(1,'rgba(120,190,240,0)');g.fillStyle=rg;g.fillRect(-300,-300,1800,1800)}
  // hueso: entero hasta el primer crujido; luego trozos
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=al*(t1>0?.5*Math.exp(-t1*2.2):.5);g.drawImage(q.glow,0,-OY);g.restore();const C=HU.L;const F1=HU.fly(t1),F2=HU.fly(t2);
  if(t1<=0)g.drawImage(q.img,0,-OY);else for(const s of q.SH){const k1=Math.exp(-Math.pow(s.d/150,1.6)),k2=Math.exp(-Math.pow(s.d/330,1.7)),k3=Math.max(0,1-s.d/700);let D=F1*(150*k1+7*k3)*s.v+F2*(205*k2+16*k3)*s.v,dx=s.ux*D+F1*26*k1+F2*60*k2,dy=s.uy*D+F2*F2*18*k2,ro=s.w*(F1*1.1*k1+F2*2.1*k2);
     // la columna y la pierna se doblan por el golpe
     if(kind=='columna'||kind=='pierna'){const b=(F1*.05+F2*.13)*(s.p[1]<q.I[1]?1:-1),yy=s.p[1]-q.I[1],xx=s.p[0]-q.I[0];dx+=-Math.sin(b)*yy+F2*30*(1-Math.min(1,Math.abs(yy)/600));dy+=Math.sin(b)*xx-(s.p[1]<q.I[1]?1:-1)*F2*24;ro+=b;if(e.parte&&t2>0)dy-=(s.p[1]<q.I[1]?1:-1)*(95*F2+230*ss(.1,1.25,t2))}
     const z=1+(s.z-.35)*.5*(F1*k1+F2*k2),cl=()=>{g.beginPath();s.q.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath()};
     const put=(im,ox,oy)=>{g.save();g.translate(s.p[0]+dx+ox,s.p[1]+dy+oy);g.rotate(ro);g.scale(z,z);g.translate(-s.p[0],-s.p[1]);cl();g.clip();g.drawImage(im,0,-OY);g.restore()};
     const th=Math.min(15,D*.22+2);if(th>3)for(const o of[1,.5])put(q.dark,th*o*sd,th*o);
     // grietas solo sobre el hueso
     const w=Math.min(9,(k1*9+k3*4)*Math.min(1,t1*7)+(t2>0?k2*4:0));C.setTransform(1,0,0,1,0,OY);
     if(w>1.2){const bx=s.q.map(v=>v[0]),by=s.q.map(v=>v[1]),x0=Math.max(0,Math.min(...bx)-2|0),y0=Math.max(-OY,Math.floor(Math.min(...by)-2)),ww=Math.min(N,Math.max(...bx)+3|0)-x0,hh=Math.min(NH-OY,Math.floor(Math.max(...by)+3))-y0;if(ww<2||hh<2)continue;C.globalCompositeOperation='source-over';C.clearRect(x0,y0,ww,hh);C.drawImage(q.img,x0,y0+OY,ww,hh,x0,y0,ww,hh);C.globalCompositeOperation='source-atop';C.lineJoin='round';for(const[co,lw]of[['#e4f5ff',w*2.1],['#01040a',w]]){C.strokeStyle=co;C.lineWidth=lw;C.beginPath();s.q.forEach((v,i)=>i?C.lineTo(v[0],v[1]):C.moveTo(v[0],v[1]));C.closePath();C.stroke()}
       g.save();g.translate(s.p[0]+dx,s.p[1]+dy);g.rotate(ro);g.scale(z,z);g.translate(-s.p[0],-s.p[1]);cl();g.clip();g.drawImage(C.canvas,x0,y0+OY,ww,hh,x0,y0,ww,hh);g.restore()}else put(q.img,0,0)}
  // mandibulas que se cierran sobre el hueso
  if(e.mand){const ab=lerp(.62,.17,EASE.in2(ss(.1,HB1,hp)))-(t1>0?.05*(1-Math.exp(-t1*14)):0)-(t2>0?.09*(1-Math.exp(-t2*14)):0)+(t2>.5?(t2-.5)*.05:0),X=q.I[0]-820,Y=q.I[1];g.lineJoin='round';for(const m of[-1,1]){g.save();g.translate(X,Y);g.scale(1,m);g.rotate(ab);const L1=[[-500,70],[0,34],[420,40],[800,34],[1010,58],[1060,120],[980,190],[600,236],[200,300],[-500,380]],D=[];for(let i=0;i<9;i++)D.push([150+i*98,i==7?215:i%2?104:132,i==7?58:42]);for(const[x,l,w]of D){g.beginPath();g.moveTo(x-w,46);g.quadraticCurveTo(x-w*.2,-l*.4,x+w*.35,-l);g.quadraticCurveTo(x+w*.7,-l*.3,x+w,46);g.closePath();g.fillStyle='rgba(206,234,250,.93)';g.fill();g.strokeStyle='#04101a';g.lineWidth=7;g.stroke();g.beginPath();g.moveTo(x-w*.2,30);g.lineTo(x+w*.25,-l*.6);g.strokeStyle='rgba(90,140,172,.8)';g.lineWidth=8;g.stroke()}g.beginPath();L1.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle='rgba(74,124,156,.95)';g.fill();g.strokeStyle='rgba(206,234,250,.95)';g.lineWidth=16;g.stroke();g.beginPath();g.moveTo(-400,220);g.lineTo(300,170);g.lineTo(900,120);g.strokeStyle='rgba(150,196,222,.55)';g.lineWidth=26;g.stroke();g.restore()}}
  // punio, pie o suelo que rompe
  else{const go=lerp(-420,-60,EASE.in2(ss(.13,HB1,hp)))+(t1>0?70*(1-Math.exp(-t1*14)):0)+(t2>0?210*(1-Math.exp(-t2*14)):0)-(t2>.5?(t2-.5)*50:0),X=q.I[0]-150+go,Y=q.I[1];g.lineCap='round';g.lineJoin='round';const li=(w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(X-1300,Y+(e.sub??240));g.lineTo(X-300,Y+60);g.lineTo(X,Y);g.stroke()};li(290,'rgba(120,180,215,.1)');li(246,'rgba(160,212,240,.6)');li(228,rgb(mix([20,42,60],A.col,.22)));
   {const an=Math.atan2(-60,300),bo=(x0,y0,x1,y1,w)=>{for(const[c,m]of[['rgba(214,238,252,.95)',1],['rgba(96,146,178,.95)',.62],['rgba(150,196,222,.6)',.22]]){g.lineWidth=w*m;g.strokeStyle=c;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}};g.save();g.translate(X,Y);g.rotate(an);bo(-1200,-34,-150,-34,50);bo(-1200,44,-150,40,38);for(let k=0;k<4;k++){const y=-66+k*44;bo(-128,y*.62,-34,y,30);bo(2,y,44-Math.abs(k-1.5)*10,y,34)}g.restore()}
   if(fl>.05){g.fillStyle=`rgba(225,244,255,${Math.min(.85,fl*.8)})`;const r=rng(n+9);g.beginPath();for(let i=0;i<26;i++){const a=i/26*6.283,R=(i%2?70:230+r()*260)*Math.min(1.25,fl);g.lineTo(q.I[0]-40+Math.cos(a)*R,Y+Math.sin(a)*R)}g.fill()}}
  // particulas: astillas, polvo de hueso y unas pocas muy cerca de la camara
  const r=rng((e.seed||1)*13+5);for(const[tt,nn,sp]of[[t1,46,1],[t2,84,1.5]]){const F=HU.fly(tt);for(let i=0;i<nn;i++){const a=r()*6.283,R=(120+r()*620)*sp,z=i%9==0?26+r()*24:6+r()*15,w=r()*6.283,vs=(r()-.5)*2;if(tt<=0)continue;const x=q.I[0]+Math.cos(a)*R*F+90*F,y=q.I[1]+Math.sin(a)*R*F*1.15+26*tt*tt;HU.chip(x,y,z,w+vs*(F*3+tt*.5),i+sp*50|0,Math.cos(w+tt*(1.2+Math.abs(vs)*2)+F*5))}
    for(let i=0;i<nn*2;i++){const a=r()*6.283,R=(60+r()*760)*sp,z=1.5+r()*4;if(tt<=0)continue;g.fillStyle=`rgba(196,228,247,${.8*Math.exp(-tt*.45)})`;g.beginPath();g.arc(q.I[0]+Math.cos(a)*R*F,q.I[1]+Math.sin(a)*R*F*1.1+14*tt*tt,z,0,7);g.fill()}
    if(tt>0){const k=Math.exp(-tt*1.5);for(let i=0;i<9;i++){const a=i/9*6.283+sp,R=300*sp*F;const x=q.I[0]+Math.cos(a)*R,y=q.I[1]+Math.sin(a)*R,z=90+190*F,d=g.createRadialGradient(x,y,0,x,y,z);d.addColorStop(0,`rgba(150,200,230,${.2*k})`);d.addColorStop(1,'rgba(150,200,230,0)');g.fillStyle=d;g.fillRect(x-z,y-z,z*2,z*2)}
      }}
  g.restore();
  // trozos desenfocados junto al objetivo
  if(t1>0){g.save();g.globalAlpha=al*.8;g.filter='blur(7px)';for(let i=0;i<7;i++){const tt=i<2?t1:t2;if(tt<=0)continue;const F=HU.fly(tt),a=h1(i+e.f)*6.283,R=(380+h1(i*3+1)*420)*(.35+F);HU.chip(cx+Math.cos(a)*R,cy+Math.sin(a)*R*1.3+40*tt*tt,58+h1(i*5)*50,a+tt*.8,i+11,Math.cos(a*3+tt*1.7))}g.restore()}
  // fogonazo de un fotograma en cada crujido
  for(const tt of[t1,t2])if(tt>=0&&tt<.05){g.fillStyle=`rgba(205,235,255,${tt<.03?.6:.3})`;g.fillRect(-2600,-3200,5200,6400)}
  // placa: grano, barrido de luz y bordes negros
  {const r=rng(n*7+1);g.save();g.globalAlpha=al;for(let i=0;i<700;i++){g.fillStyle=i%2?'rgba(190,225,245,.07)':'rgba(0,0,0,.2)';const z=1.5+r()*3.5;g.fillRect((r()-.5)*W*1.1,(r()-.5)*H*1.1,z,z)}const y=-H*.55+H*1.1*((hp*1.6)%1),b=g.createLinearGradient(0,y-150,0,y+150);b.addColorStop(0,'rgba(140,205,240,0)');b.addColorStop(.5,'rgba(140,205,240,.07)');b.addColorStop(1,'rgba(140,205,240,0)');g.fillStyle=b;g.fillRect(-W,y-150,W*2,300);const v=g.createRadialGradient(0,0,430,0,0,1130);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,2,5,.88)');g.fillStyle=v;g.fillRect(-2600,-3200,5200,6400);g.restore()}
};
