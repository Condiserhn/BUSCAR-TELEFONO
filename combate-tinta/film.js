'use strict';
let SEED=1;
function Scene(len,ch,env){const S={len,ch,env,cam:[],fx:[],imp:[],shk:[],fla:[],sfx:[],late:[]};
  S.c=(f,o)=>{const p=S.cam[S.cam.length-1]||{};S.cam.push({f,d:o.d??p.d,yaw:o.yaw??p.yaw??0,p:o.p??p.p??3,roll:o.roll??0,lens:o.lens??1,on:o.on??p.on??'mid',dx:o.dx,dy:o.dy,sm:o.sm,cut:o.cut})};
  S.f=(t,f,o)=>S.late.push(()=>{for(const k of['p','a','b'])if(typeof o[k]=='function'&&t!='beam')o[k]=o[k]();S.fx.push({t,f,seed:SEED++*37%9973,...o})});
  S.snd=(f,n,v=1)=>S.sfx.push([f,n,v]);S.shake=(f,a)=>S.shk.push({f,a});
  // golpe completo: estallido + sacudida + sonido
  S.hit=(f,F,j,o={})=>{const p=()=>F.joints(f)[j],w=o.pw??1;S.f('burst',f,{p,s:.62*w,c:o.c||'cy',dur:5+3*w});S.shake(f,(o.sh??12)*w);S.snd(f-3,'whoosh',.35+.2*w);S.snd(f,o.snd||(w>1.3?'heavy':'punch'),Math.min(1,.5+.3*w));if(o.c=='fi')S.snd(f,'fire',.5*w);if(o.c=='cy')S.snd(f,'zap',.4*w);if(o.c=='st')S.snd(f,'clang',.8);
    if(o.ring)S.f('ring',f,{p,s:o.ring,n:o.n||[1,.25,.15],...(o.rc||{})})};
  S.impact=(f,n,F,j,o={})=>S.late.push(()=>{S.imp.push({f,n,p:Array.isArray(F)?F:F.joints(f)[j],s:o.s||1.1,seed:SEED++*37%9973,...o});});
  S.slam=(f,p,o={})=>{const s=o.s||2.2;S.f('crack',f,{p:()=>{const q=typeof p=='function'?p():p;return[q[0],0,q[2]]},s,pit:o.pit,rings:o.rings??1,col:o.col});S.f('dust',f,{p,s:s*.75,col:o.dc,n:20,back:1});S.f('rocks',f,{p,n:o.n||14,s:.55+s*.16,sz:(.5+s*.2)*(o.rsz||1),col:o.rc});S.shake(f,o.sh||30);S.snd(f,'boom',.9);S.snd(f,'crash',.6);S.snd(f+3,'rubble',.7)};
  S.done=()=>{S.late.forEach(x=>x());return S};return S}

const BLUE='#2a6cb4',RED='#d01f38';
const mkR=n=>new Fighter({name:'rojo',col:hex(RED),acc:[255,120,96],scarf:hex('#2b1c2c'),seed:n});
const mkB=()=>new Fighter({name:'azul',col:hex(BLUE),acc:[70,225,255],seed:1});
const pulse=(f,a)=>a.reduce((m,[x,k,d])=>Math.max(m,f>=x&&f<x+d?k*(1-(f-x)/d):0),0);

