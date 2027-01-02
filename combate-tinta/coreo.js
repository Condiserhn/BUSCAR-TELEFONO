'use strict';
// Ordenes de coreografia reutilizables. const C=Coreo(S); S.ch[0] va a la izquierda del marcador, S.ch[1] a la derecha.
// luchador nuevo. voz: 'azul' o 'rojo' (grabaciones incluidas) o un nombre definido en voces.json
function luchador(rotulo,color,brillo,o={}){const F=new Fighter({name:rotulo.toLowerCase().replace(/\W/g,'_'),col:hex(color),acc:hex(brillo),seed:o.semilla||rotulo.length});F.label=rotulo;F.voice=o.voz||'azul';if(o.bufanda)F.scarf=hex(o.bufanda);F.color=o.golpe||'cy';if(o.traje)F.traje=o.traje;return F}
function Coreo(S){
for(const F of S.ch){F.hid=F.hid||[];F.cuts=F.cuts||[];F.mouths=F.mouths||[]}
S.sm=12;S.auto=1;S.gore=1; // camara de plano secuencia, sonido automatico de rayos/fuego, sangre y voces
const last=F=>F.keys[F.keys.length-1],near=(a,r)=>{while(a-r>180)a-=360;while(a-r<-180)a+=360;return a};
const clr=(F,f)=>{while(F.keys.length>1&&last(F).f>f-.05){const q=F.keys.pop();if(!q.held)console.log('AVISO solape',F.name,q.f,'<-',f)}};
// mover: pose nueva en el fotograma f. o: x,y,z,h(rumbo en grados),rot,e(ritmo: in2 golpe, out frenada, io suave, xo latigazo, lin)
const mv=(F,f,pose,o={})=>{clr(F,f);const l=last(F)||{h:0,x:0,z:0},bs=Math.round((l.rot||0)/360)*360;F.k(f,o.x??l.x,pose,{...o,z:o.z??l.z,rot:!o.rot?bs:Math.abs(o.rot)<=95?bs+o.rot:o.rot})};
const hold=(F,f)=>{const l=last(F);if(f>l.f+.05)F.k(f,l.x,l.pose,{y:l.y,z:l.z,h:l.h,rot:l.rot,e:'lin'}),last(F).held=1};
const face=(A,D)=>{const a=last(A),d=last(D);return Math.hypot(d.z-a.z,d.x-a.x)<.05?a.h:near(Math.atan2(d.z-a.z,d.x-a.x)/D2R,a.h)};
const RE={jab:.98,cross:1,upper:.78,kmid:1.14,khigh:1.02,knee:.7,axe:1,sweep:1.05,back:1.12,slash:1.25,slashb:1.3,slside:1.35,slup:1.2,fly:1.15,pkick:1.02,slam:1};
const WI={jab:'wind',cross:'wind',upper:'upwind',kmid:'kwind',khigh:'kwind',knee:'upwind',axe:'axeup',sweep:'duck',back:'kwind',slash:'slup',slashb:'slup',slside:'slash',slup:'slashb',fly:'tuck',pkick:'phop',slam:'raise'};
const JT={jab:'handA',cross:'handB',upper:'handA',knee:'knA',slash:'tip',slashb:'tip',slside:'tip',slup:'tip',slam:'handA'};
// golpe completo de A a D que impacta en f: armado, distancia, reaccion, estallido, sonido, voz, danio, sangre y boca
const atk=(f,A,D,st,re,o={})=>{if(!RE[st])throw Error('golpe desconocido: '+st);const a=last(A),d=last(D),h=face(A,D)+(o.spin||0)*360,c=Math.cos(h*D2R),s=Math.sin(h*D2R),q=o.q||(A.alc&&A.alc[st])||RE[st],n=o.n||3,ya=o.y||0,x=d.x-c*q,z=d.z-s*q;
  if(f-n>a.f+.2)mv(A,f-n,WI[st],{x:lerp(a.x,x,.55)-c*.12,z:lerp(a.z,z,.55)-s*.12,h:lerp(a.h,h,.5),y:o.y0??ya,e:'out'});mv(A,f,st,{x,z,h,y:ya,rot:o.rot,e:'in2'});
  const hd=o.turn===0?d.h:near(h+180,d.h),pu=o.push??.16;
  if(o.dodge){hold(D,Math.max(f-4,d.f+.1));mv(D,f-.8,re,{x:d.x+c*pu+(o.dx||0),z:d.z+s*pu+(o.dz||0),h:hd,y:o.yD||0,e:'out'});S.snd(f-1,'whoosh',.75);S.shake(f,3)}
  else{hold(D,f-.1);mv(D,f+2,re,{x:d.x+c*pu,z:d.z+s*pu,h:hd,y:o.yD||0,rot:o.rD||0});const ice=A.ice&&A.ice(f)>.3;S.hit(f,A,o.j||(A.punta&&A.punta[st])||JT[st]||'footA',{p:o.p||(A.lanza&&/slash|slup|slside|jab/.test(st)?()=>{const v=D.joints(f);return/head|hup/.test(re)?v.head:v.mid}:undefined),blk:/block|pback/.test(re),cut:o.cut,c:o.c||(ice?'ice':A.color||'cy'),pw:o.pw||1,sh:o.sh,snd:o.snd,ring:o.ring})}};
const tp=(f,F,x,y,z,pose,o={})=>{const n=o.n||4,l=last(F);hold(F,f-n);F.hid.push([f-n,f]);F.cuts.push(f);S.f('blink',f-n,{F,at:f-n});hold(F,f-.2);F.k(f,x,pose,{y,z,h:o.h??l.h,rot:o.rot||0,e:'step'});S.f('appear',f,{F});S.snd(f-n,'blink',.8);S.snd(f,'blink',.6)};
const arc=(F,f0,f1,cx,cy,cz,rad,a0,a1,pose='grabbed')=>{for(let f=f0;f<=f1;f++){const p=(f-f0)/(f1-f0),a=lerp(a0,a1,p*p*.6+p*.4)*D2R;mv(F,f,pose,{x:cx+Math.cos(a)*rad,y:Math.max(0,cy+Math.sin(a)*rad),z:cz,rot:-lerp(a0,a1,p)+90,e:'lin'})}};
const J=(F,j,f)=>()=>F.joints(f)[j];
const shield=(a,b,F)=>{S.f('shield',a,{F,brk:b});S.snd(a,'freeze',.6);S.f('shards',b,{p:()=>{const p=F.joints(b).mid,h=F.state(b).h*D2R;return[p[0]+Math.cos(h)*.6,1.2,p[2]+Math.sin(h)*.6]},n:34,dur:26});S.snd(b,'icebreak',.9)};
// cadena con kunai: sale en f, se clava en f+6, tira en fT y suelta en fE
const chain=(f,A,D,fT,fE,o={})=>{mv(A,f,'throwc',{e:'in2'});hold(D,f+6);S.f('chain',f,{F:A,out:6,to:q=>D.joints(q).mid,end:fE,wave:.35});S.snd(f,'chain',1);S.hit(f+6,D,'mid',{c:A.color||'fi',pw:o.pw||1.2,snd:'punch'});mv(D,f+8,'grabbed');hold(D,fT-1);hold(A,fT-4);S.snd(fT-3,'chaintug',.9);mv(A,fT,'pullc',{e:'in2'});S.snd(fT,'dash',.8);const a=last(A),h=a.h*D2R;mv(D,fT+6,'grabbed',{x:a.x+Math.cos(h)*1,z:a.z+Math.sin(h)*1,y:.5,rot:14,e:'in2'})};
// objetos que salen disparados, quedan flotando y caen en rf (ponlo junto a un tramo lento)
const float=(f,rf,p,o={})=>{for(const front of[0,1])S.f('floaters',f,{p,rf,front,back:front?0:1,n:o.n||26,s:o.s||2.4,col:o.col||[118,132,130],h:o.h??1.8,sz:o.sz||1,seed:o.seed||(f*7)%991|0})};
// tiempo elastico [desde,hasta,factor,{y:giro,g:1 gris y silencio} o 1 = rayos X]. >1 lento, <1 agil. El ultimo tramo ajusta la duracion exacta
const time=(sec,TW,start=0)=>{if(!S.jumps)console.log('AVISO: falta el cambio de escenario (C.breakTo). Cada pelea lleva dos escenarios');const tot=Math.round(sec*24);S.start=start;TW=[...(start?[[0,start,0]]:[]),...TW].sort((a,b)=>a[0]-b[0]);for(let i=1;i<TW.length;i++)if(TW[i][0]<TW[i-1][1])throw Error('tramos de tiempo solapados en '+TW[i][0]);let o=0,f=0;for(const w of TW){o+=w[0]-f+(w[1]-w[0])*w[2];f=w[1]}const L=TW[TW.length-1];L[2]+=(tot-o)/(L[1]-L[0]);const story=L[1];console.log(`${sec} s; tramo final x${L[2].toFixed(2)}`+(L[2]<.6||L[2]>1.7?'  AVISO: ajusta la historia, el final queda '+(L[2]<.6?'acelerado: sobran':'lento: faltan')+' '+Math.abs(Math.round((L[2]-1)*(L[1]-L[0])))+' fotogramas':''));if(L[2]<=0)throw Error('La historia no cabe en '+sec+' s');
  S.map=o=>{S.hp=S.slow=S.gray=S.bump=0;S.rate=1;OUTF=o;let f=0;for(const[a,b,k,x]of TW){if(o<a-f)return f+o;o-=a-f;f=a;const n=(b-a)*k;if(o<n){const p=o/n;if(x===1)S.hp=p+1e-4;else if(k>2){S.slow=Math.min(1,p*6,(1-p)*6);S.bump=Math.sin(p*Math.PI)**2*((x&&x.y)||0);S.gray=x&&x.g?S.slow:0}S.rate=1/k;return a+p*(b-a)}o-=n;f=b}return Math.min(story-.01,f+o)};
  S.inv=q=>{let o=0,f=0;for(const[a,b,k]of TW){if(q<a)return o+q-f;o+=a-f;if(q<b)return o+(q-a)*k;o+=(b-a)*k;f=b}return o+q-f};
  for(const[a,b,k,x]of TW)if(k>2&&x!==1){if(x&&x.g)S.snd(a+.02,'mute',1,b-a);else{S.snd(a,'lento',1,b-a);S.snd(a,'slowin',.8);S.snd(b,'slowout',.7)}}S.fade=q=>ss(story-24,story-3,q);S.story=story;S.total=tot};
// rotura de hueso en primer plano (necesita [f,f+.4,162,1] en time: 2,7 s). kind: 'craneo','costillas','columna','pierna'; sub inclina el brazo que golpea
const xray=(f,A,V,o={})=>{const kind=o.kind||(o.skull?'craneo':'costillas');S.late.push(()=>S.fx.push({t:'xray',f,S,A,V,p:V.joints(f)[kind=='craneo'?'head':kind=='pierna'?'knA':'mid'],kind,sub:o.sub,mand:o.mand,parte:o.parte,aguijon:o.aguijon,lado:o.lado,dur:o.dur,seed:o.seed||Math.round(f)%97+1}));S.snd(f+.002,'lento',.8,.39);S.snd(f+.01,'whoosh',1);S.snd(f+.12,'bone',1);S.snd(f+.224,'bone',.9)};
const pant=(f,F)=>{S.snd(f,'jadeo_'+((F.voice||F.name)==='rojo'?'rojo':'azul'),.8);F.mouths.push({f,d:14,t:'pant'})};
// reparte el danio para que cada barra pierda justo ese total (1 = K.O.)
const life=(l0,l1)=>{[l0,l1].forEach((tot,v)=>{const H=S.dmg.filter(h=>h.v===v);H.forEach(h=>h.k=h.blk?.12:h.w<=1.05?h.w*.55:h.w*h.w*1.25);const s=H.reduce((a,h)=>a+h.k,0)||1;H.forEach(h=>h.d=h.k/s*tot)});S.dmg.sort((a,b)=>a.f-b.f);S.dmg.forEach(h=>h.r=0)};
// un solo cambio de escenario: capa de tierra desde f, mundo nuevo en g. Devuelve la funcion world
const breakTo=(f,g,from,to,fx='tunnel',o={})=>{S.jumps=[...(S.jumps||[]),g];S.f(fx,f,{...o,end:g+(fx=='tunnel'?.6:.2),back:1});S.snd(f,'crash',.9);S.snd(f+3,'rubble',.9);S.snd(g+.5,'boom',1);return q=>q>=g?to:from};
const cam=(f,o)=>S.c(f,{sm:12,...o});
return{last,near,mv,hold,face,atk,tp,arc,J,shield,chain,float,time,xray,pant,life,breakTo,cam}}
