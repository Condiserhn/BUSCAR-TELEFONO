'use strict';
// __TITULO__. Plantilla: funciona tal cual; cambia la historia y conserva el orden de los bloques.
const DUR=__DUR__,ROUND='__ROUND__',GANA='ZERO ASOLUTO'; // segundos exactos, rotulo y ganador
function pelea(){
// otros personajes: luchador('VERDE','#2f9a4c','#9dffb0',{voz:'azul',bufanda:'#1c2b1e',golpe:'cy'})
const B=mkB(),R=mkR(2);B.label='ZERO ASOLUTO';R.label='ALAKRAM';B.traje='zero';R.traje='alakram';R.scarf=hex('#b01a2c');B.color='cy';R.color='fi';B.sword=1;B.swOn=()=>false;
// dos escenarios siempre: se empieza en uno y un golpe atraviesa al otro. Mundos: 'forest','desert','snow','troya' o null = ciudad gris
let W=()=>null;const S=Scene(0,[B,R],f=>({kind:'city',mix:.5,world:()=>W(f)}));
const C=Coreo(S),{mv,hold,atk,tp,shield,chain,float,xray,pant,cam}=C;
/* ----- poderes y gestos por fotograma ----- */
B.ice=f=>f<60||(f>150&&f<200)?1:0;B.el=f=>f>215&&f<262?1:.15;R.fire=f=>ss(96,106,f)*(1-ss(314,326,f));
B.face=f=>f<300?'grit':'smirk';R.face=f=>f<96?'calm':f<318?'grit':'pain';
/* ----- 1. arranque: el golpe ya va en el aire ----- */
B.k(0,-4,'start',{h:0});R.k(0,1.6,'guard',{h:180});mv(B,6,'dash',{x:.1,e:'in2'});S.snd(0,'dash',1);
atk(10,B,R,'jab','plean',{dodge:1});atk(17,B,R,'cross','block');atk(24,B,R,'khigh','hhead',{pw:1.1});atk(31,B,R,'knee','hgut',{pw:1.1});atk(39,B,R,'upper','hup',{pw:1.6,yD:.6,push:.6});
mv(R,50,'land',{e:'in2'});S.snd(50,'thud',.8);mv(B,52,'guard',{e:'io'});
/* ----- 2. contraataque de fuego y cadena ----- */
mv(R,94,'angry',{e:'io'});mv(R,99,'roarp',{e:'xo'});S.f('rage',97,{F:R,end:128,k:1});S.snd(97,'ignite',1);S.snd(97,'boom',.6);S.vox(98,R,'aargh',1);float(98,112,[1.9,.2,0],{n:30});S.shake(97,18);
hold(B,118);hold(R,114);chain(118,R,B,132,142);atk(141,R,B,'upper','hup',{pw:1.9,yD:1.4,sh:24});S.impact(141,3,R,'handA',{c:'fi',s:1.2});W=C.breakTo(144,149,null,'forest'); // el gancho lo lanza a traves del suelo roto y salen en el bosque
mv(B,154,'land',{e:'in2'});S.snd(154,'thud',.9);pant(158,B);
/* ----- 3. escudo, teletransportes y rayos X ----- */
shield(166,170,B);atk(170,R,B,'khigh','block',{pw:1.1});atk(178,B,R,'kmid','hgut',{pw:1.2,push:.5});
{const r=C.last(R);tp(188,B,r.x+1.3,0,r.z,'wind',{h:180});atk(192,B,R,'cross','hhead',{pw:1.3});}
tp(204,R,C.last(B).x,2.2,0,'axeup',{h:180});atk(210,R,B,'axe','hgut',{pw:1.5,y:.1});S.slam(210,()=>[B.joints(210).hip[0],.1,0],{s:1.8,col:[10,18,24],rc:[70,84,86],dc:[120,136,138]});
mv(B,222,'power',{e:'io'});for(const f of[224,232,240])S.f('bolt',f,{a:[C.last(B).x+.4,18,0],b:C.J(B,'handA',f),dur:7,s:.1,br:6});S.snd(224,'thunder',.9);hold(R,250);
atk(256,B,R,'cross','hhead',{pw:2,sh:26,push:.8});S.impact(256,3,B,'handB',{c:'cy',s:1.3,inv:1});xray(259.4,B,R,{kind:'craneo'});
/* ----- 4. final ----- */
for(let i=0;i<8;i++)atk(272+i*4,B,R,['jab','cross','khigh','knee'][i%4],i%2?'hgut':'hhead',{pw:1+i*.05,push:.05,n:2});
atk(312,B,R,'upper','hup',{pw:2,yD:2.2,push:.8,sh:28});float(312,322,[C.last(R).x,.4,0],{n:34});mv(R,326,'fall',{y:.1,rot:-70,e:'in2'});mv(R,334,'lie',{rot:-90,y:0,h:C.last(R).h,e:'out'});S.snd(327,'thud',1);S.shake(327,16);
mv(B,330,'stand',{e:'io'});hold(R,430);mv(B,430,'stand',{e:'lin'});
/* ----- camara: una sola toma ----- */
cam(0,{on:'mid',d:4.2,yaw:30,p:-3,dy:.35,roll:4});cam(14,{on:'mid',d:3.6,yaw:4,p:-1,dy:.4,roll:-3});cam(40,{on:'mid',d:4.4,yaw:-20,p:2,dy:.35});cam(98,{on:1,d:3.6,yaw:-42,p:-5,dy:.4});cam(122,{on:'mid',d:6,yaw:-10,p:1,dy:.4});cam(142,{on:'mid',d:4.4,yaw:14,p:-3,dy:.4,roll:-3});cam(172,{on:'mid',d:4.4,yaw:36,p:1,dy:.35});cam(210,{on:'mid',d:5.2,yaw:-6,p:7,dy:.4,roll:3});cam(240,{on:0,d:5,yaw:24,p:-5,dy:.9});cam(256,{on:'mid',d:4,yaw:2,p:0,dy:.4});cam(260,{on:1,d:4.4,yaw:4,p:0,dy:.3});cam(272,{on:'mid',d:3.9,yaw:-6,p:0,dy:.4});cam(296,{on:'mid',d:4.2,yaw:-34,p:0,dy:.35,roll:-3});cam(318,{on:'mid',d:5,yaw:-8,p:-5,dy:.4});cam(352,{on:0,d:3.4,yaw:20,p:-2,dy:.4});cam(430,{on:0,d:8,yaw:46,p:16,dy:1});
/* ----- tiempo, vida y marcador ----- */
C.time(DUR,[[6,11,8,{y:18}],[99,106,5,{y:14}],[259.4,259.8,162,1],[312.5,317,7,{y:-14}],[318,319.4,18,{g:1}],[350,430,1]]);
C.life(.72,1); // danio total de [izquierda, derecha]; 1 = pierde
const KO=328;S.hud=makeHud(S,{show:[-20,KO+70],wins:[[KO+2],[]],from:DUR,clock:[[0,KO]],signs:[{o:4,d:32,t:ROUND,size:160},{o:38,d:24,t:'FIGHT!',fire:1},{f:KO,d:26,t:'K.O.',fire:1,size:320},{f:KO+34,d:50,t:ROUND,size:92,y:392},{f:KO+37,d:46,t:GANA+' GANA',size:GANA.length>9?96:120,c:GANA===B.label?'#6fb0f0':'#f0606c',y:520}]});
S.outs=[[5,'__VOZ__',1],[39,'an_fight',1]];S.snd(KO+1,'an_ko',1);
S.done();S.len=S.total;return S}
build([pelea()]);
