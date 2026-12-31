# rellena con soplos de aire los huecos mudos de mas de 0,28 s. uso: sinsilencio.py audio.wav sonidos/whoosh-slow-hard.flac
import sys,subprocess as sp,re,wave,numpy as np
f,w=sys.argv[1:3];SR=44100
def rd(p,c): return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',p,'-ac',str(c),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,c).copy()
x=rd(f,2);s=rd(w,1)[:,0];s/=abs(s).max()
for _ in range(2):
    e=np.array([np.abs(x[i:i+441]).max() for i in range(0,len(x),441)]);q=e<.013;i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]:j+=1
        if j-i>=28:
            n=(j-i)*441+4410;a=max(0,i*441-2205);t=np.interp(np.linspace(0,len(s)-1,n),np.arange(len(s)),s)*np.hanning(n)**.5*.16;m=min(n,len(x)-a);x[a:a+m]+=t[:m,None];print(f.split('/')[-1],round(i*.01,2),round((j-i)*.01,2))
        i=j+1
o=wave.open(f,'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());o.close()
