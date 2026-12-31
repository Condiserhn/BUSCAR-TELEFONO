# Efectos por capas con grabaciones CC0 (carpeta sonidos/), sincronizados con events.json. Sin musica ni reverberacion.
import numpy as np, json, sys, wave, subprocess, os
SR=44100; D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sonidos'); ev=json.load(open(sys.argv[1])); T=ev['total']; N=int(T*SR); R=np.random.default_rng(11)
FN={os.path.splitext(f)[0]:os.path.join(D,f) for f in os.listdir(D) if f.endswith(('.mp3','.flac'))}; _c={}
def smp(n):
    if n not in _c:
        x=np.frombuffer(subprocess.run([os.environ.get('FFMPEG','ffmpeg'),'-v','error','-i',FN[n],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float); _c[n]=x/np.abs(x).max()
    return _c[n]
def dip(x,f0=215,q=.75,db=-9):  # quita la resonancia 'hueca'
    X=np.fft.rfft(x,len(x)+2048); f=np.maximum(np.fft.rfftfreq(len(x)+2048,1/SR),1); return np.fft.irfft(X*10**(db/20*np.exp(-(np.log2(f/f0)/q)**2)))[:len(x)]
def eq(x,lo=0,hi=0):
    X=np.fft.rfft(x,len(x)+2048); f=np.maximum(np.fft.rfftfreq(len(x)+2048,1/SR),1)
    if lo:X=X/np.sqrt(1+(lo/f)**6)
    if hi:X=X/np.sqrt(1+(f/hi)**6)
    return np.fft.irfft(X)[:len(x)]
# capa: muestra, ganancia, tono, filtros, corte (s) y caida; devuelve (senal, indice del pico)
def L(names,g=1,p=1,lo=0,hi=0,cut=None,dec=None,pre=.025,var=.06):
    n=names if isinstance(names,str) else names[R.integers(len(names))]; x=smp(n); p=p*(1+R.uniform(-var,var)); x=np.interp(np.arange(0,len(x)-1,p),np.arange(len(x)),x)
    if lo or hi:x=eq(x,lo,hi)
    e=np.sqrt(np.convolve(x**2,np.ones(180)/180,'same')); pk=int(e.argmax())
    if cut:
        k=max(0,pk-int(pre*SR)); x=x[k:].copy(); pk-=k; q=min(pk,int(pre*SR))+1; x[:q]*=np.linspace(0,1,q)**.5
        x=x[:pk+int(cut*SR)].copy(); m=min(len(x)-pk,int(cut*SR*.6)); x[len(x)-m:]*=np.linspace(1,0,m)**1.5
    if dec: t=np.maximum(0,np.arange(len(x))-pk)/SR; x=x*np.exp(-t*dec)
    return x/(np.abs(x).max()+1e-9)*g,pk
def mixl(ls,drive=1.4):  # alinea las capas por su pico
    P=max(p for _,p in ls); n=max(P-p+len(x) for x,p in ls); y=np.zeros(n)
    for x,p in ls: y[P-p:P-p+len(x)]+=x
    y=np.tanh(y*drive/ (np.abs(y).max()+1e-9)*1.2); return y/np.abs(y).max(),P
S=lambda b,k:[f'{b}{i}' for i in k]
PM=S('impactPunch_medium_00',range(5));PH=S('impactPunch_heavy_00',range(5));EX=['explosionCrunch_000','explosionCrunch_001','explosionCrunch_003'];SL=S('ground_slam-',range(1,6));ML=S('impactMetal_light_00',range(5));PO=S('porcelain-',range(1,6));GL=S('impactGlass_light_00',range(5))
def grains(names,n,d,g,p0,p1,lo,cut=.09,sp=1.5):
    y=np.zeros(int((d+.5)*SR))
    for _ in range(n):
        x,_p=L(names,1,R.uniform(p0,p1),lo=lo,cut=R.uniform(.4,1)*cut); i=int(R.random()**sp*d*SR); x=x[:len(y)-i]; y[i:i+len(x)]+=x*R.uniform(.25,1)*(1-.75*i/(d*SR))
    return y/np.abs(y).max()*g,0
def elec(d,g):
    i=R.uniform(.2,4.2); x=smp('electric-1')[int(i*SR):int((i+d)*SR)]; x=x*np.exp(-np.linspace(0,3.2,len(x))); return eq(x/np.abs(x).max(),500)*g,0
def loop(n,d,g,p,lo,hi,a=.12):
    x,_=L(n,1,p,lo=lo,hi=hi); i=R.integers(0,max(1,len(x)-int(d*SR))); x=x[i:i+int(d*SR)].copy(); t=np.linspace(0,1,len(x)); x*=np.minimum(1,t/a)*(1-t)**1.3; return x/np.abs(x).max()*g,int(a*len(x))
# hielo real (Freesound CC0 via Openverse): golpe principal, bloque que cruje por dentro y trozos que caen y rebotan
HG=S('hielo-golpe-',range(1,11));HC=S('hielo-crujido-',range(1,7));HK=S('hielo-carambano-',range(1,7));HR=S('hielo-grieta-',range(1,3));VF=S('vidrio-fino-',range(1,8))
def hielo():
    P=int(.05*SR); n=int(1.7*SR); y=np.zeros(n)
    def put(l,t,g):
        x,p=l; i=P+int(t*SR)-p
        if i<0: x=x[-i:]; i=0
        x=x[:n-i]; y[i:i+len(x)]+=x*g
    # lamina fina de vidrio delante; el hielo queda debajo y casi sin grave
    put(L('vidrio-chasquido-1',1,R.uniform(.95,1.15),lo=900,pre=.003),0,.6); put(L(VF,1,R.uniform(.92,1.12),lo=500,pre=.02),.004,1); put(L(VF,1,R.uniform(1.1,1.35),lo=1200,pre=.01),R.uniform(.05,.11),.45)
    put(L(HG,1,1.05,lo=350,cut=.55,pre=.004),0,.5); put(L(HC,1,.95,lo=200,hi=3000,cut=.14,pre=.008),0,.22)
    t=.3
    while t<1.3: put(L(HK,1,R.uniform(1.1,1.7),lo=1200,cut=R.uniform(.06,.16),pre=.003),t,R.uniform(.06,.2)*(1-.6*t/1.3)); t+=R.uniform(.07,.18)
    y=np.tanh(y*1.25); return y/np.abs(y).max(),P
# congelar: grietas que avanzan cada vez mas juntas hasta cerrarse
def congela():
    n=int(1.15*SR); y=np.zeros(n); T=.62
    for k in range(26):
        t=T*(k/25)**.75+R.uniform(-.01,.01); x,p=L(HR+HK if k%3 else HC,1,R.uniform(.9,1.5),lo=350,cut=.09,pre=.004); i=max(0,int((.02+t)*SR)-p); x=x[:n-i]; y[i:i+len(x)]+=x*(.2+.5*k/25)*R.uniform(.6,1)
    x,p=L(HC,1,.8,lo=110,cut=.3,pre=.01); i=int((.02+T)*SR)-p; x=x[:n-i]; y[i:i+len(x)]+=x*.9
    y=np.tanh(y*1.3); return y/np.abs(y).max(),int(.05*SR)
# hueso roto, medido en 30 roturas de la referencia: primer chasquido seco y brillante, grave que aguanta 0.2 s y cola de 9-14 crujidos hasta 0.65 s
# --- maquina ---
def pitido():  # cuenta atras o fijado de objetivo
    n=int(.09*SR); t=np.arange(n)/SR; x=(np.sin(2*np.pi*1760*t)+.4*np.sin(2*np.pi*3520*t))*np.minimum(1,t*400)*np.exp(-t*26); return x*.7,100
def foto():  # disparador y destello de camara
    n=int(.2*SR); t=np.arange(n)/SR; x=R.standard_normal(n)*(np.exp(-t*260)+.7*np.where(t>.055,np.exp(-(t-.055)*220),0)); x=_banda(x,1500,12000); return x/np.abs(x).max()*.6,40
def servo(k=0):  # motor electrico que sube (k=1: disco girando)
    n=int((.5 if k else .26)*SR); t=np.arange(n)/SR; f=(420 if k else 180)+(900 if k else 520)*t/t[-1]; x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.4+R.standard_normal(n)*.15; x=_banda(x,250,5200)*np.sin(np.pi*t/t[-1])**.6; return x/np.abs(x).max()*.6,int(.05*SR)
# --- escala de cine (ver references/cine.md) ---
def _banda(x,a,b):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*((f>=a)&(f<b)),len(x))
def succion():  # aire que se retira justo antes del golpe: crece y se corta en seco
    n=int(.23*SR); t=np.arange(n)/n; x=_banda(R.standard_normal(n),250,5000)*t**3.2; x[-90:]*=np.linspace(1,0,90); return x/np.abs(x).max()*.8,n-1
def golpecine():  # grave que baja de 95 a 34 Hz y chasquido agudo encima
    n=int(.95*SR); t=np.arange(n)/SR; f=34+61*np.exp(-t*16); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.2); x+=.5*np.sin(4*np.pi*np.cumsum(f)/SR)*np.exp(-t*9); k=_banda(R.standard_normal(n),1800,9000)*np.exp(-t*70); x+=k*.9/np.abs(k).max(); x[-800:]*=np.linspace(1,0,800); return np.tanh(x*1.6),60