/* ===================== I. RAYO vs GRAVEDAD ===================== */
function scene1(){const B=mkB(),R=mkR(4);
  const S=Scene(336,[B,R],()=>({kind:'void'}));
  B.el=f=>Math.max(f<22?.75:.22,pulse(f,[[20,1,14],[72,1,10],[174,1,12],[206,.9,10],[248,1,22],[285,1.1,40]]));
  B.k(0,-4.2,'start',{h:0}).k(19,-4.35,'start').k(26,1.2,'dash',{e:'in2'}).k(28,1.65,'jab',{e:'out'}).k(40,1.72,'jab',{e:'lin'})
   .s(46,1.75,'wind','cross').s(51,1.85,'wind','jab').s(57,2.05,'upwind','knee').s(63,2.05,'kwind','kmid').k(66,2.2,'guard')
   .k(69,2.3,'kwind',{y:.55,h:-200,e:'out'}).k(73,2.35,'khigh',{y:.4,h:-360,e:'in2'}).k(84,2.4,'khigh',{y:.34,h:-360,e:'lin'})
   .k(88,2.0,'hup',{y:1.0,h:-360,e:'out'}).k(92,1.7,'fall',{h:-360,rot:-60,e:'in'}).k(100,1.6,'fall',{h:-360,rot:-70,e:'lin'})
   .k(112,1.3,'limp',{y:1.9,h:-360,rot:-15,e:'io'}).k(117,1.6,'limp',{y:2.1,h:-360,rot:20,e:'io'})
   .k(130,-8.6,'fall',{y:.5,h:-360,rot:-40,e:'out2'}).k(135,-9.8,'tuck',{y:.2,h:-360,rot:-330,e:'lin'}).k(140,-10.8,'land',{h:-360,rot:-360,e:'out'}).k(148,-11,'start',{h:-360,rot:-360,e:'io'});
  B.k(148.5,-11,'start',{h:0,e:'lin'}).k(153,-7.6,'fly',{y:1.1,z:-.9,e:'in2'}).k(158,-5,'dash',{z:-1.1,e:'lin'}).k(163,-2.4,'tuck',{y:1.7,z:.9,rot:360,e:'lin'}).k(163.5,-2.3,'tuck',{y:1.7,z:.9,rot:0,e:'lin'}).k(169,1.0,'dash2',{z:0,e:'lin'}).k(171,1.7,'upwind',{e:'out'})
   .k(174,2.0,'upper',{y:.5,e:'in2'}).k(180,2.2,'upper',{y:2.6,e:'out'}).s(186,2.5,'wind','cross',{y:3.3,y0:3.0}).s(191,2.55,'wind','jab',{y:3.5}).s(196,2.6,'upwind','knee',{y:3.8}).s(201,2.6,'kwind','kmid',{y:4.0})
   .k(204,2.7,'kwind',{y:4.6,h:-190,e:'out'}).k(208,2.8,'axe',{y:4.5,h:-360,rot:10,e:'in2'}).k(214,2.6,'hover',{y:3.6,h:-360,e:'out'}).k(222,1.2,'land',{h:-360,e:'in2'}).k(228,.2,'start',{h:-360,e:'io'}).k(247,0,'start',{h:-360,e:'lin'})
   .k(253,3.3,'sweep',{h:-360,rot:-20,e:'in2'}).k(258,5.6,'duck',{h:-360,e:'out'}).k(262,5.75,'upper',{y:.25,h:-360,e:'in2'}).k(270,5.8,'upper',{y:1.6,h:-360,e:'lin'})
   .k(282,5.7,'dash2',{y:9.3,h:-360,rot:-70,e:'out'}).k(289,5.5,'chamber',{y:9.7,h:-360,rot:60,e:'io'}).k(303,5.45,'axeup',{y:9.9,h:-360,rot:40,e:'lin'}).k(307,5.6,'axe',{y:8.9,h:-360,rot:25,e:'in2'}).k(311,5.6,'axe',{y:8.3,h:-360,rot:30,e:'lin'}).k(320,3.1,'land',{h:-360,e:'in'}).k(330,3.05,'stand',{h:-360,e:'io'}).k(336,3.05,'stand',{h:-360,e:'lin'});
  R.k(0,2.75,'stand',{h:180}).k(27,2.75,'stand').k(29,2.62,'hhead').k(41,2.6,'hhead',{e:'lin'}).k(43,2.65,'block').k(47,2.72,'block').k(49,2.8,'guard').k(51,2.85,'hhead',{e:'in2'}).k(54,2.9,'hhead').k(57,2.9,'guard').k(60,3.05,'hgut',{y:.15}).k(63,3.1,'hgut').k(68,3.35,'guard',{e:'out'}).k(72,3.35,'block').k(85,3.55,'block',{e:'out'})
   .k(88,3.3,'raise',{e:'out'}).k(91,3.1,'slam',{e:'in2'}).k(100,3.1,'slam',{e:'lin'}).k(110,3.2,'raise',{e:'io'}).k(116,3.2,'raise',{e:'lin'}).k(119,3.1,'push',{e:'in2'}).k(135,3.1,'palm',{e:'io'}).k(142,3.1,'raise',{e:'io'}).k(150,3.1,'push',{e:'in2'}).k(157,3.1,'raise').k(162,3.1,'palm',{e:'in2'}).k(171,3.0,'guard')
   .k(174,3.0,'guard').k(176,3.0,'hup',{y:.7,rot:-10}).k(183,3.25,'hup',{y:3.1,rot:-22,e:'out'}).k(186,3.35,'hhead',{y:3.2}).k(191,3.4,'hhead',{y:3.4,rot:-14}).k(196,3.4,'hgut',{y:3.8}).k(201,3.5,'hgut',{y:4.1}).k(208,3.6,'hgut',{y:4.1,rot:10,e:'out'}).k(213,5.6,'fall',{rot:-60,e:'in2'}).k(222,6.4,'fall',{rot:-60,e:'lin'}).k(229,6.6,'raise',{e:'io'}).k(243,6.6,'raise',{e:'lin'}).k(247,6.5,'push',{e:'in2'}).k(261,6.5,'push',{e:'lin'})
   .k(264,6.45,'hup',{y:.6,rot:-10}).k(276,6.35,'limp',{y:9,rot:-10,e:'out'}).k(289,6.2,'limp',{y:8.6,rot:30,e:'io'}).k(306,6.0,'limp',{y:7.9,rot:62,e:'lin'}).k(308,5.95,'hgut',{y:7.4,rot:70}).k(312,5.9,'fall',{rot:-80,e:'in2'}).k(336,5.9,'fall',{rot:-90,e:'lin'});
  // camara
  S.c(0,{d:11.5,yaw:-26,p:5,on:'mid',dy:.9});S.c(20,{d:10.6,yaw:-8,p:3,dy:.8});S.c(29,{d:4.6,yaw:12,p:1,on:[2,1.2,0],roll:-3});S.c(42,{d:3.7,yaw:22,p:2,on:[2.2,1.25,0]});S.c(56,{d:4.2,yaw:-6,p:2,on:'mid',dy:.2});S.c(72,{d:4.5,yaw:-24,p:-2,on:'mid',dy:.15,roll:3});S.c(84,{d:3.9,yaw:-34,p:-3,on:'mid',dy:.15,roll:5});
  S.c(92,{d:6.4,yaw:0,p:12,on:'mid',dy:.4});S.c(110,{d:7,yaw:20,p:0,on:'mid',dy:.5});S.c(118,{d:6.4,yaw:16,p:0,on:'mid',dy:.4});S.c(127,{d:7.4,yaw:-8,p:3,on:0,dy:.5,sm:2});S.c(139,{d:5.6,yaw:28,p:5,on:0,dy:.5,sm:2});S.c(148,{d:4.2,yaw:58,p:4,on:0,dy:.55,sm:3,roll:-5});S.c(160,{d:5.0,yaw:46,p:5,on:0,dy:.4,sm:4,roll:4});S.c(170,{d:5.4,yaw:14,p:4,on:'mid',dy:.4,sm:2});
  S.c(176,{d:5.2,yaw:-4,p:-6,on:'mid',dy:.4,roll:-4});S.c(190,{d:4.6,yaw:-26,p:-6,on:'mid',dy:.1});S.c(204,{d:4.8,yaw:-8,p:0,on:'mid',dy:.2,roll:4});S.c(214,{d:9,yaw:8,p:8,on:'mid',dy:.6,sm:2});S.c(232,{d:8.6,yaw:-14,p:2,on:'mid',dy:.9});S.c(247,{d:7.4,yaw:-20,p:1,on:'mid',dy:.8});S.c(262,{d:5.6,yaw:4,p:0,on:'mid',dy:.3});
  S.c(274,{d:7.4,yaw:14,p:-3,on:'mid',dy:.4,sm:3});S.c(288,{d:4.6,yaw:-12,p:8,on:'mid',dy:.1,sm:3});S.c(305,{d:3.9,yaw:-26,p:16,on:'mid',dy:0,roll:-4});S.c(307,{d:4.4,yaw:-18,p:14,on:'mid'});
  S.c(311,{cut:1,d:13,yaw:-8,p:84,on:[5.6,.3,0]});S.c(319,{d:11,yaw:16,p:84,on:[5.4,.3,0]});S.c(320,{cut:1,d:8.4,yaw:-10,p:7,on:[4.4,1.0,0]});S.c(336,{d:6.6,yaw:-22,p:4,on:[4.3,1,0]});
  // golpes
  S.snd(0,'hum',.5);S.snd(8,'zap',.4);S.snd(20,'dash',.9);S.f('bolt',20,{a:[-4.4,.3,0],b:[1.6,1.1,0],dur:7,s:.05});S.f('dust',20,{p:[-4.4,.1,0],s:.9});
  S.hit(28,B,'handA',{pw:1.3,ring:2.6});S.hit(46,B,'handB',{ring:.9,c:'cy',pw:.8});S.hit(51,B,'handA',{pw:.9});S.hit(57,B,'knA',{pw:1});S.hit(63,B,'footA',{pw:1.15});
  S.impact(73,3,B,'footA',{inv:1,s:1,c:'rd'});S.hit(73,B,'footA',{pw:1.6,sh:14});S.f('ring',75,{p:()=>B.joints(75).footA,s:3.4,dur:14,n:[1,.35,.3],w:.05});S.f('ring',76,{p:()=>B.joints(75).footA,s:.55,dur:10,n:[1,.2,.3]});
  S.snd(86,'grav',.8);S.f('ring',88,{p:[1.8,1.6,0],s:1.6,n:[0,1,0],dur:6});S.slam(92,()=>B.joints(92).hip,{s:2.4,rc:[146,140,130],pit:[118,111,102]});
  for(let i=0;i<4;i++)S.f('ring',101+i*4,{p:[1.45,.4+i*.55,0],s:1.1,n:[.1,1,.1],dur:12,w:.025});S.snd(100,'grav',.8);S.f('ring',119,{p:[1.9,2.2,0],s:2.2,n:[1,.1,.2],w:.05});S.hit(119,R,'handA',{c:'rd',pw:1.3});S.snd(120,'dash',.8);
  S.f('dust',136,{p:[-10,.1,0],s:1,back:1});S.f('dust',140,{p:[-10.8,.1,0],s:.8,back:1});S.snd(136,'thud',.9);S.snd(140,'thud',.6);S.snd(135,'crash',.5);
  // rocas lanzadas
  S.over=f=>{const r=rng(88);for(let i=0;i<11;i++){const t0=141+i*2.1,z=(r()-.5)*2.6,y=.5+r()*2,s=.22+r()*.42,x0=1.6-r();if(f<t0-9||f>t0+15)continue;const u=f-t0;const p=u<0?[x0,lerp(-.1,y,EASE.out((u+9)/9)),z]:[x0-u*.95,y-u*.02,z];rock(p,s,f*.18+i,400+i,[158,151,141])}};
  S.snd(141,'rubble',.8);for(const[f,x,y,z]of[[153,-7.4,1.2,-.9],[158,-4.8,.8,-1.1],[163,-2.4,2,.9]]){S.f('ring',f,{p:[x+.4,y,z],s:1.8,n:[1,.1,.1],dur:9,w:.04});S.snd(f,'crash',.7);S.f('bolt',f,{a:[x-2.4,y,z],b:[x+.6,y,z],dur:5,s:.035});S.f('rocks',f,{p:[x+.8,y,z],n:6,s:.5,up:.3,dur:18});S.shake(f,9)}
  S.hit(174,B,'handA',{pw:1.6,ring:1.8,n:[0,1,0]});S.f('dust',174,{p:[2.2,.1,0],s:1.2});S.hit(186,B,'handB',{pw:.9});S.hit(191,B,'handA',{pw:.9});S.hit(196,B,'knA',{pw:1});S.hit(201,B,'footA',{pw:1.1});S.impact(208,2,B,'footA',{s:.9,c:'cy'});S.hit(208,B,'footA',{pw:1.6});
  S.slam(214,()=>[6,.1,0],{s:2.6,pit:[118,111,102]});S.f('dust',222,{p:[1.2,.1,0],s:.7});S.snd(222,'thud',.5);
  S.snd(230,'rubble',.5);S.snd(249,'orb',1);S.snd(230,'riser',.7);S.f('orb',227,{dur:44,r:f=>f<246?1.0*EASE.io(clamp((f-227)/18)):1.05*(1-ss(262,271,f)),at:f=>f<244?[6.5,2.9,0]:[6.5-(EASE.in2(clamp((f-244)/12)))*5.2-Math.max(0,f-256)*.12,2.9-ss(244,252,f)*1.5,0]});
  S.f('rocks',232,{p:[6.5,.1,0],n:14,s:.35,up:1.1,dur:22});S.snd(248,'dash',1);S.f('bolt',249,{a:[0,.3,-.3],b:[5.4,.3,-.3],dur:7,s:.05});
  S.impact(262,4,B,'handA',{c:'cy',v:1,s:1.1});S.hit(262,B,'handA',{pw:1.9,sh:20});S.f('bolt',266,{a:[6,0,0],b:[6.1,16,0],dur:9,s:.07,br:6});S.f('dust',266,{p:[5.9,.1,0],s:1.6});
  S.f('lines',268,{dur:16,a:90,c1:[120,240,255],n:40});S.snd(268,'dash',.8);S.snd(284,'charge',1);
  for(let i=0;i<5;i++)S.f('bolt',288+i*3.4,{a:()=>{const p=B.joints(290+i*3).footA;return[p[0]-1+i*.6,p[1]+3.6,0]},b:()=>B.joints(290+i*3).footA,dur:4,s:.03,br:2});
  S.impact(307,4,B,'footA',{c:'cy',v:1,s:1.3});S.hit(307,B,'footA',{pw:2,sh:24});
  S.slam(311,[5.9,.1,0],{s:4.6,n:24,sh:46,pit:[120,113,104]});S.f('ring',311,{p:[5.9,.05,0],s:6,n:[0,1,0],dur:14,w:.07});S.f('ring',313,{p:[5.9,.05,0],s:4,n:[0,1,0],dur:14,w:.05});S.f('dust',320,{p:[6.4,.1,.6],s:1.5,dur:30,back:1});S.snd(320,'thud',.5);
  S.fla.push({f:311,d:4,a:.7});return S.done()}

