# Banda sonora (phonk original, 144 BPM) + efectos sincronizados con events.json. Solo numpy.
import numpy as np, json, sys, wave
SR=44100; ev=json.load(open(sys.argv[1])); T=ev['total']; N=int((T+.5)*SR); R=np.random.default_rng(7)
mus=np.zeros((N,2)); fx=np.zeros((N,2)); t_=lambda d:np.arange(int(d*SR))/SR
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
C={k:[fade(norm(g())) for _ in range(1 if k in('mega','thunder') else 3)] for k,g in G.items()}
LV={'punch':.55,'heavy':.72,'whoosh':.22,'dash':.36,'zap':.24,'clang':.3,'fire':.34,'boom':.85,'rubble':.35,'hum':.3,'grav':.6,'riser':.35,'riser2':.3,'charge':.3,'step':.3,'draw':.35,'slash':.36,'ignite':.55,'thunder':.75,'mega':1.,'thud':.5}
def add(b,t,x,v=1,p=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*v*np.cos((p+1)*np.pi/4)*1.2; b[i:i+len(x),1]+=x*v*np.sin((p+1)*np.pi/4)*1.2
duck=np.ones(N)
for t,n,v in ev['ev']:
    add(fx,t,C[n][R.integers(len(C[n]))],v*LV[n],0 if n in('boom','mega','thunder','heavy') else R.uniform(-.35,.35))
    if n in('boom','mega','heavy','thunder'):
        i=max(0,int(t*SR));d=int((1.6 if n=='mega' else .35)*SR); e=1-(.8 if n!='heavy' else .45)*np.exp(-np.linspace(0,5,d)); j=min(N,i+d); duck[i:j]=np.minimum(duck[i:j],e[:j-i])
# reverb sencilla de los efectos
ir=nz(1.5)*np.exp(-t_(1.5)*4.2); ir=norm(band(ir,200,5000)); L=1<<int(np.ceil(np.log2(N+len(ir))))
for c in(0,1): w=np.fft.irfft(np.fft.rfft(fx[:,c],L)*np.fft.rfft(np.roll(ir,c*331),L),L)[:N]; fx[:,c]+=w*.016
# ---- musica
B=60/144; hz=lambda m:440*2**((m-69)/12)
kick=np.tanh(3*sweep(.32,210,46,30)*env(.32,.001,8)); clap=norm(band(nz(.22),900,6500)*(env(.22,.001,22)+.6*np.roll(env(.22,.001,50),500))); hat=norm(band(nz(.05),7000,16000)*env(.05,.0005,80)); oh=norm(band(nz(.2),6500,15000)*env(.2,.001,17))
def cow(m,d=.3): t=t_(d); f=hz(m); return norm(band(np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.483*t))*.7,500,5200)*env(d,.001,11))
def b808(m,d): t=t_(d); f=hz(m); return fade(np.tanh(3.2*np.sin(2*np.pi*(f*t+.5*np.exp(-t*30)))*np.exp(-t*1.6)),.02)
CW={m:cow(m) for m in range(60,90)}; MEL=[77,None,77,80,None,77,75,None,72,None,72,75,77,None,84,82, 77,None,77,80,None,77,75,None,70,72,None,70,68,None,72,None]; BS=[29,29,32,27]
def beat(a,b,full=1,mel=1,tr=0):
    k=0
    while a+k*B/2<b-.02:
        t=a+k*B/2; s=k%8; bar=k//8
        if full:
            if s in(0,3,6) or(bar%2 and s==5): add(mus,t,kick,.62)
            if s in(2,6): add(mus,t,clap,.3)
            add(mus,t,hat,.13+.05*(s%2),.25)
            if bar%2 and s>5: add(mus,t+B/4,hat,.12,-.25)
            if s==7: add(mus,t,oh,.1,-.2)
            if s in(0,3,6): add(mus,t,b808(BS[bar%4]+tr,min(B*1.45,b-t)),.42)
        else: 
            if s==0: add(mus,t,kick,.4)
            add(mus,t,hat,.06,.25)
        m=MEL[k%32]
        if mel and m: add(mus,t,CW[m+tr],.2*mel,-.15 if k%2 else .15)
        k+=1
def pad(a,b,ms,v=.1,rise=0):
    t=t_(b-a); x=sum(np.sin(2*np.pi*hz(m)*t+3*np.sin(2*np.pi*hz(m)*.5*t))+.6*np.sin(2*np.pi*hz(m)*1.006*t) for m in ms)/len(ms); e=np.minimum(1,t/.4)*np.minimum(1,(b-a-t)/.12); add(mus,a,x*e*((t/(b-a))**1.5 if rise else 1),v)
F=lambda f:f/24
s2,s3=F(336),F(672)
pad(0,F(28),[41,44,48],.16,1); beat(F(28),F(262)); pad(F(262),F(307),[41,48,53,56],.2,1); beat(F(311),s2,1,0)
pad(s2,s2+F(60),[41,44,48],.12); beat(s2,s2+F(60),0,.55); beat(s2+F(60),s2+F(150),1,1,0); pad(s2+F(150),s2+F(185),[41,47,53],.22,1); beat(s2+F(185),s2+F(249),1,1.15,3); pad(s2+F(251),s2+F(273),[44,51,56],.24,1); beat(s2+F(276),s2+F(294)); pad(s2+F(294),s3,[41,44,48],.13)
pad(s3,s3+F(49),[39,45,51],.24,1); beat(s3+F(49),s3+F(138),1,1.15,0); pad(s3+F(136),s3+F(174),[41,48,54,60],.3,1); E3=s3+F(313-32); pad(s3+F(214),E3,[41,44,48,53],.26,1); beat(s3+F(236),E3-.5,0,.6)
i0=int(E3*SR)
mus*=duck[:,None]; mix=mus*.8+fx*.95; mix=np.tanh(mix*1.15); e=np.ones(N); n=int(.35*SR); T1=int(T*SR); e[T1-n:T1]=np.linspace(1,0,n); e[T1:]=0; mix*=e[:,None]; mix=mix[:T1]/np.abs(mix).max()*.93
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close(); print('audio',T,'s')