def ondagas():  # la onda pasa: soplido que se abre y se va
    n=int(.8*SR); t=np.arange(n)/SR; r=R.standard_normal(n); e=(1-np.exp(-t*60))*np.exp(-t*5.5); x=_banda(r,120,700)*e*1.6+_banda(r,700,3200)*e*np.exp(-t*5); return x/np.abs(x).max()*.8,int(.04*SR)
def derrumbe():  # 2,6 s: cama grave y piedras cada vez mas separadas
    n=int(2.6*SR); t=np.arange(n)/SR; b=_banda(R.standard_normal(n),35,190); x=b/np.abs(b).max()*np.exp(-t*1.15)*(1-np.exp(-t*25))*.8; p=0
    for i in range(26):
        p+=R.uniform(.02,.05)+i*.0075
        z,_=L(['rubble-1','ground_slam-1','ground_slam-2','ground_slam-3','ground_slam-4','ground_slam-5'][1+i%5],1,R.uniform(.7,1.5),lo=110,cut=.3,dec=9); q=int(p*SR); z=z[:max(0,n-q)]
        if len(z)>10: x[q:q+len(z)]+=z/(np.abs(z).max()+1e-9)*.5*np.exp(-p*.75)*R.uniform(.5,1)
    x[-4000:]*=np.linspace(1,0,4000); return np.tanh(x*1.2)*.9,int(.05*SR)