/* ===================== II. FUEGO vs ACERO ===================== */
const DAY=()=>({kind:'city',sky:hex('#f6eedb'),sky2:hex('#f3e8cf'),wall:hex('#c8b793'),gd:hex('#dacdb1')});
function scene2(){const K=mkR(2),G=new Fighter({name:'azul',col:hex(BLUE),acc:[70,225,255],sword:1,seed:7,sl:[47,60,69,76,182,185,191,197,203]});
  const S=Scene(336,[K,G],DAY);
  G.el=f=>Math.max(.2,pulse(f,[[45,.8,20],[180,1,28]]));
  K.fire=f=>f<154?0:ss(154,170,f)*(f>300?1-ss(306,326,f):1);
  K.k(0,-5.6,'walkA',{h:0});['walkB','walkA','walkB','walkA'].forEach((p,i)=>K.k(9+i*9,-5.0+i*.62,p,{e:'io'}));K.k(44,-2.7,'pocket',{e:'io'}).k(56,-2.7,'pocket',{e:'lin'})
   .k(61,-2.75,'lean',{e:'out'}).k(65,-2.7,'pocket',{e:'io'}).k(68,-2.7,'duck',{e:'out'}).k(73,-2.7,'duck',{e:'lin'}).k(76,-2.9,'lean',{y:.1,e:'out'}).k(80,-2.85,'pocket',{e:'io'})
   .k(83,-2.8,'kwind',{e:'out'}).k(86,-2.5,'kmid',{e:'in2'}).k(95,-2.4,'kmid',{e:'lin'}).k(98,-2.2,'start',{e:'out'}).k(102,1.2,'dash',{e:'in2'}).k(105,1.75,'kmid',{e:'in2'}).s(110,2.0,'kwind','khigh').k(113,2.15,'axeup',{y:.3,e:'out'}).k(116,2.25,'axe',{e:'in2'})
   .k(119,2.35,'sweep',{h:-160,e:'lin'}).k(122,2.4,'sweep',{h:-360,e:'lin'}).k(125,2.5,'kwind',{h:-310,e:'out'}).k(129,2.7,'back',{h:-270,rot:-10,e:'in2'}).k(137,2.7,'back',{h:-270,rot:-6,e:'lin'}).k(143,2.7,'pocket',{h:-270,e:'io'}).k(158,2.7,'pocket',{h:-270,e:'lin'}).k(166,2.7,'power',{h:-270,e:'io'}).k(178,2.7,'power',{h:-270,e:'lin'});
  G.k(0,1.6,'stand',{h:180}).k(40,1.6,'stand').k(47,1.5,'slside',{e:'in2'}).k(52,1.4,'slup',{e:'io'}).k(56,1.0,'slup',{e:'lin'}).k(60,-1.2,'slash',{e:'in2'}).k(63,-1.3,'slash',{e:'lin'}).k(65,-1.35,'slside',{h:120,e:'out'}).k(69,-1.35,'slside',{h:235,e:'in2'}).k(73,-1.4,'slup',{h:180,e:'out'}).k(76,-1.5,'slash',{e:'in2'}).k(82,-1.5,'slash',{e:'lin'}).k(86,-1.45,'slash',{e:'lin'})
   .k(89,-.6,'hgut',{y:.7,e:'out'}).k(98,2.6,'land',{e:'out2'}).k(103,2.7,'block').k(106,2.85,'hgut',{y:.1}).k(110,2.95,'hgut').k(112,3.0,'hhead',{y:.25}).k(116,3.1,'hhead').k(118,3.15,'hgut').k(121,3.15,'hgut',{e:'lin'}).k(125,3.2,'fall',{y:.9,rot:-20,e:'out'}).k(129,2.95,'fall',{y:.9,rot:-10,z:1.0,h:260,e:'lin'}).k(134,3.2,'hgut',{y:1.6,z:8,h:270,e:'lin'}).k(137,3.3,'hgut',{y:1.7,z:12.6,h:270,e:'lin'}).k(176,3.3,'land',{z:13,h:270,e:'lin'});
  G.hide=f=>f>137&&f<177;
  // sale del polvo; intercambio espada-pierna con orbita completa
  G.k(182,3.0,'slash',{z:4.3,h:270,e:'in2'}).k(186,3.0,'slup',{z:3.4,e:'out'});K.k(182,2.7,'kwind',{h:-270,y:.2,e:'out'}).k(185,2.7,'khigh',{h:-270,z:1.5,e:'in2'});
  const ex=[[185,'khigh','slash'],[191,'kmid','slside'],[197,'khigh','slup'],[203,'kmid','slash']];ex.forEach(([f,a,b],i)=>{if(i){K.k(f-3,2.7,'kwind',{z:1.4+i*.1,h:-270-(i%2?0:180),e:'out'});K.k(f,2.7,a,{z:1.6+i*.1,h:-270,e:'in2'});}if(i){G.k(f-3,2.9,i%2?'slup':'slside',{z:3.0,h:i%2?250:300,e:'out'});G.k(f,2.8,b,{z:2.85+i*.05,h:270,e:'in2'})}});
  K.k(207,2.7,'tuck',{y:.9,z:1.8,h:-270,e:'out'}).k(211,2.7,'axeup',{y:1.1,z:2.0,rot:-360,e:'lin'}).k(211.5,2.7,'axeup',{y:1.1,rot:0,e:'lin'}).k(214,2.7,'khigh',{y:.5,z:2.0,e:'in2'});
  G.k(208,2.75,'block',{z:3.1,h:270}).k(213,2.75,'block',{z:3.15,e:'lin'}).k(217,2.7,'hhead',{z:3.25,y:.2});
  const br=[];for(let i=0;i<9;i++){const f=218+i*2.5;br.push(f);K.k(f-1.2,2.7,'kwind',{z:2.1,y:.15,e:'lin'});K.k(f,2.7,i%3?(i%3==1?'khigh':'kmid'):'knee',{z:2.15,y:.15,e:'lin'});G.k(f,2.7,i%2?'hgut':'hhead',{z:3.2+i*.015,y:.15,e:'out'})}
  K.k(244,2.7,'axeup',{y:1.3,z:2.2,e:'out'}).k(249,2.7,'axe',{y:.1,z:2.3,e:'in2'}).k(256,2.7,'axe',{z:2.3,e:'lin'});G.k(246,2.7,'hhead',{y:.1,z:3.3}).k(249,2.7,'hgut',{z:3.25,e:'lin'}).k(251,2.7,'fall',{z:3.3,rot:-70}).k(257,2.7,'fall',{y:.9,z:3.3,rot:-50,e:'out'}).k(262,2.8,'limp',{y:.5,z:3.2,h:200,rot:0,e:'io'});
  K.k(263,1.7,'kwind',{z:3.0,h:-360,e:'io'}).k(269,1.65,'chamber',{z:3.1,h:-250,e:'io'}).k(273,1.85,'kmid',{z:3.2,h:-360,e:'in2'}).k(286,1.9,'kmid',{z:3.2,e:'lin'}).k(296,1.9,'pocket',{z:3.2,h:-540,e:'io'});['walkA','walkB','walkA','walkB'].forEach((p,i)=>K.k(305+i*10.3,1.4-i*.75,p,{e:'io'}));
  G.k(273,2.85,'limp',{y:.35,z:3.2,h:180,e:'lin'}).k(276,4,'hgut',{y:.7,e:'lin'}).k(292,58,'fall',{y:1.6,rot:-20,e:'in2'}).k(296,64,'fall',{y:1,rot:-20,e:'lin'});const h0=G.hide;G.hide=f=>h0(f)||f>293;
  // camara
  S.c(0,{d:3.6,yaw:-58,p:-6,on:0,dy:.35,sm:8,roll:2});S.c(20,{d:4.4,yaw:-62,p:-3,on:0,dy:.35,sm:8});S.c(40,{d:7,yaw:-14,p:2,on:'mid',dy:.55});S.c(46,{d:4,yaw:22,p:0,on:1,dy:.3});S.c(55,{d:4.6,yaw:30,p:-3,on:'mid',dy:.4});S.c(66,{d:4.9,yaw:-4,p:2,on:'mid',dy:.4,roll:-3});S.c(79,{d:4.2,yaw:-28,p:-2,on:'mid',dy:.35,roll:3});S.c(88,{d:4.6,yaw:-30,p:0,on:'mid',dy:.3});
  S.c(99,{d:6,yaw:-4,p:3,on:'mid',dy:.5});S.c(108,{d:4.8,yaw:14,p:2,on:'mid',dy:.4});S.c(120,{d:5,yaw:26,p:5,on:'mid',dy:.4,roll:-3});S.c(128,{d:5.4,yaw:34,p:3,on:'mid',dy:.3});S.c(138,{d:9.5,yaw:4,p:5,on:[2.9,1.7,5],dy:.2,roll:2});S.c(150,{d:8.5,yaw:-4,p:3,on:[3,1.5,4]});
  S.c(152,{cut:1,d:2.5,yaw:128,p:-10,on:0,dy:-.45,roll:-5});S.c(166,{d:2.9,yaw:142,p:-6,on:0,dy:-.25,roll:-3});S.c(176,{d:4.4,yaw:158,p:-2,on:0,dy:.15});
  S.c(183,{d:5.2,yaw:112,p:3,on:'mid',dy:.4});S.c(198,{d:4.7,yaw:20+0,p:2,on:'mid',dy:.35,roll:3});S.c(213,{d:4.7,yaw:-76,p:0,on:'mid',dy:.3,roll:-3});S.c(230,{d:4.3,yaw:-104,p:3,on:'mid',dy:.35,roll:2});S.c(243,{d:4.6,yaw:-120,p:-4,on:'mid',dy:.45});S.c(251,{d:5,yaw:-100,p:7,on:'mid',dy:.3});
  S.c(262,{d:4.4,yaw:-40,p:0,on:0,dx:.6,dy:.3});S.c(272,{d:3.7,yaw:-26,p:-3,on:0,dx:.7,dy:.25,roll:-5});S.c(276,{d:4.2,yaw:-20,p:-2,on:0,dx:1,dy:.3});S.c(278,{cut:1,d:5.4,yaw:42,p:1,on:1,sm:1,dy:.3});S.c(291,{d:9,yaw:66,p:2,on:1,sm:1,dy:.8});
  S.c(294,{cut:1,d:4.7,yaw:80,p:0,on:[.6,1.5,3.2]});S.c(336,{d:4.2,yaw:98,p:-2,on:[-1.6,1.5,3.2]});
  // golpes
  [9,18,27,36].forEach(f=>S.snd(f,'step',.5));S.snd(45,'draw',.9);S.f('slash',47,{p:()=>G.joints(47).tip,a:-20,s:.7});S.snd(56,'dash',.6);
  [[60,65],[69,-8],[76,58]].forEach(([f,a])=>{S.f('slash',f,{p:()=>{const p=K.joints(f-6).mid;return[p[0]+.35,p[1]+.1,p[2]-.2]},a,s:1.15,dur:6});S.shake(f,7)});S.f('crack',60,{p:[-2.3,0,0],s:1.1,n:7});S.f('dust',60,{p:[-2.2,.1,0],s:.7,col:[205,190,160]});
  S.impact(86,3,K,'footA',{s:1});S.hit(86,K,'footA',{c:'ink',pw:1.6,sh:20});S.f('dust',96,{p:[2.4,.1,0],s:1,col:[205,190,160]});S.snd(98,'dash',.8);S.f('lines',99,{dur:6,a:0,n:36});
  S.hit(105,K,'footA',{c:'ink',pw:1.1});S.hit(110,K,'footA',{c:'ink',pw:1});S.hit(116,K,'footA',{c:'ink',pw:1.2});S.f('crack',116,{p:[3,0,0],s:1.4,n:9});S.hit(121,K,'footA',{c:'ink',pw:.9});S.impact(129,3,K,'footA',{inv:1,s:1.6});S.hit(129,K,'footA',{c:'ink',pw:1.8,sh:26});
  S.f('lines',132,{dur:6,rad:1,n:50});const bc=[176,158,124];S.f('hole',136,{p:[3.3,1.9,11.97],s:2.3});S.f('rocks',136,{p:[3.3,1.9,11.5],n:30,s:1.1,sz:1.6,vz:-5,col:bc,dur:40});S.f('dust',136,{p:[3.3,1.4,11],s:3.4,col:[205,188,156],dur:56,n:26});S.f('dust',140,{p:[3.3,.6,10],s:3.2,col:[212,196,166],dur:60,n:20});S.shake(136,38);S.snd(136,'boom',1);S.snd(136,'crash',1);S.snd(137,'glass',1);S.snd(141,'rubble',1);S.snd(152,'rubble',.5);
  S.snd(154,'ignite',1);S.snd(158,'charge',.6);S.f('burst',156,{p:()=>K.joints(156).footA,s:.5,c:'fi',dur:8});S.f('ring',164,{p:()=>[2.7,.05,0],s:2.6,n:[0,1,0],c:[255,140,30],g:[255,190,60],dur:14});S.snd(178,'dash',.9);S.f('dust',179,{p:[3.2,.3,8],s:2,col:[212,196,166]});
  ex.forEach(([f],i)=>{S.hit(f,K,'footA',{c:'fi',pw:1.05,sh:10});S.snd(f,'clang',.9);S.f('burst',f,{p:()=>K.joints(f).footA,s:.45,c:'st',dur:5})});
  S.snd(208,'fire',.8);S.hit(214,K,'footA',{c:'fi',pw:1.6,sh:18});br.forEach((f,i)=>{S.hit(f,K,i%3?'footA':'knA',{c:'fi',pw:.95+i*.05,sh:7})});S.f('lines',220,{dur:22,rad:1,n:44,c1:[255,180,60],c2:[255,240,200]});
  S.snd(243,'riser2',.5);S.impact(249,4,K,'footA',{c:'fi',s:1.2,gd:1});S.hit(249,K,'footA',{c:'fi',pw:1.9,sh:26});S.slam(249,()=>[2.7,.1,3.3],{s:2.9,rsz:.5,col:[134,116,86],dc:[212,196,166],rc:bc});
  S.snd(260,'charge',1);S.impact(273,3,K,'footA',{c:'fi',s:1.4});S.hit(273,K,'footA',{c:'fi',pw:2.1,sh:28});
  S.f('beam',276,{dur:20,a:f=>[Math.max(2.9,G.joints(f).hip[0]-7),G.joints(f).hip[1],3.2],b:f=>G.joints(f).hip,cs:[[[236,88,18],.62],[[255,160,34],.44],[[255,226,96],.26],[[255,252,220],.1]]});S.f('lines',277,{dur:16,rad:1,n:60,c1:[255,235,200]});S.snd(277,'dash',1);S.snd(275,'ignite',.8);S.snd(284,'fire',.8);
  S.f('pillar',295,{p:[62,0,3.2],s:7.5,dur:46,back:1});S.fla.push({f:294,d:7,a:.85,c:[255,236,190]});S.snd(294,'mega',.7);S.snd(295,'glass',.6);S.snd(300,'rubble',.6);S.shake(294,26);S.f('dome',295,{p:[60,2,3.2],s:16,dur:14,back:1});[305,315,326].forEach(f=>S.snd(f,'step',.5));
  return S.done()}

