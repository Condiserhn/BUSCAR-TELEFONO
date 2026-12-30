'use strict';
// Marcador de juego de lucha: barras del color de cada luchador, contador central y rotulos.
function makeHud(S,o){const G1='#f3d58a',G2='#a8742a',DK='#1a120c';
 // vida en el fotograma f: baja con cada golpe; "rastro" es el danio que cae con retraso
 const life=(i,f)=>{let v=1,round=0;for(const h of S.dmg)if(h.v===i&&h.f<=f){if(h.r>round){v=1;round=h.r}v-=h.d*ss(h.f-.5,h.f+2.5,f)}if(o.refill&&f>=o.refill[0]){const p=ss(...o.refill,f);if(round<1)v=lerp(clamp(v),1,p)}return clamp(v)};
 const lag=(i,f)=>{let m=life(i,f);for(let k=1;k<=16;k++)if(!(o.refill&&f>=o.refill[0]&&f-k<o.refill[1]))m=Math.max(m,life(i,f-k)*(k<9?1:1-(k-9)/7)+life(i,f)*(k<9?0:(k-9)/7));return m};
 const rr=(x,y,w,h,s)=>{g.beginPath();g.moveTo(x+s,y);g.lineTo(x+w+s,y);g.lineTo(x+w-s*0,y+h);g.lineTo(x,y+h);g.closePath()};
 const bar=(i,f)=>{const L=i===0,F=S.ch[i],c=F.col,w=430,h=40,y=150,v=life(i,f),l=lag(i,f),hit=S.dmg.reduce((m,q)=>q.v===i&&f>=q.f&&f<q.f+7?Math.max(m,q.d*(1-(f-q.f)/7)):m,0),sx=hit?(h1(Math.floor(f)*3+i)-.5)*Math.min(26,hit*230):0;
  g.save();g.translate(L?36:W-36,y+sx*.4);g.scale(L?1:-1,1);g.translate(sx,0); // la barra se vacia hacia fuera, como en los juegos
  const P=(a,b,pad)=>{g.beginPath();g.moveTo(a-pad,-pad);g.lineTo(b+pad+12,-pad);g.lineTo(b+pad-6,h+pad);g.lineTo(a-pad+14,h+pad);g.closePath()};
  g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=16;P(0,w,7);let q=g.createLinearGradient(0,-8,0,h+8);q.addColorStop(0,'#fff0b8');q.addColorStop(.45,G2);q.addColorStop(1,'#5b3a12');g.fillStyle=q;g.fill();g.shadowBlur=0;P(0,w,1.5);g.fillStyle=DK;g.fill();g.save();P(0,w,-1);g.clip();
  // vida pegada al centro
  const x0=t=>w+8-(w+8)*t;if(l>v){g.fillStyle=f%4<2?'#fff6dc':'#ffd9a0';g.fillRect(x0(l),0,(l-v)*(w+8)+2,h)}
  q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,rgb(mix(c,[255,255,255],.42)));q.addColorStop(.45,rgb(c));q.addColorStop(1,rgb(mix(c,[0,0,0],.38)));g.fillStyle=q;g.fillRect(x0(v),0,v*(w+8)+12,h);if(v<.25&&v>0){g.fillStyle=`rgba(255,255,255,${.22+.22*Math.sin(f*.8)})`;g.fillRect(x0(v),0,v*(w+8)+12,h)}
  g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,4,w+20,6);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let k=1;k<10;k++){g.beginPath();g.moveTo(k*w/10+6,0);g.lineTo(k*w/10-4,h);g.stroke()}if(hit>.02){g.fillStyle=`rgba(255,255,255,${Math.min(.75,hit*7)})`;g.fillRect(x0(l),0,l*(w+8)+12,h)}g.restore();
  // rondas ganadas
  for(let k=0;k<1;k++){const won=o.wins[i]!=null&&f>=o.wins[i];g.beginPath();g.arc(w-22,h+34,13,0,7);g.fillStyle=G2;g.fill();g.beginPath();g.arc(w-22,h+34,9,0,7);g.fillStyle=won?'#ffe99a':DK;g.fill()}g.restore();
  g.font='900 34px Cinzel';g.textAlign=L?'left':'right';g.lineWidth=8;g.lineJoin='round';g.strokeStyle=DK;const nx=L?50:W-50;g.strokeText(F.label,nx,y+82);g.fillStyle=rgb(mix(c,[255,255,255],.3));g.fillText(F.label,nx,y+82)};
 const clock=f=>{let t=99;for(const[a,b]of o.clock)if(f>=a)t=99-Math.floor((Math.min(f,b)-a)/24);const X=W/2,Y=172,R=54;g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=18;g.beginPath();g.arc(X,Y,R,0,7);const q=g.createLinearGradient(0,Y-R,0,Y+R);q.addColorStop(0,'#fff0b8');q.addColorStop(.5,G2);q.addColorStop(1,'#5b3a12');g.fillStyle=q;g.fill();g.shadowBlur=0;g.beginPath();g.arc(X,Y,R-7,0,7);g.fillStyle=DK;g.fill();g.beginPath();g.arc(X,Y,R-12,0,7);g.strokeStyle='rgba(243,213,138,.35)';g.lineWidth=2;g.stroke();g.font='900 54px Cinzel';g.textAlign='center';g.textBaseline='middle';g.fillStyle=G1;g.fillText(String(t),X,Y+3);g.restore()};
 // rotulos: entran con golpe, tiemblan y se van
 const sign=(e,f)=>{const u=f-e.f;if(u<0||u>=e.d)return;const s=(1+2.2*Math.pow(1-clamp(u/4),3))*(1+.0018*u),al=clamp(u/2)*clamp((e.d-u)/5),fire=e.fire,sz=e.size||(fire?270:150),X=W/2+(u<9?(h1(Math.floor(f))-.5)*(9-u)*4:0),Y=e.y||(H*.36);g.save();g.translate(X,Y);g.scale(s,s);g.globalAlpha=al;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.font=fire?`400 ${sz}px "Metal Mania"`:`900 ${sz}px Cinzel`;
  // pincelada oscura detras para que se lea sobre cualquier fondo
  const w=g.measureText(e.t).width,r=rng(e.t.length*31+7);for(let i=0;i<15;i++){const y=(i/14-.5)*sz*1.05,a=-w*.62-r()*70,b=w*.62+r()*70;g.strokeStyle=`rgba(12,8,10,${.34+.2*r()})`;g.lineWidth=sz*.12;g.lineCap='round';g.beginPath();g.moveTo(a,y+r()*10);g.lineTo(b,y-r()*14);g.stroke()}
  const q=g.createLinearGradient(0,-sz*.5,0,sz*.5);if(fire){q.addColorStop(.1,'#fff3b0');q.addColorStop(.45,'#ffae2a');q.addColorStop(.75,'#ee4a16');q.addColorStop(1,'#8c1010')}else{q.addColorStop(0,'#fff6d2');q.addColorStop(.5,e.c||'#eec25c');q.addColorStop(1,'#8d5a1c')}g.strokeStyle='#160c08';g.lineWidth=sz*.13;g.strokeText(e.t,0,0);if(fire){g.shadowColor='#ff6a14';g.shadowBlur=42}g.fillStyle=q;g.fillText(e.t,0,0);g.restore()};
 return f=>{const a=Math.min(1,ss(o.show[0],o.show[0]+10,f),1-ss(o.show[1],o.show[1]+16,f));if(a>0){g.save();g.globalAlpha=1;g.translate(0,-(1-a)*330);bar(0,f);bar(1,f);clock(f);g.restore()}for(const e of o.signs)sign(e,f)}}
