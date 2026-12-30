'use strict';
let SEED=1;
function Scene(len,ch,env){const S={len,ch,env,cam:[],fx:[],imp:[],shk:[],fla:[],sfx:[],late:[]};
  S.c=(f,o)=>{const p=S.cam[S.cam.length-1]||{};S.cam.push({f,d:o.d??p.d,yaw:o.yaw??p.yaw??0,p:o.p??p.p??3,roll:o.roll??0,lens:o.lens??1,on:o.on??p.on??'mid',dx:o.dx,dy:o.dy,sm:o.sm,cut:o.cut})};
  S.f=(t,f,o)=>S.late.push(()=>{for(const k of['p','a','b'])if(typeof o[k]=='function'&&t!='beam'&&t!='chain')o[k]=o[k]();S.fx.push({t,f,seed:SEED++*37%9973,...o})});
  S.snd=(f,n,v=1,d=0)=>S.sfx.push([f,n,v,d]);S.shake=(f,a)=>S.shk.push({f,a});
  // golpe completo: estallido + sacudida + sonido
  S.hit=(f,F,j,o={})=>{const p=()=>F.joints(f)[j],w=o.pw??1;S.f('burst',f,{p,s:.62*w,c:o.c||'cy',dur:5+3*w});S.shake(f,(o.sh??12)*w);if(S.gore){const V=j==='mid'?F:S.ch[0]===F?S.ch[1]:S.ch[0],st=j==='mid',vi=S.ch.indexOf(V),A=st?S.ch[1-vi]:F,blk=!!o.blk;S.dmg.push({f,v:vi,w:blk?.12:o.cut||st?w*1.5:w,blk});
      if(!blk){S.late.push(()=>{const P=F.joints(f)[j],a=A.joints(f).hip,b=V.joints(f).hip,l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,d=[(b[0]-a[0])/l,0,(b[2]-a[2])/l],k=Math.min(1.5,Math.max(.25,(w-.55)*(o.cut||st?1.25:.9)));S.fx.push({t:'blood',f:f+.4,p:P,d,k,fan:o.cut?2.3:1.4,seed:SEED++*37%9973});if(b[1]<4.5)S.fx.push({t:'stain',f:f+9,p:[b[0]+d[0]*.7,0,b[2]+d[2]*.7],s:.3+.45*k,n:Math.round(3+8*k),seed:SEED++*37%9973});
        if(w>1.05||o.cut||st){const r=rng(SEED*7),S1=[['hip','mid'],['mid','neck'],['shA','elA'],['elA','handA'],['shB','elB'],['hpA','knA'],['hpB','knB'],['neck','head'],['neck','head']],q=S1[Math.floor(r()*S1.length)];(V.wounds||(V.wounds=[])).push({f,a:st?'mid':q[0],b:st?'neck':q[1],t:st?.1:r(),o:(r()-.5)*.05,l:(o.cut?.13:.05)+r()*.04,g:(r()<.5?-1:1)*(.35+r()*.8),k:.5+r()})}});if(w>1.25||o.cut||st)S.snd(f,o.cut||st?'stab':'squish',Math.min(1,.4+.35*w))}
      // voces: grito del que ataca y quejido del que recibe
      S.vox(f-2,A,w>1.7?'yaah':h1(f)>.5?'hyah':'haah',.55+.25*w);if(!blk)S.vox(f+1,V,w>1.55?'aargh':'ugh',.5+.3*w)}
    S.snd(f-3,'whoosh',.35+.2*w);S.snd(f,o.snd||(w>1.3?'heavy':'punch'),Math.min(1,.5+.3*w));if(o.c=='fi')S.snd(f,'fire',.5*w);if(o.c=='cy')S.snd(f,'zap',.4*w);if(o.c=='st')S.snd(f,'clang',.8);
    if(o.ring)S.f('ring',f,{p,s:o.ring,n:o.n||[1,.25,.15],...(o.rc||{})})};
  S.dmg=[];const lv=new Map();S.vox=(f,F,n,v=1)=>{const k=F.name+(n=='ugh'||n=='aargh'?'d':'a'),gap=n=='aargh'?14:n=='ugh'?9:15;if(S.mute&&S.mute(f,F))return;if(f-(lv.get(k)??-99)<gap)return;lv.set(k,f);S.snd(f,'v_'+F.name+'_'+n,Math.min(1,v))};
  S.impact=(f,n,F,j,o={})=>S.late.push(()=>{S.imp.push({f,n,p:Array.isArray(F)?F:F.joints(f)[j],s:o.s||1.1,seed:SEED++*37%9973,...o});});
  S.slam=(f,p,o={})=>{const s=o.s||2.2;S.f('crack',f,{p:()=>{const q=typeof p=='function'?p():p;return[q[0],0,q[2]]},s,pit:o.pit,rings:o.rings??1,col:o.col});S.f('dust',f,{p,s:s*.75,col:o.dc,n:20,back:1});S.f('rocks',f,{p,n:o.n||14,s:.55+s*.16,sz:(.5+s*.2)*(o.rsz||1),col:o.rc});S.shake(f,o.sh||30);S.snd(f,'boom',.9);S.snd(f,'crash',.6);S.snd(f+3,'rubble',.7)};
  S.done=()=>{S.late.forEach(x=>x());return S};return S}