def hueso():
    TW=['twig_snap-1','twig_snap-2']; CR=TW+S('wood_chop-',range(1,6)); CF=S('chop_food-',range(1,8)); n=int(1.15*SR); y=np.zeros(n); P=int(.05*SR)
    def put(l,t,g):
        x,p=l; i=P+int(t*SR)-p
        if i<0: x=x[-i:]; i=0
        x=x[:n-i]; y[i:i+len(x)]+=x*g
    put(L(['explosionCrunch_000','explosionCrunch_001'],1,.62,hi=140,lo=36,cut=.62),0,.8); put(L(SL,1,.7,lo=60,hi=600,cut=.16),0,.5)
    put(L(TW,1,.95,lo=250,cut=.06,pre=.003),0,1.1); put(L('slap-1',1,.9,lo=900,cut=.03,dec=60,pre=.003),0,.6); put(L(S('wood_chop-',range(1,6)),1,1,lo=400,cut=.06,pre=.003),.004,.7)
    t=.04
    while t<.66:
        put(L(CR if R.random()<.55 else CF,1,R.uniform(.75,1.25),lo=350,cut=R.uniform(.025,.05),pre=.003),t,R.uniform(.2,.6)*(1-.55*t/.66)); t+=R.choice([.018,.025,.035,.05,.075,.095])
    put(L(TW,1,.8,lo=300,cut=.07,pre=.003),R.uniform(.19,.28),.7)
    y=np.tanh(y*1.4); return y/np.abs(y).max(),P
