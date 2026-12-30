# Solo efectos: golpes, estruendos y roturas (sin musica), sincronizados con events.json. Solo numpy.
import numpy as np, json, sys, wave
SR=44100; ev=json.load(open(sys.argv[1])); T=ev['total']; N=int((T+.5)*SR); R=np.random.default_rng(7)
fx=np.zeros((N,2)); t_=lambda d:np.arange(int(d*SR))/SR
def band(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(lo/np.maximum(f,1))**4)*1/(1+(f/hi)**4); return np.fft.irfft(X,len(x))
def nz(d): return R.standard_normal(int(d*SR))
def norm(x): return x/(np.abs(x).max()+1e-9)
def sweep(d,f0,f1,k): t=t_(d); f=f1+(f0-f1)*np.exp(-t*k); return np.sin(2*np.pi*np.cumsum(f)/SR)
def env(d,a,k): t=t_(d); return np.minimum(1,t/a)*np.exp(-t*k)
def fade(x,m=.01): n=int(m*SR); x=x.copy(); x[-n:]*=np.linspace(1,0,n); return x
def mov(d,f0,f1,q=1.5,sh=1.):   # ruido con filtro de paso banda movil
    x=nz(d); n=len(x); y=np.empty(n); lo=bp=0.; fr=np.geomspace(f0,f1,n)**sh if sh!=1 else np.geomspace(f0,f1,n); c=2*np.sin(np.pi*np.minimum(fr,9000)/SR)
    for i in range(n): lo+=c[i]*bp; hp=x[i]-lo-bp/q; bp+=c[i]*hp; y[i]=bp
    return norm(y)
bell=lambda d,p:np.interp(np.linspace(0,1,int(d*SR)),[0,p,1],[0,1,0])**1.6
def punch(big):
    d=.45 if big else .28; b=norm(sweep(d,190 if big else 230,45 if big else 62,26)*env(d,.001,9 if big else 15)); s=norm(band(nz(d),500,3800)*env(d,.0008,42)); c=norm(band(nz(d),90,700)*env(d,.001,24)); return np.tanh(2.2*(b+.65*s+.6*c))
def zap(d=.3):
    t=t_(d); g=(R.random(int(d*70)+1)>.45).repeat(int(SR/70)+1)[:len(t)]; o=np.sign(np.sin(2*np.pi*(95+R.random()*40)*t))*(.4+R.random(len(t))); return norm(band(o*g*np.exp(-t*9),1200,9000))
def boom(d,k,f=30): return np.tanh(2.6*(norm(sweep(d,130,f,9)*env(d,.002,k))+.55*norm(band(nz(d),40,900)*env(d,.002,k*1.6))+.25*norm(band(nz(d),900,6000)*env(d,.001,16))))
def rubble():
    d=1.3;y=np.zeros(int(d*SR))
    for _ in range(46):
        s=norm(band(nz(.07),200+R.random()*900,2600)*env(.07,.001,60)); i=int(R.random()**1.6*(len(y)-len(s))); y[i:i+len(s)]+=s*R.random()*(1-i/len(y))
    return norm(y)
def clang():
    t=t_(.6); return norm(sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*k) for f,k in[(2130,9),(3170,11),(4390,14),(5620,17),(7410,22),(1290,12)])+.8*norm(band(nz(.6),3000,12000)*env(.6,.0005,50)))
def charge(d=.95):
    t=t_(d); f=90*(1+2.4*(t/d)**2); o=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(.6+.4*np.sin(2*np.pi*31*t)); return norm(band(o+.5*nz(d),200,5000)*(t/d)**1.4)
