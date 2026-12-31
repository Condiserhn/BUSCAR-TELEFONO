# escribe una descripcion de TikTok por pelea. uso: descripciones.py carpeta
import re,sys,os
E={'MAX':'🦾','KAO':'🎩','TORGAN':'👹','ZYRON':'🤖','RAIKO':'⚡','KRAGOR':'🔨','SKARN':'🗡️','NOVA':'🎬','ZERO':'❄️','ALACRÁN':'🔥','KITANNA':'🌀','MONTARU':'🦂'}
Q={'MAX':'the soldier with metal arms','KAO':'the monk with the razor hat','TORGAN':'the four-armed giant','ZYRON':'the ninja machine','RAIKO':'the god of thunder','KRAGOR':'the hammer emperor','SKARN':'the blade beast','NOVA':'the movie star','ZERO':'the ice ninja','ALACRÁN':'the fire ninja','KITANNA':'the fan warrior','MONTARU':'the scorpion-tailed beast'}
W=dict(foso='a bridge over the abyss',acido='the acid chamber',viviente='the living forest',santuario='the warrior shrine',monasterio='the mountain temple',paramo='the wasteland',coliseo='the arena',almas='the chamber of souls',averno='the underworld',selva='the jungle',trono="the emperor's throne",armeria='the armory',forja='the lava forge',olimpo='the sky temple',nevado='the snow fortress',metro='a subway station',calles='a ruined city',cementerio='the cemetery',isla='the mysterious island',piramide='the great pyramid')
C=['Who hits harder?','Who takes Round 2?','Pick your fighter.','Did you see that coming?','Who should they fight next?','Whose power is stronger?']
o=sys.argv[1];os.makedirs(o,exist_ok=True)
for n,a,b,w,v,g in re.findall(r"\[(\d+),'([^']+)','([^']+)','(\w+)','(\w+)',(\d)\]",open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'peleas.js')).read()):
    n=int(n);t=f"{E[a]} {a} VS {b} {E[b]} ROUND 1\n{Q[a][0].upper()+Q[a][1:]} against {Q[b]}. It starts in {W[w]}... and ends in {W[v]} 💥\n{C[n%6]} Comment 👇\n\n#combat #anime #stickman #animation #fighting\n"
    t=t.replace('starts in a bridge over','starts on a bridge over').replace('ends in a bridge over','ends on a bridge over').replace("in the emperor's throne","at the emperor's throne").replace('in the mysterious island','on the mysterious island').replace('in the great pyramid','at the great pyramid')
    open(f"{o}/{n:02d}_{a.lower().replace('á','a')}_vs_{b.lower().replace('á','a')}.txt",'w').write(t)