RK=['hammer-2','ground_slam-3','ground_slam-5','chop','twig_snap-1','twig_snap-2','ground_slam-2','ice-2']
def hol(a,db=-10): x=dip(a[0],db=db); return x/np.abs(x).max()*np.abs(a[0]).max(),a[1]
G={
 'punch':lambda:mixl([hol(L(PH,.34,1.15,lo=85,cut=.09)),hol(L(PM,.3,1.2,lo=95,cut=.09)),L('slap-1',1,R.uniform(.72,1.05),lo=350,cut=.085,dec=15),L('gunshot-3',.5,1.05,lo=350,cut=.07,dec=26),L(['ground_slam-5','ground_slam-2'],.6,1.1,lo=400,cut=.09),L(['cloth2','cloth4'],.16,1.2,lo=300,cut=.1)],1.8),
 'heavy':lambda:mixl([hol(L(PH,.5,1,lo=65,cut=.15),-6),L('slap-1',.85,.68,lo=300,cut=.12,dec=11),L('gunshot-3',.85,.8,lo=220,cut=.15,dec=12),L(['ground_slam-5','ground_slam-2','ground_slam-3'],.65,.85,lo=250,cut=.16)],2.1),
 'boom':lambda:mixl([L(EX,.9,.95,lo=45,cut=.95),L(SL,.6,.8,lo=150,cut=.25),L('gunshot-3',.55,.7,lo=300,cut=.2,dec=9),L(['car_crash-1','car_crash-2'],.3,.75,lo=500,cut=.5)],1.7),
 'mega':lambda:mixl([L('explosionCrunch_001',1,.62,lo=35),L('explosionCrunch_003',.7,.8,lo=60),L('lowFrequency_explosion_000',.45,.9,lo=45),L('gunshot-3',.6,.55,lo=250,cut=.35,dec=6),L('explosionCrunch_002',.4,.6,lo=300)],1.9),
 'thunder':lambda:mixl([L('gunshot-3',.7,.6,lo=300,cut=.3,dec=7),(lambda e:(e[0],0))(elec(.5,.65)),L('thunder-1',.7,1.05,lo=60,cut=2.3),L('explosionCrunch_002',.35,.8,lo=400)],1.6),
 'crash':lambda:mixl([L(SL,.8,.75,lo=130,cut=.3),L(['ice-2','ice-3','ice-4'],.55,.8,lo=300,cut=.4),L(['explosionCrunch_002','explosionCrunch_000'],.5,1.1,lo=180,cut=.4),grains(RK,10,.35,.45,.7,1.2,250)],1.5),
 'rubble':lambda:mixl([grains(RK,38,1.15,.9,.55,1.15,220),grains(['chop','twig_snap-1','twig_snap-2','porcelain-5'],22,1.3,.4,.8,1.5,700,.05,1.1)]),
 'glass':lambda:mixl([L(['porcelain-1','porcelain-5'],.8,1.1,cut=.3),grains(PO,16,.55,.8,1.2,1.9,1200,.22),grains(GL,26,.9,.5,1.3,2.3,1500,.16,1.3)]),
 'clang':lambda:mixl([L(ML,.8,.9,lo=300,cut=.4),L(['hammer-3','hammer-5'],.55,.85,lo=1200,cut=.22),L('clang-4',.4,.95,lo=2000),L('drawKnife1',.35,1.3,lo=2500,cut=.3),L('slap-1',.35,1,lo=500,cut=.05)]),
 'slash':lambda:mixl([L(['knifeSlice','knifeSlice2'],.75,R.uniform(.85,1.05),lo=900,cut=.17,pre=.1),L(['whoosh-fast-hard','whoosh-fast-medium'],.8,.95,lo=250),L('swish-hard',.35,.9)]),
 'draw':lambda:mixl([L('drawKnife1',.9,.8,lo=900),L('drawKnife2',.6,.95,lo=900),L('knifeSlice2',.35,.8,lo=2000,cut=.25,pre=.1)]),
 'whoosh':lambda:mixl([L(['whoosh-fast-medium','whoosh-fast-soft'],.8,1,lo=200),L(['cloth2','cloth4'],.25,1.3,lo=300,cut=.08)]),
 'dash':lambda:mixl([L(['whoosh-medium-hard','whoosh-medium-medium'],.9,1.05,lo=150),L('whoosh-fast-hard',.5,.8,lo=300)]),
 'zap':lambda:elec(R.uniform(.16,.3),1),
 'fire':lambda:mixl([loop('campfire-2',.5,.7,1.2,250,7000,.06),loop('thrusterFire_000',.45,.55,1.6,90,2500,.08),L('whoosh-fast-hard',.6,.7,lo=150)]),
 'ignite':lambda:mixl([L('matchstick-1',.6,.7,lo=200,cut=.6,pre=.05),L('whoosh-medium-hard',.9,.65,lo=90),loop('campfire-3',1.3,.6,1,200,7000,.12),loop('thrusterFire_000',1.0,.4,1.4,90,2000,.15)]),
 'step':lambda:L(S('footstep_concrete_00',range(5)),1,.95,lo=90),
 'thud':lambda:mixl([hol(L(PM,.35,.85,lo=60,cut=.1)),L(S('footstep_concrete_00',range(5)),.7,.8,lo=150),L(['ground_slam-5','ground_slam-2'],.8,.8,lo=300,cut=.12)],1.7),
 'orb':lambda:mixl([L('whoosh-slow-hard',.9,.7,lo=80),loop('thrusterFire_000',1.1,.5,.8,60,900,.3)])}