/* ===================== III. FINAL: RAYO vs FUEGO ===================== */
function scene3(){const B=mkB(),K=mkR(2);
  const S=Scene(336,[B,K],f=>({kind:'city',sky:hex('#d9cba8'),sky2:hex('#6f6660'),wall:hex('#a08c68'),gd:hex('#a8946e'),lit:1,storm:1,dark:Math.max(ss(150,160,f)*(f<186?.88:0),f<20?.12:0)}));
  B.el=f=>Math.max(.45,f<30?1:0,pulse(f,[[40,1.1,10],[90,1.1,50]]),f>148&&f<190?1.3:0,f>286?1:0);K.fire=f=>f<18?0:f>190&&f<268?.12:ss(18,30,f);
  S.fade=f=>f>=316?1:0;
  B.k(0,-3.4,'slam',{h:0}).k(16,-3.4,'slam',{e:'lin'}).k(30,-3.4,'power',{e:'io'}).k(38,-3.4,'start',{e:'io'}).k(46,-.9,'dash',{e:'in2'}).k(49,-.62,'jab',{e:'in2'}).k(56,-.55,'jab',{e:'lin'});
  K.k(0,3.2,'pocket',{h:180}).k(22,3.2,'pocket').k(31,3.2,'power',{e:'io'}).k(40,3.2,'start',{e:'io'}).k(46,1.0,'dash',{e:'in2'}).k(49,.52,'kmid',{e:'in2'}).k(56,.48,'kmid',{e:'lin'});
  const ex=[[62,'cross','block',0],[67,'block','khigh',1],[72,'knee','hgut',0],[77,'hhead','kmid',1],[82,'kmid','block',0],[87,'upper','upper',2]];let bx=-.45,kx=.5;
  ex.forEach(([f,b,k,w],i)=>{B.k(f-2.6,bx-(w!=1?.15:0),w==1?'guard':(b=='kmid'||b=='knee'?'kwind':'wind'),{e:'out'});K.k(f-2.6,kx+(w!=0?.15:0),w==0?'guard':(k=='khigh'||k=='kmid'?'kwind':'upwind'),{e:'out'});bx+=w==1?-.12:.12;kx+=w==0?.12:-.1;B.k(f,bx,b,{e:'in2'});K.k(f,kx,k,{e:'in2'})});
  // teletransporte: choques subiendo por la avenida
  const Z=[[96,-1.6,2.4],[102,2.2,4.2],[108,-2.6,6.2],[114,1.8,8.4],[120,-1.2,10.6],[126,.6,12.6]];
  Z.forEach(([f,x,y],i)=>{const s=i%2?1:-1;B.k(f-2,x-2.2*1,'dash',{y:y-.8+.5*s,rot:-20,z:s*.5,e:'lin'});B.k(f,x-.48,i%2?'cross':'kmid',{y,z:0,e:'in2'});B.k(f+1.6,x-.7,i%2?'cross':'kmid',{y,e:'out'});
    K.k(f-2,x+2.2,'dash',{y:y+.8-.5*s,rot:-20,z:-s*.5,e:'lin'});K.k(f,x+.48,i%2?'kmid':'khigh',{y,z:0,e:'in2'});K.k(f+1.6,x+.7,i%2?'kmid':'khigh',{y,e:'out'})});
  B.k(134,-2.9,'hover',{y:13.4,e:'out'}).k(150,-3.1,'power',{y:13.6,e:'io'}).k(162,-3.3,'chamber',{y:13.6,rot:20,e:'io'}).k(166,-3.4,'upwind',{y:13.6,e:'io'}).k(174,-.62,'jab',{y:13.6,rot:18,e:'in'}).k(186,-.5,'jab',{y:13.6,rot:18,e:'lin'}).k(190,-1.8,'hhead',{y:12,rot:-20}).k(200,-3,'fall',{y:.02,rot:-60,e:'in2'}).k(222,-3,'kneel',{e:'io'}).k(248,-3,'kneel',{e:'lin'}).k(262,-2.95,'stand',{e:'io'}).k(276,-2.95,'power',{e:'io'}).k(290,-2.95,'start',{e:'io'}).k(299,-3.05,'start',{e:'lin'}).k(309,-1.4,'dash',{e:'in2'}).k(313,-.62,'jab',{e:'in2'}).k(336,-.6,'jab',{e:'lin'});
  K.k(134,2.9,'hover',{y:13.4,e:'out'}).k(150,3.1,'power',{y:13.6,e:'io'}).k(166,3.4,'chamber',{y:13.6,e:'io'}).k(174,.55,'kmid',{y:13.6,rot:14,e:'in'}).k(186,.45,'kmid',{y:13.6,rot:14,e:'lin'}).k(190,1.8,'hgut',{y:12,rot:-20}).k(200,3,'fall',{y:.02,rot:-60,e:'in2'}).k(224,3,'kneel',{e:'io'}).k(252,3,'kneel',{e:'lin'}).k(266,2.95,'pocket',{e:'io'}).k(280,2.95,'power',{e:'io'}).k(292,2.95,'start',{e:'io'}).k(299,3.05,'start',{e:'lin'}).k(309,1.4,'dash',{e:'in2'}).k(313,.52,'kmid',{e:'in2'}).k(336,.5,'kmid',{e:'lin'});
  // camara
  S.c(0,{d:9.5,yaw:-52,p:3,on:0,dy:1.6});S.c(16,{d:6,yaw:-34,p:-2,on:0,dy:.5});S.c(30,{d:6.6,yaw:0,p:1,on:'mid',dy:.6});S.c(40,{d:7,yaw:20,p:0,on:'mid',dy:.7,roll:3});S.c(49,{d:3.9,yaw:38,p:-2,on:'mid',dy:.2,roll:-4});S.c(58,{d:4.1,yaw:80-20,p:0,on:'mid',dy:.2});S.c(74,{d:4.3,yaw:180-20,p:3,on:'mid',dy:.25,roll:3});S.c(89,{d:4.6,yaw:300,p:0,on:'mid',dy:.3,roll:-3});
  S.c(100,{d:6.4,yaw:342,p:-12,on:'mid',sm:8,dy:.2});S.c(114,{d:6.8,yaw:392,p:-14,on:'mid',sm:8,roll:5});S.c(127,{d:6.6,yaw:340,p:-6,on:'mid',sm:8,roll:-4});S.c(140,{d:9.6,yaw:332,p:-2,on:'mid',sm:6,dy:.1});S.c(166,{d:8.4,yaw:352,p:0,on:'mid',sm:6,dy:.1,roll:3});S.c(174,{d:3.8,yaw:376,p:1,on:[0,14.7,0],roll:-4});S.c(185,{d:3.3,yaw:392,p:0,on:[0,14.7,0]});
  S.c(186,{cut:1,d:16,yaw:-70,p:16,on:[4,5,0],lens:.9});S.c(206,{d:17,yaw:-56,p:12,on:[2,3,0],lens:.9});S.c(207,{cut:1,d:9,yaw:-48,p:9,on:'mid',dy:.7});S.c(250,{d:7.4,yaw:-14,p:3,on:'mid',dy:.6});S.c(288,{d:7,yaw:30,p:0,on:'mid',dy:.55});S.c(301,{d:7,yaw:20,p:0,on:'mid',dy:.5});S.c(313,{d:3.9,yaw:-8,p:-3,on:[0,1.3,0],roll:-4});S.c(336,{d:3.9,yaw:-8,p:-3,on:[0,1.3,0]});
  // efectos
  S.fla.push({f:0,d:9,a:.95,c:[225,250,255]});S.f('bolt',0,{a:[-3.3,20,1],b:[-3.3,0,0],dur:14,s:.12,br:7});S.f('bolt',7,{a:[-3.1,20,1],b:[-3.3,0,0],dur:7,s:.07,br:5});S.fla.push({f:7,d:4,a:.4,c:[200,245,255]});S.slam(0,[-3.4,.1,0],{s:3.2,sh:34,dc:[190,172,136],rc:[140,122,94],col:[92,78,58],pit:[112,96,70]});S.snd(0,'thunder',1);
  S.snd(18,'ignite',.8);S.snd(24,'riser',.8);S.f('ring',30,{p:[3.2,.05,0],s:2.2,n:[0,1,0],c:[255,130,30],g:[255,190,60],dur:12});S.f('ring',30,{p:[-3.4,.05,0],s:2.2,n:[0,1,0],c:[60,220,255],g:[120,240,255],dur:12});
  S.snd(41,'dash',1);S.f('bolt',42,{a:[-3.4,.4,0],b:[-.8,1.2,0],dur:6,s:.05});S.impact(49,4,B,'handA',{c:'cy',s:1.3});S.hit(49,B,'handA',{c:'cy',pw:1.8,sh:22});S.f('burst',53,{p:[0,1.3,0],s:1.3,c:'fi',dur:9});S.f('ring',53,{p:[0,1.2,0],s:4.5,n:[1,.2,.2],c:[255,255,255],g:[90,225,255],dur:12,w:.06});S.f('crack',49,{p:[0,0,0],s:2.6,col:[92,78,58]});S.f('dust',53,{p:[0,.1,.4],s:1.3,back:1,col:[190,172,136]});
  ex.forEach(([f,b,k,w])=>{const F=w==1?K:B,po=w==1?k:b,j=po=='cross'?'handB':po=='knee'?'knA':po[0]=='k'?'footA':'handA';S.hit(f,F,j,{c:w==1?'fi':'cy',pw:1.15,sh:12})});S.impact(87,2,B,'handA',{c:'cy',inv:1,s:1});
  Z.forEach(([f,x,y],i)=>{const p=[x,y+1.1,0];S.f('burst',f,{p,s:1.25,c:i%2?'fi':'cy',dur:8});S.f('star',f,{p,s:.6,c:i%2?'fi':'cy',dur:3});S.f('ring',f,{p,s:3,n:[.6,.5,.4],c:[255,255,255],g:i%2?[255,150,40]:[80,225,255],dur:9,w:.05});S.shake(f,13);S.snd(f-2,'dash',.6);S.snd(f,'heavy',.8);S.snd(f,i%2?'fire':'zap',.7);const q=Z[i-1]||[0,0,.8];
    S.f('bolt',f-3,{a:[q[1]-.5,q[2]+1,.4],b:[x-.4,y+1,0],dur:6,s:.05,br:2});S.f('beam',f-3,{dur:6,a:()=>[q[1]+.5,q[2]+1.2,-.4],b:()=>[x+.4,y+1.1,0],cs:[[[240,100,20],.16],[[255,190,60],.09],[[255,245,190],.04]]})});
  S.snd(140,'charge',1);S.snd(142,'riser',1);for(let i=0;i<8;i++){S.f('bolt',144+i*3,{a:()=>B.joints(150).mid,b:[-3.1+(h1(i)-.5)*5,14.4+(h1(i+9)-.5)*5,0],dur:4,s:.04,br:2})}S.f('ring',150,{p:[3.1,14.4,0],s:3,n:[.3,.2,1],c:[255,130,30],g:[255,190,60],dur:14});S.f('ring',150,{p:[-3.1,14.4,0],s:3,n:[.3,.2,1],c:[60,220,255],g:[120,240,255],dur:14});
  const cp=[0,14.75,0];S.snd(168,'dash',1);S.f('lines',167,{dur:7,a:0,n:60,c1:[255,240,220],c2:[120,230,255]});S.impact(174,6,cp,0,{c:'cy',s:1.5,inv:1,each:1});S.impact(180,3,cp,0,{c:'fi',s:1.6,each:1});S.f('star',183,{p:cp,s:2.4,c:'cy',dur:6});S.snd(174,'boom',1);S.snd(174,'thunder',.8);S.shake(174,22);S.shake(183,30);
  S.fla.push({f:185,d:14,a:1});S.f('dome',186,{p:[0,11,0],s:26,dur:26});S.f('ring',187,{p:[0,.2,0],s:26,n:[0,1,0],c:[255,255,255],g:[255,190,90],dur:22,w:.3});S.snd(186,'mega',1);S.snd(188,'glass',1);S.snd(192,'rubble',.8);S.snd(203,'rubble',.8);S.shake(186,50);S.shake(196,24);
  S.f('crack',200,{p:[0,0,0],s:5.4,n:18,col:[92,78,58],pit:[112,96,70]});for(const x of[-3,3])S.slam(200,[x,.1,0],{s:2,dc:[200,182,146],rc:[140,122,94],col:[92,78,58]});S.f('dust',198,{p:[0,.2,1.5],s:3.4,dur:52,n:26,back:1,col:[190,172,136],up:.5});S.f('rocks',200,{p:[0,3,0],n:30,s:1.3,sz:1.2,dur:60,col:[140,122,94]});
  S.f('dust',207,{p:[0,.1,3],s:2.8,dur:60,n:14,back:1,col:[200,184,150],up:.4});S.snd(250,'hum',.6);S.snd(268,'ignite',.8);S.snd(268,'zap',.6);S.snd(272,'riser',1);S.f('ring',276,{p:[2.95,.05,0],s:2.6,n:[0,1,0],c:[255,130,30],g:[255,190,60],dur:14});S.f('ring',276,{p:[-2.95,.05,0],s:2.6,n:[0,1,0],c:[60,220,255],g:[120,240,255],dur:14});
  S.snd(300,'dash',1);S.f('lines',301,{dur:12,a:0,n:50});S.impact(313,3,B,'handA',{c:'cy',s:1.4});S.snd(313,'heavy',1);S.snd(313,'boom',1);return S.done()}

