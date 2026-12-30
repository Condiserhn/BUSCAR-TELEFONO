// Crea el video completo en este ordenador:  node crear.mjs [--prueba] [--gpu] [--nucleos N] [--pelicula duelo] [--salida round1.mp4]
import {spawnSync} from 'child_process';import {createRequire} from 'module';import fs from 'fs';import path from 'path';import os from 'os';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(import.meta.url),arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]},has=n=>process.argv.includes('--'+n);
const film=arg('pelicula','duelo'),test=has('prueba'),out=path.resolve(arg('salida',path.join(D,'salida',film+(test?'_prueba':'')+'.mp4')));
let ff=process.env.FFMPEG;if(!ff)try{ff=req('ffmpeg-static')}catch{}
const ok=(c,a)=>{try{return spawnSync(c,a,{stdio:'ignore'}).status===0}catch{return false}};if(!ff||!ok(ff,['-version']))ff='ffmpeg';
const fail=m=>{console.error('\n✖ '+m+'\n');process.exit(1)};
if(!ok(ff,['-version']))fail('Falta ffmpeg. Ejecuta "npm install" en esta carpeta o instala ffmpeg.');
const py=['python3','python','py'].find(c=>ok(c,['-c','import numpy']));if(!py)fail('Falta Python con numpy. Instala Python desde python.org y luego ejecuta: python -m pip install numpy');
try{req('playwright')}catch{fail('Faltan los paquetes. Ejecuta "npm install" en esta carpeta.')}
const env={...process.env,FILM:film,FFMPEG:ff,...(has('gpu')?{GPU:'1'}:{}),...(arg('nucleos')?{NUCLEOS:arg('nucleos')}:{})};
const run=(t,c,a)=>{console.log('\n▶ '+t);const r=spawnSync(c,a,{stdio:'inherit',env,cwd:D});if(r.status!==0)fail('Se paro en: '+t)};
fs.mkdirSync(path.dirname(out),{recursive:true});const T=fs.mkdtempSync(path.join(os.tmpdir(),'combate-')),f=n=>path.join(T,n),t0=Date.now();
try{run('Tiempos de los golpes',process.execPath,['render.mjs','events',f('ev.json')]);
 run('Sonido',py,['audio.py',f('ev.json'),f('a.wav')]);
 run(test?'Imagen (prueba: 5 segundos)':'Imagen (80 segundos; tarda varios minutos)',process.execPath,['render.mjs','video',f('v.mp4'),...(test?['0','120']:[])]);
 run('Montaje',ff,['-v','error','-y','-i',f('v.mp4'),'-i',f('a.wav'),'-map','0:v','-map','1:a','-c:v','copy','-af','volume=-4.5dB','-ar','48000','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',out]);
 console.log(`\n✔ Listo en ${Math.round((Date.now()-t0)/1000)} s: ${out}\n`)}finally{fs.rmSync(T,{recursive:true,force:true})}