G={'whoosh':lambda:mov(.22,500,2600)*bell(.22,.6),'dash':lambda:mov(.42,3400,350,1.2)*bell(.42,.22),'punch':lambda:punch(0),'heavy':lambda:punch(1),'zap':zap,'clang':clang,
 'fire':lambda:norm(band(nz(.55),120,1700)*bell(.55,.15)*(1+.5*np.repeat(R.random(60),500)[:int(.55*SR)])),'boom':lambda:boom(1.6,2.6),'rubble':rubble,'hum':lambda:norm(np.sin(2*np.pi*55*t_(1.2))+.4*np.sign(np.sin(2*np.pi*110.7*t_(1.2)))*.4)*bell(1.2,.4),
 'thud':lambda:norm(sweep(.3,120,48,20)*env(.3,.002,14)+.3*band(nz(.3),100,900)*env(.3,.002,22)),'grav':lambda:norm(sweep(.9,38,82,3)*(1+.7*np.sin(2*np.pi*13*t_(.9)))*bell(.9,.5)+.25*mov(.9,900,160)*bell(.9,.5)),
 'riser':lambda:mov(.8,300,6000,3)*np.linspace(0,1,int(.8*SR))**2,'riser2':lambda:mov(.25,500,5000,3)*np.linspace(0,1,int(.25*SR))**2,'charge':charge,'step':lambda:norm(band(nz(.09),90,900)*env(.09,.002,50)),
 'draw':lambda:norm(mov(.4,2500,8500,6)*bell(.4,.7)+.4*np.sin(2*np.pi*3900*t_(.4))*bell(.4,.85)),'slash':lambda:norm(mov(.2,7500,1800,3)*bell(.2,.25)+.25*np.sin(2*np.pi*4700*t_(.2))*env(.2,.002,22)),
 'ignite':lambda:norm(mov(.9,160,1500,.9)*bell(.9,.18)+.6*boom(.9,7)),'thunder':lambda:norm(.7*band(nz(2.4),35,1200)*env(2.4,.003,1.7)*(1+.7*np.interp(np.arange(int(2.4*SR)),np.linspace(0,2.4*SR,30),R.random(30)))/1.2+norm(band(nz(2.4),1500,9000)*env(2.4,.001,13))),
 'mega':lambda:boom(4,1.05,24)}
def glass():
    d=1.1;y=.7*np.pad(band(nz(.25),2500,14000)*env(.25,.0005,18),(0,int(d*SR)-int(.25*SR)))
    for _ in range(44):
        t=t_(.22); f=2200+R.random()*6500; s=np.sin(2*np.pi*f*t)*np.exp(-t*(22+R.random()*40)); i=int(R.random()**2*(len(y)-len(s))); y[i:i+len(s)]+=s*R.random()*.5
    return norm(y)
def crash():
    d=.8;y=np.tanh(2.5*norm(band(nz(d),70,1400)*env(d,.001,10)))
    for _ in range(16):
        s=norm(band(nz(.09),300+R.random()*700,4200)*env(.09,.0008,45)); i=int(R.random()**1.4*(len(y)-len(s))); y[i:i+len(s)]+=s*R.random()*.8*(1-i/len(y))
    return norm(y)
G['glass']=glass; G['crash']=crash
KEEP={'punch','heavy','boom','mega','thunder','rubble','thud','clang','crash','glass','ignite'}
HIT=sorted(t for t,n,v in ev['ev'] if n in KEEP)
# rayo y fuego suenan solo cuando acompanan a un impacto
ev['ev']=[e for e in ev['ev'] if e[1] in KEEP or(e[1] in('zap','fire') and any(abs(e[0]-h)<.03 for h in HIT))]
G={k:g for k,g in G.items() if k in KEEP|{'zap','fire'}}
C={k:[fade(norm(g())) for _ in range(2 if k in('mega','thunder') else 6)] for k,g in G.items()}
LV={'punch':.55,'heavy':.72,'whoosh':.22,'dash':.36,'zap':.24,'clang':.3,'fire':.34,'boom':.85,'rubble':.35,'hum':.3,'grav':.6,'riser':.35,'riser2':.3,'charge':.3,'step':.3,'draw':.35,'slash':.36,'ignite':.55,'thunder':.75,'mega':1.,'thud':.6,'crash':.5,'glass':.42}
def add(b,t,x,v=1,p=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*v*np.cos((p+1)*np.pi/4)*1.2; b[i:i+len(x),1]+=x*v*np.sin((p+1)*np.pi/4)*1.2
for t,n,v in ev['ev']:
    add(fx,t,C[n][R.integers(len(C[n]))],v*LV[n],0 if n in('boom','mega','thunder','heavy') else R.uniform(-.35,.35))
# reverb sencilla de los efectos
ir=nz(1.5)*np.exp(-t_(1.5)*4.2); ir=norm(band(ir,200,5000)); L=1<<int(np.ceil(np.log2(N+len(ir))))
for c in(0,1): w=np.fft.irfft(np.fft.rfft(fx[:,c],L)*np.fft.rfft(np.roll(ir,c*331),L),L)[:N]; fx[:,c]+=w*.022
mix=np.tanh(fx*1.25); e=np.ones(N); n=int(.35*SR); T1=int(T*SR); e[T1-n:T1]=np.linspace(1,0,n); e[T1:]=0; mix*=e[:,None]; mix=mix[:T1]/np.abs(mix).max()*.88
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close(); print('audio',T,'s')