const BLUE='#2a6cb4',RED='#d01f38';
const mkR=n=>new Fighter({name:'rojo',col:hex(RED),acc:[255,120,96],scarf:hex('#2b1c2c'),seed:n});
const mkB=()=>new Fighter({name:'azul',col:hex(BLUE),acc:[70,225,255],seed:1});
const pulse=(f,a)=>a.reduce((m,[x,k,d])=>Math.max(m,f>=x&&f<x+d?k*(1-(f-x)/d):0),0);


// termina un corto: tajos automaticos de espada, eventos de sonido y acceso por fotograma
let SC,TOTAL;
function build(list){SC=list;TOTAL=SC.reduce((a,s)=>a+s.len,0);
// un tajo por cada movimiento rapido de la espada, en el fotograma de maxima velocidad de la punta
for(const S of SC)for(const F of S.ch)if(F.sword){const v=f=>{if(!F.armed(f)||!F.armed(f-1)||F.hidden(f)||F.hidden(f-1)||(F.cuts&&F.cuts.some(c=>Math.abs(f-c)<1.6)))return 0;const a=F.joints(f+.5),b=F.joints(f-.5);return Math.hypot(...[0,1,2].map(i=>(a.tip[i]-a.handA[i])-(b.tip[i]-b.handA[i])))};let last=-9;for(let f=1;f<S.len-1;f++){const c=v(f);if(c>.28&&c>=v(f-1)&&c>v(f+1)&&f-last>3){S.sfx.push([f,'slash',Math.min(1,.55+c*.45)]);last=f}}}
// electricidad en cada rayo y fondo de fuego/electricidad mientras el poder esta activo
for(const S of SC)if(S.auto){let l=-9;for(const e of[...S.fx].filter(e=>e.t=='bolt').sort((a,b)=>a.f-b.f))if(e.f-l>=2){S.sfx.push([e.f,e.s>=.08?'bolt':'zap',e.s>=.08?1:Math.min(1,.55+e.s*6)]);l=e.f}
 for(const F of S.ch)for(const[k,n,th,v]of[['el','elecloop',.6,.35],['fire','fireloop',.5,.22]])if(F[k]){let a=-1;for(let f=0;f<=S.len;f++){const on=f<S.len&&F[k](f)>th;if(on&&a<0)a=f;if(!on&&a>=0){if(f-a>6)S.sfx.push([a,n,v,f-a]);a=-1}}}}
window.EVENTS=()=>{let o=0;const r=[];for(const s of SC){for(const[f,n,v,d]of s.sfx)r.push([(o+(s.inv?s.inv(f):f))/FPS,n,v,(d||0)/FPS]);o+=s.len}return r};
window.seek=f=>{f=clamp(f,0,TOTAL-1);let i=0;while(f>=SC[i].len){f-=SC[i].len;i++}main.setTransform(1,0,0,1,0,0);main.globalAlpha=1;render(SC[i],SC[i].map?SC[i].map(f):f)};}