CH=['chain-1','chain-2','chain-3','chain-4']
G.update({
 'bolt':lambda:mixl([(lambda e:(e[0],0))(elec(.75,1)),L('gunshot-3',.75,1.25,lo=700,cut=.09,dec=18),(lambda e:(np.r_[np.zeros(int(.09*SR)),e[0]],0))(elec(.4,.6)),L('explosionCrunch_002',.35,1.2,lo=300,cut=.35)],1.7),
 'blink':lambda:mixl([L('zip-out-hard',.7,R.uniform(.8,1.1),lo=600),L('swish-hard',.6,1.2,lo=500),(lambda e:(e[0],0))(elec(.09,.35))]),
 'freeze':lambda:congela(),
 'icebreak':lambda:hielo(),
 'chain':lambda:mixl([L(CH,.9,1.05,lo=250,cut=.7,pre=.06),L(CH,.6,1.35,lo=600,cut=.45,pre=.05),L('whoosh-fast-hard',.35,.9,lo=250)]),
 'chaintug':lambda:mixl([L(CH,1,.85,lo=200,cut=.4),L(ML,.5,.7,lo=300,cut=.25),L('slap-1',.3,.8,lo=400,cut=.06)]),
 'bigcut':lambda:mixl([L(['knifeSlice','knifeSlice2'],.9,.7,lo=600,cut=.3,pre=.12),L('drawKnife2',.55,1.2,lo=1500),L('whoosh-medium-hard',.7,1.1,lo=200)],1.6),
 'sizzle':lambda:loop('frying_sizzle-1' if 'frying_sizzle-1' in FN else [k for k in FN if 'sizzle' in k][0],.7,1,1.2,900,12000,.05),
 'lighter':lambda:mixl([L([k for k in FN if k.startswith('lighter')],.9,1,lo=300,cut=.5,pre=.2),L('matchstick-1',.5,.9,lo=400,cut=.5)]),
 'charge2':lambda:mixl([(lambda e:(e[0]*np.linspace(.15,1,len(e[0]))/np.exp(-np.linspace(0,3.2,len(e[0]))),len(e[0])//2))(elec(.6,.12)),L('whoosh-slow-hard',.9,.8,lo=120)]),
 'heart':lambda:L('heartbeat-1',1,.9,lo=45,cut=.9,pre=.05)})
# voces: cada grito es un trozo de la toma original, con variacion de tono
VO={'azul':('voz-azul',{'hyah':(.17,.66),'haah':(.92,1.6),'yaah':(1.86,2.56),'ugh':(2.74,3.3),'aargh':(3.46,4.72)}),'rojo':('voz-rojo',{'hyah':(.12,.74),'haah':(1.0,1.7),'yaah':(1.94,2.64),'ugh':(2.82,3.5),'aargh':(3.54,4.64)})}
# gritos: tal como salieron de la grabacion, sin efectos. El locutor ya viene bajado de tono en voz-locutor-grave.mp3
def raw(n,a,b):
    x=smp(n)
    x=x[int(a*SR):int(b*SR)].copy(); e=np.abs(x); k=np.where(e>.05*e.max())[0]; x=x[max(0,k[0]-500):k[-1]+1400]; q=min(400,len(x)//4); x[:q]*=np.linspace(0,1,q); x[-q*3:]*=np.linspace(1,0,q*3); return x/np.abs(x).max(),0
for w,(fn,sg) in VO.items():
    for n,(a,b) in sg.items(): G[f'v_{w}_{n}']=(lambda fn=fn,a=a,b=b,w=w:raw(fn,a,b))
for n,(a,b) in {'an_r1':(0,1.2),'an_fight':(1.24,2.24),'an_r2':(2.26,3.5),'an_ko':(3.6,4.96)}.items(): G[n]=(lambda a=a,b=b:raw('voz-locutor-grave',a,b))
BR=[k for k in FN if k.startswith(('breath-','gasp-'))]
G.update({
 'jadeo_azul':lambda:L(BR,1,1.06,lo=180),'jadeo_rojo':lambda:L(BR,1,.86,lo=150),
 'rugido':lambda:mixl([L('roar-5',.8,.85,lo=70),L('whoosh-slow-hard',.5,.7,lo=80)],1.2),
 'slowin':lambda:mixl([L('whoosh-slow-hard',.9,.5,lo=40,hi=1400),L('heartbeat-1',.6,.7,lo=35,cut=.8,pre=.04)],1.2),'slowout':lambda:mixl([L('whoosh-fast-hard',.9,.8,lo=120),L('whoosh-medium-hard',.5,1.2,lo=200)],1.2),
 'pitido':lambda:pitido(),'servo':lambda:servo(),'foto':lambda:foto(),'sierra':lambda:mixl([servo(1),L('drawKnife1',.8,1.3,lo=900),L('zip-out-hard',.4,.8,lo=700)]),'succion':lambda:succion(),'cine':lambda:mixl([golpecine(),L('explosionCrunch_003',.5,.7,lo=60,cut=.5),L('gunshot-3',.45,.7,lo=900,cut=.12,dec=20)],1.8),'ondagas':lambda:ondagas(),'derrumbe':lambda:derrumbe(),
 'cerbero':lambda:mixl([L('roar-5',.9,.62,lo=40),(lambda e:(np.r_[np.zeros(int(.07*SR)),e[0]],0))(L('roar-5',.7,.8,lo=60)),(lambda e:(np.r_[np.zeros(int(.15*SR)),e[0]],0))(L('roar-5',.6,1.02,lo=90)),L('explosionCrunch_003',.35,.5,lo=35)],1.6),'mordida':lambda:mixl([hueso(),L('roar-5',.45,1.1,lo=120,cut=.5),L(['chop','twig_snap-1'],.8,.7,lo=150),L(ML,.35,.8,lo=600,cut=.12)],1.4),'alma':lambda:mixl([L('whoosh-slow-hard',.8,1.25,lo=300),L('roar-5',.3,1.9,lo=500,cut=.6),L('zip-out-hard',.35,.7,lo=700)]),
 'burbuja':lambda:mixl([(lambda n:(np.sin(2*np.pi*np.cumsum(np.linspace(R.uniform(420,520),R.uniform(1300,1600),n))/SR)*np.exp(-np.linspace(0,7,n))*.8,0))(int(.13*SR)),L(S('squish-',range(1,6)),.35,1.6,lo=500,cut=.1),L('swish-hard',.45,1.4,lo=900)]),
 'squish':lambda:mixl([L(S('squish-',range(1,6)),.8,.95,lo=180,cut=.22),L(S('splash-',range(1,6)),.35,1.3,lo=500,cut=.16)]),
 'stab':lambda:mixl([L(['knifeSlice','knifeSlice2'],.8,.8,lo=700,cut=.14,pre=.05),L(S('squish-',range(1,6)),.9,.85,lo=140,cut=.28),L([k for k in FN if k.startswith('chop_food')],.5,.9,lo=300,cut=.14),L(S('splash-',range(1,6)),.4,1.2,lo=500,cut=.2)],1.7),
 'bone':lambda:hueso()})
def bed(n,d,lo,hi,p=1):  # fondo continuo con fundidos, del largo exacto que pide la escena
    x=eq(smp(n),lo,hi); x=np.interp(np.arange(0,len(x)-1,p),np.arange(len(x)),x); k=int(.25*SR); w=int(d*SR); y=np.zeros(w+k); i=0
    e=np.convolve(np.abs(x),np.ones(4000)/4000,'same'); x=x/(e+.25*e.mean()+1e-6)  # nivel parejo
    while i<w:
        a=R.integers(0,max(1,len(x)-2*SR)); s=x[a:a+int(2*SR)].copy(); s[:k]*=np.linspace(0,1,k); s[-k:]*=np.linspace(1,0,k); s=s[:len(y)-i]; y[i:i+len(s)]+=s; i+=int(1.75*SR)
    y=y[:w]; f=min(int(.06*SR),w//3); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); return y/np.abs(y).max()
# voces propias: voces.json = {"an_r3":["voz-r3",0,1.2], "v_verde_hyah":["voz-verde",0.1,0.7]}
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voces.json')):
    for n,(fn,a,b) in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voces.json'))).items():
        if fn not in FN: sys.exit(f'voces.json: falta sonidos/{fn}.mp3')
        G[n]=(lambda fn=fn,a=a,b=b:raw(fn,a,b))
# --- filo (ver references/filo.md): choque de aceros medido en la referencia: parciales entre 2,5 y 6,7 kHz, cola de 160-220 ms y grave seco debajo ---
def acero(largo=0):
    n=int((1.1 if largo else .5)*SR); t=np.arange(n)/SR; k=R.uniform(.93,1.08); x=np.zeros(n)
    for f,a in((1810,.35),(2480,.8),(2870,.7),(3050,.55),(3310,.6),(4070,1),(4155,.9),(4780,.55),(5250,.5),(6050,.6),(6720,.4),(8900,.2)):
        f=f*k*R.uniform(.995,1.005); a*=R.uniform(.55,1); x+=a*(np.sin(2*np.pi*f*t+R.uniform(0,6))+.5*np.sin(2*np.pi*(f+R.uniform(4,13))*t))*np.exp(-t*(3000/f)**-.35*(2.6 if largo else 6.5))
    x/=np.abs(x).max(); c=_banda(R.standard_normal(n),1500,14000)*np.exp(-t*190); x=x*.62+c/np.abs(c).max()*.6
    b=np.sin(2*np.pi*np.cumsum(70+120*np.exp(-t*40))/SR)*np.exp(-t*24); x+=b*.42
    l,p=L(ML,.35,1,lo=900,cut=.2); m=min(len(l)-p,n); x[:m]+=l[p:p+m]; x[-600:]*=np.linspace(1,0,600); return np.tanh(x*1.5),20
def tajazo():  # la hoja abre el aire: soplido que barre de agudo a grave con cuerpo por debajo
    n=int(.62*SR); t=np.arange(n)/SR; r=R.standard_normal(n); e=np.minimum(1,t/.045)*np.exp(-np.maximum(0,t-.045)*8.5); y=_banda(r,900,5200)*e*np.exp(-t*9)*.6+_banda(r,260,1100)*e*1.1+_banda(r,45,200)*e*6
    s,p=L(['knifeSlice','knifeSlice2'],.5,.72,lo=700,cut=.22,pre=.06); q=max(0,int(.045*SR)-p); m=min(len(s),n-q); y=y/np.abs(y).max(); y[q:q+m]+=s[:m]; return np.tanh(y*1.4),int(.045*SR)
def brillo():
    n=int(.55*SR); t=np.arange(n)/SR; x=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,a,d in((5230,1,9),(7040,.6,11),(8790,.4,14)))*np.minimum(1,t/.03); return x/np.abs(x).max()*.6,int(.03*SR)
def _tension(d):  # viento bajo y roce de metal que crece; sin notas musicales
    n=int(d*SR); r=R.standard_normal(n); t=np.linspace(0,1,n); w=.6+.4*np.sin(2*np.pi*(np.arange(n)/SR*.9+.2)); x=_banda(r,90,420)*w*1.2+_banda(r,420,1500)*(1-w*.6)*.35+_banda(r,30,75)*(.5+.9*t); x=x/np.abs(x).max()*(.55+.45*t); k=min(n//4,int(.12*SR)); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k); return x
def _roce(d):  # dos hojas que se aprietan
    n=int(d*SR); t=np.arange(n)/SR; r=R.standard_normal(n); m=.45+.55*np.abs(np.sin(2*np.pi*(5.2*t+.6*np.sin(3*t)))); x=_banda(r,2300,2600)+_banda(r,3950,4250)*1.2+_banda(r,5800,6900)*.7+_banda(r,1000,9000)*.35; x=x/np.abs(x).max()*m; k=min(n//4,900); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k); return x
def _calienta(d):
    n=int(d*SR); t=np.linspace(0,1,n); x=bed('campfire-1',d,300,9000)*.6+bed([k for k in FN if 'sizzle' in k][0],d,1500,12000)*.5*t+bed('thrusterFire_000',d,60,700,.8)*.7*t; x=np.clip(x[:n],-1.5,1.5); return x*(.25+.75*t[:len(x)]**1.5)
G.update({'acero':lambda:acero(),'acerolargo':lambda:acero(1),'tajazo':lambda:tajazo(),'brillo':lambda:brillo()})
# --- golpes de cuerpo (ver references/arena.md): 46 % de la energia bajo 120 Hz, 16 % hasta 300, casi nada sobre 3 kHz y cola de 0,4 s ---
def pum(g=0):
    n=int((1.15 if g else .6)*SR); t=np.arange(n)/SR; f0=R.uniform(.92,1.1); f=(44+70*np.exp(-t*(18 if g else 26)))*f0; x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*(4.2 if g else 9))*(.68 if g else .5); r=R.standard_normal(n)
    def m(y,a): return y/np.abs(y).max()*a
    x+=m(_banda(r,110,320)*np.exp(-t*(9 if g else 20)),1.1)+m(_banda(r,300,1000)*np.exp(-t*(12 if g else 26)),1.2)+m(_banda(r,1000,3200)*np.exp(-t*30),1.15)
    for nm,a,p in((PH,.55,.8),(['ground_slam-5','ground_slam-2','ground_slam-3'],.5,.75 if g else .95)):
        l,q=L(nm,a,p,lo=60,hi=2600,cut=.22 if g else .13); k=min(len(l)-q,n); x[:k]+=l[q:q+k]
    if g: x+=m(_banda(R.standard_normal(n),35,140)*np.exp(-t*3.2)*np.minimum(1,t/.05),.45)
    x[-900:]*=np.linspace(1,0,900); return np.tanh(x*1.35),40
def _cruje(d):  # el suelo aguanta y se agrieta antes de reventar
    n=int(d*SR); y=np.zeros(n); t=0
    while t<d*.98:
        x,p=L(['twig_snap-1','twig_snap-2','hielo-grieta-1','hielo-grieta-2','wood_chop-2','ice-2'],1,R.uniform(.45,.9),lo=90,hi=5000,cut=.12,pre=.004); i=int(t*SR); x=x[:n-i]; y[i:i+len(x)]+=x*R.uniform(.3,1)*(.35+.65*t/d); t+=R.uniform(.03,.11)*(1.3-t/d)
    y+=_banda(R.standard_normal(n),30,110)/9*np.linspace(.3,1,n); return y/np.abs(y).max()
G.update({'pum':lambda:pum(),'pumazo':lambda:pum(1),'pisada':lambda:mixl([L(S('footstep_concrete_00',range(5)),.8,.8,lo=70),L(['rubble-1','ground_slam-4'] if 'rubble-1' in FN else ['ground_slam-4'],.4,1.3,lo=200,cut=.12)])})
BED={'lento':lambda d:np.clip((bed('thrusterFire_000',d,35,420,.6)*.8+bed('whoosh-slow-hard',d,120,1600,.55)*.6)*np.linspace(.45,1,int(d*SR)),-1,1),'elecloop':lambda d:bed('electric-1',d,500,0),'fireloop':lambda d:np.clip(bed('campfire-1',d,150,9000)*.8+bed('thrusterFire_000',d,90,1800,1.4)*.45,-1,1),'grind':lambda d:np.clip(bed('drawKnife1' if 'sawing-1' not in FN else 'sawing-1',d,900,0,1.3)*.7+bed('electric-1',d,2500,0)*.4,-1,1)}
BED.update({'tension':_tension,'roce':_roce,'calienta':_calienta,'cruje':_cruje})
AV=set()
C={k:[g() for _ in range(1 if k.startswith('an_') or k=='rugido' else 2 if k in('mega','thunder') else 7)] for k,g in G.items()}
LV={'pum':.78,'pumazo':1.0,'pisada':.42,'acero':.8,'acerolargo':.7,'tajazo':.72,'brillo':.22,'foto':.4,'pitido':.34,'servo':.3,'sierra':.5,'succion':.4,'cine':1.0,'ondagas':.42,'derrumbe':.6,'punch':.62,'heavy':.85,'boom':.9,'mega':1.05,'thunder':.8,'crash':.6,'rubble':.42,'glass':.42,'clang':.5,'slash':.62,'draw':.6,'whoosh':.2,'dash':.34,'zap':.42,'fire':.34,'ignite':.62,'step':.34,'thud':.5,'orb':.5,'bolt':.72,'blink':.4,'freeze':.75,'icebreak':.8,'chain':.62,'chaintug':.7,'bigcut':.8,'sizzle':.5,'lighter':.6,'charge2':.4,'heart':.6,'slowin':.6,'slowout':.42,'squish':.5,'stab':.8,'bone':1.0,'rugido':.7,'jadeo_azul':.42,'jadeo_rojo':.42,'an_r1':.95,'an_r2':.95,'an_fight':1.05,'an_ko':1.05}
for w in VO:
    for n,v in {'hyah':.5,'haah':.5,'yaah':.62,'ugh':.5,'aargh':.62}.items(): LV[f'v_{w}_{n}']=v
LB={'lento':.34,'elecloop':.42,'fireloop':.5,'grind':.4,'tension':.42,'roce':.26,'calienta':.5,'cruje':.7}
out=np.zeros((N,2)); last={}
MUTE=[]
for t,n,v,*d in sorted(ev['ev']):
    if n=='mute': MUTE.append((t,d[0])); continue
    if n in BED:
        x=BED[n](d[0]); i=int(t*SR); x=x[:N-i]; out[i:i+len(x)]+=(x*v*LB[n])[:,None]; continue
    if n not in C:
        if n not in AV: AV.add(n); print('AVISO sin sonido:',n)
        continue
    j=(last.get(n,-1)+1+R.integers(2))%len(C[n]); last[n]=j; x,p=C[n][j]; i=int(t*SR)-p  # el pico cae justo en el fotograma
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)]; a=0 if n in('boom','mega','thunder','heavy') else R.uniform(-.25,.25); out[i:i+len(x),0]+=x*v*LV.get(n,.62)*(1-max(0,a)); out[i:i+len(x),1]+=x*v*LV.get(n,.62)*(1+min(0,a))
# limitador suave: baja el volumen en los picos en vez de aplastarlos
out*=1.25; e=np.abs(out).max(1); k=220; pad=np.pad(e,(k,k)); m=np.lib.stride_tricks.sliding_window_view(pad[:len(pad)//k*k].reshape(-1,k).max(1),3).max(1); m=np.repeat(m,k); m=np.pad(m,(0,max(0,N-len(m))),'edge')[:N]; g=np.minimum(1,.9/np.maximum(m,1e-6)); g=np.convolve(np.pad(g,(k//2,k-1-k//2),'edge'),np.ones(k)/k,'valid'); out=np.clip(out*g[:,None],-.94,.94)
for t,d in MUTE:  # silencio absoluto mientras el tiempo esta congelado
    i,j=int(t*SR),int((t+d)*SR); k=int(.02*SR); out[i:i+k]*=np.linspace(1,0,k)[:,None]; out[i+k:j]=0; out[j:j+k]*=np.linspace(0,1,k)[:,None]
n=int(.3*SR); out[-n:]*=np.linspace(1,0,n)[:,None]
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print('audio',round(T,2),'s')
if len(sys.argv)>3:
    B=[(20,120),(120,300),(300,1000),(1000,3000),(3000,7000),(7000,18000)]
    for k in C:
        r=[]
        for x,p in C[k]:
            X=np.abs(np.fft.rfft(x))**2;q=np.fft.rfftfreq(len(x),1/SR);b=np.array([X[(q>=a)&(q<c)].sum() for a,c in B]);h=220;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));m_=e.argmax();d=np.where(e[m_:]<e[m_]*.316)[0];r.append(np.r_[b/b.sum()*100,(d[0] if len(d) else 0)*5])
        print(f'{k:8s}',np.median(r,0).round().astype(int))