const SC=[scene1(),scene2(),scene3()];
{const S=SC[2],a=222,n=44,k=1.72;S.len=336-Math.round(n*(k-1));S.map=f=>f<a?f:f<a+n?a+(f-a)*k:f+n*(k-1);S.inv=f=>f<a?f:f<a+n*k?a+(f-a)/k:f-n*(k-1)}
const TOTAL=SC.reduce((a,s)=>a+s.len,0);
// un tajo por cada movimiento rapido de la espada, en el fotograma de maxima velocidad de la punta
for(const S of SC)for(const F of S.ch)if(F.sword){const v=f=>{if(F.hide&&(F.hide(f)||F.hide(f-1)))return 0;const a=F.joints(f+.5),b=F.joints(f-.5);return Math.hypot(...[0,1,2].map(i=>(a.tip[i]-a.handA[i])-(b.tip[i]-b.handA[i])))};let last=-9;for(let f=1;f<S.len-1;f++){const c=v(f);if(c>.28&&c>=v(f-1)&&c>v(f+1)&&f-last>3){S.sfx.push([f,'slash',Math.min(1,.55+c*.45)]);last=f}}}
window.EVENTS=()=>{let o=0;const r=[];for(const s of SC){for(const[f,n,v]of s.sfx)r.push([(o+(s.inv?s.inv(f):f))/FPS,n,v]);o+=s.len}return r};
window.seek=f=>{f=clamp(f,0,TOTAL-1);let i=0;while(f>=SC[i].len){f-=SC[i].len;i++}main.setTransform(1,0,0,1,0,0);main.globalAlpha=1;render(SC[i],SC[i].map?SC[i].map(f):f)};
