// Escenarios pintados: texturas hechas a brocha (aguada + trazo de tinta) sobre geometria WebGL con la misma camara.
'use strict';
const BG=(()=>{
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
let x,r; // contexto y azar actuales
const rr=(a,b)=>a+(b-a)*r();
// pincelada seca: haz de cerdas
function brush(X,Y,an,len,w,c,al){const n=Math.max(3,w/2.2|0),ca=Math.cos(an),sa=Math.sin(an),bend=(r()-.5)*len*.12;x.lineCap='round';for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*w,a=r()*len*.22,b=len*(1-r()*.28);x.strokeStyle=rgb(mix(c,[255,250,235],(r()-.5)*.12+.03),al*(.35+r()*.65));x.lineWidth=w/n*(1+r()*1.1);x.beginPath();x.moveTo(X+ca*a-sa*o,Y+sa*a+ca*o);x.quadraticCurveTo(X+ca*len/2-sa*(o+bend),Y+sa*len/2+ca*(o+bend),X+ca*b-sa*o,Y+sa*b+ca*o);x.stroke()}}
function wash(X,Y,R,c,al,sq=1){x.save();x.translate(X,Y);x.scale(1,sq);const q=x.createRadialGradient(0,0,R*.1,0,0,R);q.addColorStop(0,rgb(c,al));q.addColorStop(.75,rgb(c,al*.7));q.addColorStop(.93,rgb(c,al*.95));q.addColorStop(1,rgb(c,0));x.fillStyle=q;x.fillRect(-R,-R,2*R,2*R);x.restore()}
// linea de tinta temblorosa, grosor variable, dos pasadas
function ink(ps,c,w=2.2,al=.75,passes=2){for(let k=0;k<passes;k++)for(let i=1;i<ps.length;i++){const[a,b]=ps[i-1],[p,q]=ps[i],l=Math.hypot(p-a,q-b),n=Math.max(2,l/26|0);let px=a+rr(-1.5,1.5),py=b+rr(-1.5,1.5);for(let j=1;j<=n;j++){const t=j/n,nx=lerp(a,p,t)+rr(-1.5,1.5),ny=lerp(b,q,t)+rr(-1.5,1.5);if(r()>.06){x.strokeStyle=rgb(c,al*(k?.45:1)*(.55+r()*.45));x.lineWidth=w*(.5+r()*.8)*(k?.6:1);x.lineCap='round';x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke()}px=nx;py=ny}}}
const quad=(a,b,c,d,j=2)=>[[a+rr(-j,j),b+rr(-j,j)],[c+rr(-j,j),b+rr(-j,j)],[c+rr(-j,j),d+rr(-j,j)],[a+rr(-j,j),d+rr(-j,j)]];
const fillp=(ps,c,al=1)=>{x.fillStyle=rgb(c,al);x.beginPath();ps.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill()};
const cl=ps=>[...ps,ps[0]];
function crackT(X,Y,l,an,c,w=2.4,d=0){let a=an;const ps=[[X,Y]];const n=5+r()*4|0;for(let i=0;i<n;i++){a+=rr(-.75,.75);X+=Math.cos(a)*l/n;Y+=Math.sin(a)*l/n;ps.push([X,Y]);if(d<2&&r()<.35)crackT(X,Y,l*.45,a+(r()<.5?-1:1)*rr(.5,1.1),c,w*.65,d+1)}ink(ps,c,w,.8,1)}
function surface(w,h,base,n,o={}){x.fillStyle=rgb(base);x.fillRect(0,0,w,h);for(let i=0;i<n*.12;i++)wash(r()*w,r()*h,rr(.04,.2)*Math.max(w,h),mix(base,r()<.5?[255,244,214]:[120,92,56],rr(.1,.3)),rr(.12,.32),rr(.5,1.1));
  for(let i=0;i<n;i++){const c=mix(base,r()<.55?[255,243,212]:[112,84,50],rr(.05,o.k||.24));brush(r()*w,r()*h,(o.an??0)+rr(-.35,.35)+(o.x&&r()<.4?1.57:0),rr(60,280)*(o.s||1),rr(12,54)*(o.s||1),c,rr(.1,.34))}}
const PX=80,TOPM=2.4;
const PD={day:{w:[212,187,138],ink:[106,80,46],dark:[156,127,82]},dusk:{w:[158,133,92],ink:[66,50,32],dark:[98,78,52],lit:1}};
const VAR=[];{const q=rng(312);for(let i=0;i<9;i++)VAR.push({w:7+q()*5,h:9.5+q()*12.5,shop:q()<.65,seed:900+i*17})}
function facade(v,P){r=rng(v.seed);const w=v.w*PX|0,h=(v.h+TOPM)*PX|0,g0=TOPM*PX;const c=mkc(w,h);x=c;const base=mix(P.w,r()<.5?[236,214,168]:[150,122,84],rr(0,.26));surface(w,h,base,230,{x:1});const m=v.w,I=P.ink;
  // aguada: base clara por el polvo, arriba mas tostado
  let q=x.createLinearGradient(0,g0,0,h);q.addColorStop(0,rgb(P.dark,.26));q.addColorStop(.5,rgb(P.dark,0));q.addColorStop(1,'rgba(255,243,212,.22)');x.fillStyle=q;x.fillRect(0,0,w,h);
  const Y=y=>h-y*PX,X=a=>a*PX;
  // ladrillo suelto
  for(let k=0;k<16;k++){const bx=r()*w,by=g0+r()*(h-g0-250);for(let i=0;i<4+r()*9;i++){const xx=bx+(r()*5|0)*30+((i%2)*15),yy=by+(r()*5|0)*14;ink(cl(quad(xx,yy,xx+28,yy+12,1)),I,1.1,.4,1);if(r()<.4)fillp(quad(xx,yy,xx+28,yy+12,1),P.dark,.2)}}
  // cornisa e impostas
  const band=(y,t,out)=>{for(let i=0;i<w;i+=50)brush(i-20,Y(y)+t/2,0,95,t,mix(base,[255,246,220],.32),.75);brush(0,Y(y)+t+5,0,w,9,P.dark,.6);ink([[0,Y(y)],[w,Y(y)]],I,2.6,.8);ink([[0,Y(y)+t],[w,Y(y)+t]],I,2,.65)};
  band(v.h-.05,30);for(let i=8;i<w;i+=30){fillp(quad(i,Y(v.h-.45),i+15,Y(v.h-.72)),mix(base,P.dark,.6),.9);ink(cl(quad(i,Y(v.h-.45),i+15,Y(v.h-.72))),I,1.3,.6,1)}
  const n=Math.floor(m/2.05),fl=Math.floor((v.h-4.9)/2.75),mg=(m-n*2)/2,arch=r()<.35,sill=mix(base,[255,247,224],.45);
  for(let j=0;j<fl;j++){const y0=4.15+j*2.75;if(r()<.35)band(y0-.55,12);
    for(let i=0;i<n;i++){const a=X(mg+i*2+.48),b=X(mg+i*2+1.52),t=Y(y0+1.62),d=Y(y0),lit=P.lit&&r()<.3,broken=r()<.13,wc=lit?[255,205,112]:mix(P.dark,[60,44,28],rr(.05,.4));
      // sombra del marco, hueco, brillo
      fillp(quad(a-9,t-10,b+9,d+3,3),mix(base,P.dark,.4),.8);const Q=quad(a,t,b,d,3);fillp(Q,wc,.96);if(arch){x.fillStyle=rgb(wc,.96);x.beginPath();x.ellipse((a+b)/2,t+1,(b-a)/2,20,0,Math.PI,0);x.fill()}
      if(lit){const q=x.createRadialGradient((a+b)/2,(t+d)/2,20,(a+b)/2,(t+d)/2,150);q.addColorStop(0,'rgba(255,214,120,.42)');q.addColorStop(.5,'rgba(255,214,120,.13)');q.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=q;x.fillRect((a+b)/2-150,(t+d)/2-150,300,300)}
      for(let k=0;k<7;k++)brush(rr(a+3,b-32),rr(t+8,d-6),-.7+rr(-.2,.2),rr(16,44),rr(6,15),lit?[255,238,180]:mix(wc,[230,214,180],.45),.33);brush(a+3,t+9,0,b-a-4,15,mix(wc,[40,28,16],.5),.55);
      if(r()<.3){const cc=mix(base,[255,250,235],.35);brush(a+9,t+4,1.57,(d-t)*rr(.4,.85),15,cc,.6);brush(b-9,t+4,1.57,(d-t)*rr(.4,.85),15,cc,.6)}
      ink(cl(Q),I,2.6,.9);ink([[(a+b)/2,t],[(a+b)/2,d]],I,1.8,.75,1);ink([[a,(t+d)/2],[b,(t+d)/2]],I,2.1,.8,1);
      if(broken){for(let k=0;k<5;k++)ink([[(a+b)/2,(t+d)/2],[rr(a,b),r()<.5?t:d]],[245,236,214],1.2,.7,1)}
      fillp(quad(a-13,d+2,b+13,d+15,2),sill,.95);ink(cl(quad(a-13,d+2,b+13,d+15,2)),I,1.9,.8,1);brush(a-10,d+22,0,b-a+22,12,P.dark,.45);
      if(r()<.12){fillp(quad(a+12,d-30,b-14,d+12,2),mix(base,[240,232,210],.5));ink(cl(quad(a+12,d-30,b-14,d+12,2)),I,1.8,.8,1);for(let k=0;k<4;k++)ink([[a+18,d-24+k*8],[b-20,d-24+k*8]],I,1.1,.6,1)}}}
  band(3.75,20);
  // planta baja
  const doorX=v.shop?m*.72:mg+2*(r()*n|0)+.4;
  if(v.shop){const a=X(.45),b=X(m*.66),t=Y(2.65),d=Y(.55),gl=P.lit?[226,178,98]:mix(P.dark,[90,70,46],.25);fillp(quad(a,t,b,d,3),gl);for(let i=0;i<16;i++)brush(rr(a,b-90),rr(t+20,d-20),-.8,rr(50,130),rr(10,34),mix(gl,[245,232,200],.55),.26);ink(cl(quad(a,t,b,d,3)),I,3,.9);const k=3;for(let i=1;i<k;i++)ink([[lerp(a,b,i/k),t],[lerp(a,b,i/k),d]],I,2.4,.85);
    fillp(quad(a-8,d,b+8,Y(.05),2),mix(base,P.dark,.45),.7);ink(cl(quad(a-8,d,b+8,Y(.05),2)),I,2,.7,1);
    const ns=8,ty=Y(3.45),by=Y(2.5);for(let i=0;i<ns;i++){const p=lerp(a-10,b+10,i/ns),q2=lerp(a-10,b+10,(i+1)/ns);fillp([[lerp(p,(a+b)/2,.06),ty],[lerp(q2,(a+b)/2,.06),ty],[q2,by],[(p+q2)/2,by+13],[p,by]],i%2?mix(base,[255,246,220],.5):mix(base,P.dark,.62),.96);ink([[lerp(p,(a+b)/2,.06),ty],[p,by],[(p+q2)/2,by+13],[q2,by]],I,1.9,.75,1)}ink([[a-8,ty],[b+8,ty]],I,2.4,.8);brush(a,by+24,0,b-a,22,[50,36,22],.35)}
  else for(let i=0;i<n;i++)if(Math.abs(mg+i*2+.4-doorX)>.5){const a=X(mg+i*2+.45),b=X(mg+i*2+1.55),Q=quad(a,Y(2.75),b,Y(.95),3);fillp(Q,mix(P.dark,[60,44,28],.3));brush(a+6,Y(2.2),-.7,60,30,[220,204,170],.3);ink(cl(Q),I,2.4,.85);ink([[(a+b)/2,Y(2.75)],[(a+b)/2,Y(.95)]],I,1.8,.7,1)}
  {const a=X(doorX),b=X(doorX+1.15),Q=quad(a,Y(2.65),b,Y(0),2);fillp(quad(a-10,Y(2.8),b+10,Y(0),2),mix(base,[255,246,220],.25));fillp(Q,mix(P.dark,[74,50,30],.42));for(let i=0;i<9;i++)brush(rr(a+4,b-10),Y(2.5),1.57,190,9,mix(P.dark,[50,34,20],.5),.4);ink(cl(Q),I,2.8,.9);ink(cl(quad(a+16,Y(2.4),b-16,Y(1.45),2)),I,1.7,.7,1)}
  // chorretones, grietas, manchas
  for(let i=0;i<13;i++)brush(r()*w,g0+rr(0,h*.6),1.57+rr(-.04,.04),rr(110,420),rr(8,30),P.dark,rr(.1,.24));for(let i=0;i<5;i++)crackT(r()*w,rr(g0,h-150),rr(130,330),rr(.6,2.6),I,2.3);for(let i=0;i<90;i++){x.fillStyle=rgb(I,rr(.15,.5));x.beginPath();x.arc(r()*w,r()*h,rr(.6,2.6),0,7);x.fill()}
  ink([[3,g0],[3,h]],I,3.4,.85);ink([[w-3,g0],[w-3,h]],I,3.4,.85);brush(w-20,g0,1.57,h-g0,34,P.dark,.4);
  // azotea: recorte irregular + chimeneas y deposito
  x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.beginPath();x.moveTo(-5,-5);x.lineTo(-5,g0);let yy=g0;for(let i=0;i<=w+20;i+=rr(14,60)){yy=g0+(r()<.12?rr(6,34):rr(-3,4));x.lineTo(i,yy)}x.lineTo(w+5,-5);x.fill();x.restore();
  const roof=(a,b,t)=>{const Q=quad(a,t,b,g0+6,2);fillp(Q,mix(base,P.dark,.35));for(let i=0;i<4;i++)brush(rr(a,b-10),t+3,1.57,g0-t,10,mix(base,[255,246,220],.3),.4);ink(cl(Q),I,2.6,.85)};for(let i=0;i<2+r()*2;i++){const a=rr(20,w-100);roof(a,a+rr(26,64),g0-rr(34,112))}
  if(r()<.5){const a=rr(40,w-170);for(const k of[8,54,100])ink([[a+k,g0],[a+k,g0-60]],I,4,.9);roof(a,a+108,g0-165);x.save();x.globalCompositeOperation='destination-out';x.fillRect(a+13,g0-56,82,54);x.restore();ink([[a+8,g0-58],[a+100,g0-4]],I,2.4,.8);ink([[a+100,g0-58],[a+8,g0-4]],I,2.4,.8);ink([[a-6,g0-165],[a+54,g0-188],[a+114,g0-165]],I,3,.9)}
  if(r()<.6){const a=rr(30,w-30);ink([[a,g0],[a,g0-150]],I,2.6,.9);for(let i=0;i<4;i++)ink([[a-26+i*4,g0-140+i*17],[a+26-i*4,g0-140+i*17]],I,1.8,.8,1)}
  return c.canvas}
function wallTex(P){r=rng(5);const c=mkc(720,1280);x=c;surface(720,1280,mix(P.w,P.dark,.38),190,{x:1});for(let i=0;i<9;i++)crackT(r()*720,r()*1200,rr(100,300),rr(.5,2.6),P.ink,2.2);for(let i=0;i<10;i++)brush(r()*720,r()*600,1.57,rr(200,600),rr(10,40),P.dark,.2);for(let j=0;j<4;j++)if(r()<.8){const a=rr(80,560),t=130+j*270,Q=quad(a,t,a+78,t+120,3);fillp(Q,mix(P.dark,[60,44,28],.3));ink(cl(Q),P.ink,2.4,.85);ink([[a+39,t],[a+39,t+120]],P.ink,1.6,.7,1)}ink(cl(quad(4,4,716,1276,2)),P.ink,3.2,.8);return c.canvas}
const GP=64,GX=48;
function roadTex(P){r=rng(41);const w=GX*GP,h=24*GP;const c=mkc(w,h);x=c;const base=P.lit?[170,146,104]:[226,206,160];surface(w,h,base,900,{k:.2,s:1.3});const I=P.ink,Z=z=>(z+12)*GP;
  // rodadas y parches
  for(let i=0;i<70;i++)brush(r()*w,Z(rr(-8.5,8.5)),rr(-.08,.08),rr(300,900),rr(30,90),mix(base,r()<.5?[255,244,214]:P.dark,.35),rr(.08,.2));
  for(const s of[-1,1]){for(let i=0;i<w;i+=95){brush(i-20,Z(s*5.5),0,150,9,[250,240,212],i%310<190?.55:.05)}const a=Math.min(Z(s*9.4),Z(s*12)),b=Math.max(Z(s*9.4),Z(s*12));for(let i=0;i<120;i++)brush(r()*w,rr(a,b),rr(-.2,.2),rr(60,220),rr(16,46),mix(base,[255,246,222],rr(.1,.42)),.35);
    brush(0,Z(s*9.35),0,w,13,P.dark,.75);ink([[0,Z(s*9.4)],[w,Z(s*9.4)]],I,3,.8);ink([[0,Z(s*9.7)],[w,Z(s*9.7)]],I,1.9,.6);for(let i=0;i<w;i+=150+rr(-6,6))ink([[i,a],[i+rr(-5,5),b]],I,1.6,.5,1);ink([[0,Z(s*10.9)],[w,Z(s*10.9)]],I,1.5,.45,1)}
  for(let i=0;i<34;i++)crackT(r()*w,Z(rr(-9,9)),rr(120,520),r()*6.28,I,2.6);for(let i=0;i<150;i++){const a=r()*w,b=r()*h,s=rr(3,12);fillp([[a,b-s],[a+s,b-s*.2],[a+s*.6,b+s*.7],[a-s*.7,b+s*.6],[a-s,b-s*.3]],mix(base,[255,246,222],.35));ink(cl([[a,b-s],[a+s,b-s*.2],[a+s*.6,b+s*.7],[a-s*.7,b+s*.6],[a-s,b-s*.3]]),I,1.2,.6,1)}
  for(let i=0;i<3;i++){const a=rr(200,w-200),b=Z(rr(-7,7));x.fillStyle=rgb(P.dark,.7);x.beginPath();x.arc(a,b,30,0,7);x.fill();for(const q of[30,22]){const ps=[];for(let k=0;k<=20;k++)ps.push([a+Math.cos(k*.314)*q,b+Math.sin(k*.314)*q]);ink(ps,I,2,.75,1)}}
  for(let i=0;i<500;i++){x.fillStyle=rgb(r()<.5?I:[255,248,226],rr(.12,.4));x.beginPath();x.arc(r()*w,r()*h,rr(.6,2.8),0,7);x.fill()}return c.canvas}
function voidTex(){r=rng(8);const c=mkc(2048,2048);x=c;for(let i=0;i<520;i++){const k=r()<.5;brush(r()*2048,r()*2048,rr(-.16,.16),rr(140,560),rr(20,86),k?[224,218,208]:[122,115,105],rr(.05,.17))}for(let i=0;i<46;i++)wash(r()*2048,r()*2048,rr(60,260),r()<.5?[226,220,210]:[118,111,101],rr(.06,.15),.7);for(let i=0;i<20;i++)crackT(r()*2048,r()*2048,rr(80,300),r()*6.28,[92,85,76],2);for(let i=0;i<340;i++){x.fillStyle=rgb([84,78,70],rr(.15,.45));x.beginPath();x.arc(r()*2048,r()*2048,rr(.8,3.4),0,7);x.fill()}return c.canvas}
const PW=4096,PH=1536; // panorama: elevacion tan() de -.12 a 2.1
function pano(kind){r=rng(kind=='dusk'?19:23);const c=mkc(PW,PH);x=c;const Y=t=>PH*(1-(t+.12)/2.22),S={day:[[249,241,222],[240,226,194]],dusk:[[217,200,160],[104,93,86]],void:[[236,229,221],[228,220,210]]}[kind];
  const q=x.createLinearGradient(0,Y(0),0,0);q.addColorStop(0,rgb(S[0]));q.addColorStop(kind=='dusk'?.45:1,rgb(S[1]));if(kind=='dusk')q.addColorStop(1,'rgb(82,73,70)');x.fillStyle=q;x.fillRect(0,0,PW,PH);
  const at=y=>mix(S[0],S[1],clamp((Y(0)-y)/Y(0)*(kind=='dusk'?2:1)));
  for(let i=0;i<(kind=='void'?520:900);i++){const y=r()*PH,b=at(y);brush(r()*PW,y,rr(-.3,.18),rr(120,620),rr(24,110),mix(b,r()<.6?[255,250,236]:kind=='void'?[196,186,174]:[170,146,108],rr(.08,.3)),rr(.08,.24))}
  // nubes: racimos de aguadas con borde
  const soft=(X,Y,R,c,al,sq)=>{x.save();x.translate(X,Y);x.scale(1,sq);const q=x.createRadialGradient(0,0,0,0,0,R);q.addColorStop(0,rgb(c,al));q.addColorStop(.55,rgb(c,al*.8));q.addColorStop(.85,rgb(c,al*.25));q.addColorStop(1,rgb(c,0));x.fillStyle=q;x.fillRect(-R,-R,2*R,2*R);x.restore()};
  const cloud=(X,Yc,s,c1,c2,al)=>{const N=11,B=[];for(let i=0;i<N;i++){const t=i/(N-1)-.5;B.push([X+t*s*3.4+rr(-.2,.2)*s,Yc-(.25-t*t)*s*1.5*rr(.6,1.2),s*rr(.35,.62)*(1.1-Math.abs(t))])}for(const[a,b,R]of B)soft(a,b+R*.3,R*1.35,c2,al,.72);for(const[a,b,R]of B){soft(a,b,R*1.2,c1,al,.72);for(let k=0;k<3;k++)brush(a+rr(-.7,.2)*R,b+rr(-.5,.4)*R,rr(-.35,.25),R*rr(.6,1.2),R*rr(.12,.3),r()<.5?c1:c2,al*.5)}};
  if(kind=='day')for(let i=0;i<46;i++)cloud(r()*PW,Y(rr(.28,1.8)),rr(50,190),[255,250,236],[226,208,170],rr(.16,.36));
  if(kind=='dusk'){for(let i=0;i<150;i++){const t=Math.pow(r(),.8);cloud(r()*PW,Y(lerp(1.95,.3,t)),rr(80,250)*(1.15-t*.5),mix([128,114,102],[196,176,138],t),mix([62,54,54],[134,116,92],t),rr(.25,.5))}for(let i=0;i<150;i++)brush(r()*PW,Y(rr(.35,1.9)),rr(-.25,.25),rr(160,520),rr(10,38),r()<.5?[170,152,126]:[66,58,58],rr(.12,.3))}
  if(kind!='void'){ // ciudad lejana en capas
    for(const[lay,c0,al,hh]of[[0,.22,.75,.62],[1,.42,.85,.42],[2,.62,.9,.27]]){let X=-30;while(X<PW){const w=rr(26,92),dir=Math.min(Math.abs(X/PW-.25),Math.abs(X/PW-.75)),h=rr(.05,hh)*(dir<.06?1:.55),c1=mix(S[0],kind=='dusk'?[116,94,66]:[188,162,116],c0*rr(.7,1.1)),t=Y(h);fillp(quad(X,t,X+w,Y(-.02),1),c1,al);if(r()<.3)fillp([[X+w*.3,t],[X+w*.5,t-rr(14,60)],[X+w*.7,t]],c1,al);for(let i=0;i<4;i++)brush(X+rr(0,w*.7),t+4,1.57,rr(30,Y(0)-t+20),rr(6,14),mix(c1,[255,248,228],.35),.3);const I=mix(c1,[90,68,42],.4);if(lay)ink([[X,Y(0)],[X,t],[X+w,t],[X+w,Y(0)]],I,1.4,.5,1);if(lay)for(let a=t+12;a<Y(.02);a+=15)for(let b=X+7;b<X+w-7;b+=13)if(r()<.55){const L=kind=='dusk'&&r()<.16;x.fillStyle=L?'rgba(255,212,124,.8)':rgb(I,.32);x.fillRect(b,a,5,7)}X+=w*rr(.6,1.15)}
      const z=x.createLinearGradient(0,Y(.28),0,Y(-.02));z.addColorStop(0,rgb(S[0],0));z.addColorStop(1,rgb(S[0],.6));x.fillStyle=z;x.fillRect(0,Y(.28),PW,Y(-.02)-Y(.28))}}
  return c.canvas}
function carTex(P){r=rng(66);const c=mkc(640,512);x=c;const I=P.ink,b=mix(P.w,P.dark,.35),g1=mix(P.dark,[60,46,32],.45);
  const body=[[18,196],[26,132],[120,112],[196,42],[392,38],[478,112],[606,126],[624,196]];fillp(body,b);x.save();x.beginPath();body.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.clip();for(let i=0;i<60;i++)brush(rr(0,600),rr(40,196),rr(-.1,.1),rr(60,200),rr(10,30),mix(b,r()<.5?[255,246,220]:[90,70,44],.35),.3);brush(0,186,0,640,30,[60,44,28],.5);x.restore();
  const w1=[[142,112],[204,56],[288,54],[288,112]],w2=[[302,112],[302,54],[384,52],[446,112]];for(const w of[w1,w2]){fillp(w,g1);brush(w[0][0]+40,104,-.8,60,24,[236,222,190],.4);ink(cl(w),I,2.6,.9)}ink(cl(body),I,3.6,.95);ink([[294,54],[298,190]],I,2,.7,1);ink([[30,150],[616,146]],I,1.7,.5,1);
  for(const a of[128,500]){x.fillStyle=rgb([52,40,28]);x.beginPath();x.arc(a,196,42,0,7);x.fill();x.fillStyle=rgb(mix(b,[255,250,230],.3));x.beginPath();x.arc(a,196,20,0,7);x.fill();const ps=[];for(let k=0;k<=18;k++)ps.push([a+Math.cos(k*.35)*42,196+Math.sin(k*.35)*42]);ink(ps,I,3,.9,1)}
  // frontal
  const o=256;fillp(quad(20,o+96,240,o+226,3),b);fillp([[50,o+98],[72,o+30],[188,o+30],[210,o+98]],mix(b,[255,246,220],.15));fillp([[62,o+94],[80,o+42],[180,o+42],[198,o+94]],g1);for(let i=0;i<14;i++)brush(rr(20,180),rr(o+100,o+215),0,rr(30,80),16,mix(b,[255,246,220],.4),.3);ink(cl([[50,o+98],[72,o+30],[188,o+30],[210,o+98]]),I,3,.9);ink(cl(quad(20,o+96,240,o+226,2)),I,3.4,.95);for(const a of[32,186])fillp(quad(a,o+118,a+42,o+146,2),P.lit?[255,226,150]:[246,236,208]),ink(cl(quad(a,o+118,a+42,o+146,2)),I,2,.8,1);ink(cl(quad(84,o+128,176,o+158,2)),I,2,.8,1);fillp(quad(30,o+222,72,o+250,1),[52,40,28]);fillp(quad(188,o+222,230,o+250,1),[52,40,28]);
  x.fillStyle=rgb(mix(b,[255,246,220],.15));x.fillRect(400,o+40,200,180);for(let i=0;i<16;i++)brush(rr(400,520),rr(o+45,o+210),0,80,20,mix(b,[255,246,220],.4),.3);return c.canvas}
function rubbleTex(P){r=rng(52);const c=mkc(768,384);x=c;for(let i=0;i<190;i++){const t=i/190,X=384+(r()+r()-1)*370,top=370-Math.max(0,1-Math.pow(Math.abs(X-384)/375,1.4))*rr(120,310)*(1-t*.8),s=rr(13,42);const n=6,ps=[];for(let k=0;k<n;k++){const a=k/n*6.283+rr(-.3,.3);ps.push([X+Math.cos(a)*s*rr(.7,1.2),Math.min(378,top+Math.sin(a)*s*rr(.5,.85))])}const b=mix(P.w,r()<.5?P.dark:[255,244,214],rr(.05,.5));fillp(ps,b);brush(X-s*.6,top-s*.2,-.3,s*1.1,s*.5,mix(b,[255,248,226],.5),.5);ink(cl(ps),P.ink,2.1,.85,1)}return c.canvas}
/* ---------- WebGL ---------- */
const gc=document.createElement('canvas');gc.width=W;gc.height=H;const gl=gc.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const pg=gl.createProgram();gl.attachShader(pg,sh(gl.VERTEX_SHADER,`#version 300 es
in vec3 p;in vec2 t;in float k;uniform vec3 P,R,U,F;uniform vec4 V;uniform vec2 O;out vec2 uv;out vec3 q;out float tk;void main(){vec3 d=p-P;float a=dot(d,R)*V.x,b=-dot(d,U)*V.x,c=dot(d,F);float x=a*V.y-b*V.z,y=a*V.z+b*V.y;gl_Position=vec4((x+O.x*c)/540.,-(y+O.y*c)/960.,(c*1.000333-.4),c);uv=t;q=p;tk=k;}`));
gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 uv;in vec3 q;in float tk;uniform sampler2D T;uniform vec3 P,fog;uniform vec4 M;out vec4 o;void main(){vec4 c=texture(T,uv);float d=distance(q,P);if(M.w>1.5){float a=c.a*(1.-smoothstep(7.,34.,d))*M.x;o=vec4(c.rgb*a,a);return;}
if(c.a<.5&&M.w<.5)discard;vec3 k=c.rgb/max(c.a,.01)*tk;float f=(1.-exp(-max(0.,d-M.z)/M.x))*M.y;f*=mix(1.,.72,clamp(q.y/16.,0.,1.));k=mix(k,fog,f);o=vec4(k,1.);}`));
gl.linkProgram(pg);gl.useProgram(pg);const Lc=n=>gl.getUniformLocation(pg,n),un={};for(const n of['P','R','U','F','V','O','T','fog','M'])un[n]=Lc(n);
const ani=gl.getExtension('EXT_texture_filter_anisotropic');
const tex=(c,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,4);return t};
// malla: grupos {tex,side,data}
const quadV=(o,a,b,c,d,u0,v0,u1,v1,k=1)=>{const A=[...a,u0,v0,k],B=[...b,u1,v0,k],C=[...c,u1,v1,k],D=[...d,u0,v1,k];o.push(...A,...B,...C,...A,...C,...D)};
const G={},grp=(n,s)=>G[n+'|'+s]||(G[n+'|'+s]={n,s,d:[]});
{const q=rng(2024);for(const s of[-1,1])for(let X=-96;X<122;){const i=q()*VAR.length|0,v=VAR[i],w=v.w,z=s*SW,z2=s*(SW+9),k=.93+q()*.12,H2=v.h+TOPM;quadV(grp('f'+i,s).d,[X,0,z],[X+w,0,z],[X+w,H2,z],[X,H2,z],0,0,1,1,k);for(const e of[X,X+w])quadV(grp('wall',s).d,[e,0,z],[e,0,z2],[e,v.h-.1,z2],[e,v.h-.1,z],0,0,1,1,k*.9);X+=w+(q()<.18?2.6:.06)}
 for(let X=-96;X<144;X+=GX)quadV(grp('road',0).d,[X,0,-12.02],[X+GX,0,-12.02],[X+GX,0,12.02],[X,0,12.02],0,1,1,0);quadV(grp('road',0).d,[-400,-.03,-60],[-96,-.03,-60],[-96,-.03,60],[-400,-.03,60],0,.6,.01,.5);quadV(grp('road',0).d,[144,-.03,-60],[400,-.03,-60],[400,-.03,60],[144,-.03,60],0,.6,.01,.5);
 for(const[X,s,f]of[[-15,1,0],[-23,-1,1],[-33,1,1],[-44,-1,0],[17,1,1],[26,-1,0],[36,1,0],[47,-1,1],[58,1,1]]){const l=4.3,ht=1.75,za=s*7.3,zb=s*9.1,o=grp('car',0).d,u0=f?1:0,u1=1-u0;for(const z of[za,zb])quadV(o,[X,0,z],[X+l,0,z],[X+l,ht,z],[X,ht,z],u0,.525,u1,1);for(const e of[X+.18,X+l-.18])quadV(o,[e,0,za],[e,0,zb],[e,ht*.92,zb],[e,ht*.92,za],.02,.01,.39,.47);quadV(o,[X+.2,.86,za],[X+l-.2,.86,za],[X+l-.2,.86,zb],[X+.2,.86,zb],.65,.1,.9,.4);quadV(o,[X+1.3,1.48,za],[X+2.8,1.48,za],[X+2.8,1.48,zb],[X+1.3,1.48,zb],.65,.1,.9,.4)}
 for(const[X,s]of[[-9.5,1],[12,-1],[21,1],[-27,-1],[31,-1],[-40,1]]){const o=grp('rub',0).d,z=s*10.6,w=2.6+q()*1.6;quadV(o,[X-w,0,z],[X+w,0,z],[X+w,w*.95,z],[X-w,w*.95,z],0,0,1,1);quadV(o,[X,0,z-1.9],[X,0,z+1.9],[X,w*.85,z+1.9],[X,w*.85,z-1.9],0,0,1,1,.94)}
 quadV(grp('void',0).d,[-60,0,-60],[60,0,-60],[60,0,60],[-60,0,60],0,0,10,10)}
const cyl=[];for(let i=0;i<72;i++){const a=i/72*6.28319,b=(i+1)/72*6.28319,Rr=300;quadV(cyl,[Math.sin(a)*Rr,-.12*Rr,Math.cos(a)*Rr],[Math.sin(b)*Rr,-.12*Rr,Math.cos(b)*Rr],[Math.sin(b)*Rr,2.1*Rr,Math.cos(b)*Rr],[Math.sin(a)*Rr,2.1*Rr,Math.cos(a)*Rr],i/36-.25,0,(i+1)/36-.25,1)}G.cyl={n:'pano',s:0,d:cyl};
for(const k in G){const o=G[k];o.v=gl.createVertexArray();gl.bindVertexArray(o.v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.d),gl.STATIC_DRAW);[['p',3,0],['t',2,12],['k',1,20]].forEach(([n,c,off])=>{const l=gl.getAttribLocation(pg,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,24,off)});o.n6=o.d.length/6;delete o.d}
const TX={},T=(n,set)=>{const k=n+set;if(TX[k])return TX[k];const P=PD[set]||PD.day;return TX[k]=n[0]=='f'?tex(facade(VAR[+n.slice(1)],P)):n=='wall'?tex(wallTex(P)):n=='road'?tex(roadTex(P),1):n=='car'?tex(carTex(P)):n=='rub'?tex(rubbleTex(P)):n=='void'?(()=>{const t=tex(voidTex(),1);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);return t})():tex(pano(set),1)};
gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
// dibuja el escenario y lo estampa en el contexto 2D (q=escala de resolucion)
function draw(ctx,set,q){const w=W*q|0,h=H*q|0;gl.viewport(0,H-h,w,h);gl.scissor(0,H-h,w,h);gl.enable(gl.SCISSOR_TEST);gl.clearColor(...(set=='void'?[.925,.898,.867,1]:[.8,.72,.56,1]));gl.clear(16640);const U3=(n,v)=>gl.uniform3f(un[n],...v);U3('R',cam.R);U3('U',cam.U);U3('F',cam.F);gl.uniform4f(un.V,cam.fl,Math.cos(cam.roll*D2R),Math.sin(cam.roll*D2R),0);gl.uniform2f(un.O,cam.sx,(H*.53+cam.sy)-H/2);
  const go=(o,ts)=>{gl.bindTexture(gl.TEXTURE_2D,T(o.n,ts));gl.bindVertexArray(o.v);gl.drawArrays(gl.TRIANGLES,0,o.n6)};
  gl.disable(gl.DEPTH_TEST);U3('P',[0,0,0]);gl.uniform4f(un.M,1,0,0,1);go(G.cyl,set);U3('P',cam.pos);
  if(set=='void'){gl.enable(gl.BLEND);gl.uniform4f(un.M,1-ss(3,9,cam.pos[1])*(cam.F[1]<-.8?0:.8),0,0,2);go(G['void|0'],'void');gl.disable(gl.BLEND)}
  else{gl.enable(gl.DEPTH_TEST);U3('fog',set=='dusk'?[.83,.765,.61]:[.972,.938,.86]);gl.uniform4f(un.M,set=='dusk'?62:52,set=='dusk'?.8:.88,7,0);for(const k in G){const o=G[k];if(k=='cyl'||o.n=='void'||(o.s&&o.s*cam.pos[2]>SW-.3))continue;go(o,set)}}
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(gc,0,0,w,h,0,0,W,H);ctx.restore()}
return{draw,facade,VAR,PD}})();
