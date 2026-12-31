// Crea un proyecto nuevo:  node nuevo.mjs <carpeta> --nombre round2 [--round "ROUND 2"] [--segundos 80]
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),A=process.argv.slice(2),arg=(n,d)=>{const i=A.indexOf('--'+n);return i<0?d:A[i+1]};
const dir=A[0]&&!A[0].startsWith('--')?path.resolve(A[0]):null,name=arg('nombre','round2').replace(/[^\w-]/g,''),round=arg('round',name.replace(/^round(\d)$/,'ROUND $1').toUpperCase()),sec=+arg('segundos','80');
if(!dir||!name||!(sec>0)){console.error('Uso: node nuevo.mjs <carpeta> --nombre round2 [--round "ROUND 2"] [--segundos 80]');process.exit(1)}
fs.mkdirSync(dir,{recursive:true});if(fs.existsSync(path.join(dir,name+'.js'))){console.error('Ya existe '+name+'.js en '+dir);process.exit(1)}
if(dir!==D)for(const f of['engine.js','hueso.js','traje.js','dioses.js','bestias.js','luz.js','entorno.js','kitanna.js','kitanna.html','afrodita.js','olimpo.js','olimpo.html','voces.json','ares.js','ares.html','bg.js','scene.js','hud.js','coreo.js','audio.py','render.mjs','crear.mjs','nuevo.mjs','plantilla.js','package.json','.gitignore','sonidos','fuentes','duelo.html','duelo.js'])if(fs.existsSync(path.join(D,f))&&!fs.existsSync(path.join(dir,f)))fs.cpSync(path.join(D,f),path.join(dir,f),{recursive:true});
const v={'ROUND 1':'an_r1','ROUND 2':'an_r2'}[round];
fs.writeFileSync(path.join(dir,name+'.js'),fs.readFileSync(path.join(D,'plantilla.js'),'utf8').replaceAll('__TITULO__',round).replaceAll('__DUR__',String(sec)).replaceAll('__ROUND__',round).replaceAll('__VOZ__',v||'sin_voz'));
fs.writeFileSync(path.join(dir,name+'.html'),fs.readFileSync(path.join(D,'duelo.html'),'utf8').replace('<script src=duelo.js>',`<script src=coreo.js></script><script src=dioses.js></script><script src=afrodita.js></script><script src=bestias.js></script><script src=luz.js></script><script src=entorno.js></script><script src=${name}.js>`).replace(/<title>[^<]*/,'<title>'+round));
console.log(`Creado ${name} (${round}, ${sec} s) en ${dir}`+(v?'':`\nNo hay grabacion del locutor para "${round}": mira references/sonido.md`));
