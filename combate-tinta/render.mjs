// uso: node render.mjs video salida.mp4 [desde hasta]  |  sheet salida.jpg desde hasta paso [escala]  |  events salida.json
import {createRequire} from 'module';import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import os from 'os';import {fileURLToPath,pathToFileURL} from 'url';
const {chromium}=createRequire(import.meta.url)('playwright');const D=path.dirname(fileURLToPath(import.meta.url));
const [mode,out,a,b,st,sc]=process.argv.slice(2);// en tu PC: GPU=1 usa la tarjeta grafica; NUCLEOS=n limita los procesos en paralelo
const GPU=process.env.GPU==='1',br=await chromium.launch(GPU?{args:['--enable-gpu','--ignore-gpu-blocklist']}:{});
const page=async()=>{const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/GPU stall/.test(m.text())||console.log(m.text()));await p.goto(pathToFileURL(path.join(D,(process.env.FILM||'index')+'.html')).href+(process.env.Q?'?q='+process.env.Q:'')+(process.env.NUM?'?n='+process.env.NUM+(process.env.V?'&v='+process.env.V:'')+(process.env.SEM?'&s='+process.env.SEM:''):''));await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));return p};
const grab=(p,f,q=.95)=>p.evaluate(([f,q])=>{seek(f);return document.getElementById('c').toDataURL('image/jpeg',q).slice(23)},[f,q]).then(s=>Buffer.from(s,'base64'));
const p0=await page(),TOTAL=await p0.evaluate('TOTAL');
if(mode=='events')fs.writeFileSync(out,JSON.stringify({total:TOTAL/24,ev:await p0.evaluate('EVENTS()')}));
else{const fr=[];for(let f=+(a||0);f<+(b||TOTAL);f+=mode=='sheet'?+(st||4):1)fr.push(f);
 const N=Math.min(12,Math.max(1,+(process.env.NUCLEOS||os.availableParallelism()))),ps=[p0,...await Promise.all(Array.from({length:N-1},page))],buf=new Map();let nx=0,wr=0,wake=[];
 const args=mode=='sheet'?['-vf',`scale=${sc||200}:-1,tile=${+(sc||200)>300?6:12}x${Math.ceil(fr.length/(+(sc||200)>300?6:12))}:padding=2`,'-frames:v','1','-q:v','3']:['-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart'];
 const ff=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-',...args,out],{stdio:['pipe','inherit','inherit']});const end=new Promise(r=>ff.on('close',r));
 const t0=Date.now();await Promise.all(ps.map(async p=>{while(nx<fr.length){const i=nx++;while(i>wr+40)await new Promise(r=>setTimeout(r,20));buf.set(i,await grab(p,fr[i],mode=='sheet'?.8:.97));while(buf.has(wr)){const x=buf.get(wr);buf.delete(wr);wr++;ff.stdin.write(x);if(mode=='video'&&wr%100==0)console.log(wr,((Date.now()-t0)/1000|0)+'s')}}}));
 ff.stdin.end();await end;console.log('ok',fr.length,((Date.now()-t0)/1000).toFixed(0)+'s')}
await br.close();
