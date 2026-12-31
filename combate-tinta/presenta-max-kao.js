'use strict';
// Presentacion de MAX y KAO: cada uno ensenia sus poderes. Nadie gana.
function demo(){const B=new Fighter({name:'max',col:hex('#c8352f'),acc:[255,170,90],seed:1}),R=new Fighter({name:'kao',col:hex('#14a77c'),acc:[120,255,205],seed:2});Object.assign(B,{label:'MAX',vest:MAX,voice:'max',color:'fi'});Object.assign(R,{label:'KAO',vest:KAO,voice:'kao',color:'ja'});
const S=Scene(0,[B,R],f=>({kind:'city',mix:0,world:()=>'forest'})),C=Coreo(S),X=Luz(S,{mundos:{forest:{m:[196,206,226],l:[255,190,120],k:.24,motas:['jade','oro'],n:70,v:[10,20,40]}}}),K=Cine(S,C),{mv,hold,cam,last}=C;S.jumps=[];S.auto=0;const M=PoderMax(S,C,X,K,B,R),Q=PoderKao(S,C,X,K,R,B),T={},W=[];
B.k(0,-1.5,'stand',{h:-38});R.k(0,1.5,'stand',{h:218});
mv(B,14,'power',{e:'xo'});M.calor(8,40);S.vox(14,B,'yaah',.9);S.f('gas',14,{p:()=>pie(B,14),plano:'suelo',s:3,c:'naranja'});S.snd(14,'cine',.7);
mv(R,34,'raise',{e:'xo'});S.vox(33,R,'hyah',.9);S.f('gas',34,{p:()=>pie(R,34),plano:'suelo',s:3,c:'jade'});S.snd(34,'ondagas',1);S.snd(34,'clang',.8);S.f('lenguas',30,{F:R,end:52,c:'jade',explota:[34],back:1});S.f('lenguas',10,{F:B,end:30,c:'naranja',explota:[14],back:1});
mv(B,48,'guard',{h:0,e:'io'});mv(R,48,'guard',{h:180,e:'io'});let f=48;
T.emb=f;f=M.embestida(f);mv(R,f+8,'guard',{e:'io'});f+=9;
T.lan=f;f=Q.lanza(f,{});mv(B,f,'guard',{e:'io'});f+=3;
T.pre=f;f=M.presa(f,5);mv(R,f+6,'guard',{e:'io'});f+=5;
T.tel=f;f=Q.tele(f,4,{arriba:1});mv(B,f+6,'guard',{y:0,e:'io'});f+=5;
T.ond=f;f=M.onda(f,'hgut');mv(R,f+4,'guard',{e:'io'});f+=4;
T.tor=f;f=Q.tornado(f,5);mv(B,f+6,'guard',{e:'io'});f+=6;
T.ter=f;f=M.terremoto(f,{col:[92,84,80]});mv(R,f+4,'guard',{e:'io'});f+=4;
T.pic=f;f=Q.picado(f);mv(B,f+5,'guard',{e:'io'});f+=4;
T.tra=f;f=Q.trampa(f);T.sha=f;f=Q.shaolin(f,7);mv(B,f+5,'guard',{e:'io'});f+=4;
T.mol=f;f=M.molino(f,4,{roca:[92,84,80],polvo:[150,140,130]});mv(R,f+5,'guard',{e:'io'});f+=6;
T.dob=f;const d0=f,dh=d0+30;mv(R,d0+16,'guard',{e:'io'});f=M.doble(d0);const dx=last(R).x;
// los dos chocan: el sombrero contra los punios
const e=dh+14;mv(R,dh+8,'fall',{x:dx+3.5,y:1.2,rot:-60,e:'out'});mv(R,dh+18,'land',{x:dx+4.6,y:0,rot:0,e:'in2'});S.snd(dh+18,'thud',.8);mv(B,dh+16,'guard',{e:'io'});mv(R,dh+36,'guard',{x:dx+2.4,e:'io'});mv(B,dh+42,'stand',{h:-28,e:'io'});mv(R,dh+46,'stand',{h:208,e:'io'});const fin=dh+84;hold(B,fin);hold(R,fin);S.f('lenguas',dh+40,{F:B,end:fin,c:'naranja',explota:[dh+46],back:1});S.f('lenguas',dh+40,{F:R,end:fin,c:'jade',explota:[dh+46],back:1});M.calor(dh+40,fin);S.snd(dh+46,'cine',.7);S.snd(dh+46,'ondagas',1);S.snd(dh+48,'fireloop',.6,30);
const P=(a,b,c)=>{K.plano(a,b);if(c)cam(a+c[0],c[1])},m=(d,y,p=-3,dy=.7,r=0)=>({on:'mid',d,yaw:y,p,dy,roll:r});
cam(0,{on:0,d:3,yaw:14,p:-8,dy:.5});cam(22,{on:0,d:2.5,yaw:6,p:-6,dy:.5});P(23,{on:1,d:3,yaw:-14,p:-8,dy:.55},[20,{on:1,d:2.6,yaw:-6,p:-5,dy:.55}]);
P(T.emb,m(6,4),[13,m(4.6,-6,-3,.6,4)]);P(T.lan,m(5.4,14),[20,m(5.8,2)]);P(T.pre+4,m(3.9,-16,-3,.5,-4),[22,m(3.7,-8,-4,.5)]);cam(T.tel-6,m(5.6,0,-5,.9));P(T.tel,m(4.8,12,-3,.7),[22,m(4.6,-12,-4,.8,4)]);cam(T.tel+44,m(5,0,-5,1));P(T.ond,{on:0,d:3.4,yaw:-26,p:-6,dy:.4,roll:5},[13,m(5.6,-4)]);P(T.tor+3,m(6.6,4,-7,1.5,-3),[30,m(6.8,-8,-9,1.7,4)]);P(T.ter+2,m(6.4,-6,-6,1.2),[14,m(6,-2,4,1.0)]);cam(T.ter+22,m(7.4,4,24,.3));cam(T.ter+40,m(7.4,10,14,.6));P(T.pic+2,m(6,6,-8,1.5,-4),[16,m(4.8,-4,-3,.7)]);P(T.tra,m(5,-12,3,.4),[22,m(4.8,-4,0,.6)]);P(T.sha+1,m(4.2,14,-3,.6,3),[24,m(4,-12,-3,.6,-3)]);P(T.mol+4,m(5.4,-4,-5,.9),[50,m(6,8,6,.7)]);P(d0+3,{on:0,d:2.9,yaw:-28,p:-10,dy:.45,roll:6},[20,{on:0,d:3.2,yaw:-20,p:-8,dy:.45}]);cam(dh+1,m(4.6,-2,-4,.6));cam(dh+10,m(6.4,2));P(dh+34,m(6,0,-6,.8),[50,m(5,0,-8,.8)]);
S.jumps.sort((a,b)=>a-b);W.push([T.emb+11,T.emb+13.6,6],[T.lan+15,T.lan+17,5],[T.ter+16,T.ter+19.6,5],[T.ter+20.5,T.ter+24,3],[T.pic+15,T.pic+18.6,5],[T.tra+26,T.tra+30,3],[dh-4,dh-.4,9],[dh+.4,dh+3,5]);
C.time(DEMO_S,[...W.map(([a,b,k])=>[a,b,k,{y:8}]),[dh+48,fin,1]]);C.life(.75,.75);S.hud=makeHud(S,{show:[-20,fin],wins:[[],[]],from:80,clock:[[0,fin]],signs:[{f:6,d:18,t:'MAX',size:190,y:430,c:'#ff9a5a'},{f:27,d:18,t:'KAO',size:190,y:430,c:'#5affc4'},{f:dh+46,d:34,t:'MAX VS KAO',size:130,y:430}]});S.done();S.len=S.total;return S}
const DEMO_S=34;build([demo()]);
