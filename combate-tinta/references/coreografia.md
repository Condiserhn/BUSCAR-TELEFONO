# Coreografia

Indice: esquema · tiempo · ordenes · poses · poderes · efectos · camara · escenarios · marcador · fallos comunes

## Esquema

`f` es el fotograma de la **historia** (24 por segundo). El tiempo elastico (`C.time`) lo convierte en tiempo de video. Unidades en metros: un luchador mide algo menos de 2. `x` es izquierda-derecha, `y` altura, `z` profundidad, `h` rumbo en grados (0 mira a la derecha, 180 a la izquierda).

Orden del archivo: personajes → `Scene` y `Coreo` → poderes y gestos → pelea en orden de tiempo → camara → `C.time` → `C.life` → marcador → `S.done()` → `build`. `C.life` necesita que ya existan los golpes, y las ordenes de cada personaje deben ir hacia delante en el tiempo.

`S.ch[0]` ocupa la barra izquierda y `S.ch[1]` la derecha. Personaje nuevo: `luchador('VERDE','#2f9a4c','#9dffb0',{voz:'azul',bufanda:'#1c2b1e',golpe:'cy'})`.

## Tiempo

`C.time(segundos,[[desde,hasta,factor,opciones],...],inicio)`

- Factor mayor que 1 = lento; menor que 1 = agil. Entre tramos el tiempo es normal. Los tramos van ordenados y sin solaparse.
- `{y:16}` hace girar la camara durante la lentitud; `{g:1}` la deja gris y muda (no lo uses: al usuario no le gusta); `1` en vez de opciones marca un plano de rayos X.
- El **ultimo tramo** se ajusta solo para clavar la duracion. Su factor deberia quedar entre 0.6 y 1.7. Si avisa "faltan N fotogramas", escribe mas pelea; si "sobran", recorta.
- Tramos de 1 a 5 fotogramas con factor 5 a 18 dan camara lenta de 1 a 2 s. Lo normal son 4 a 6 en 80 s.

## Ordenes de `C=Coreo(S)`

| Orden | Hace |
|---|---|
| `mv(F,f,pose,{x,y,z,h,rot,e})` | lleva a F a una pose en `f`. Ritmo `e`: `in2` golpe, `out` frenada, `io` suave, `xo` latigazo, `lin` |
| `hold(F,f)` | mantiene la pose hasta `f` |
| `atk(f,A,D,golpe,reaccion,{...})` | golpe completo que impacta en `f`: armado, distancia, destello, sonido, voz, danio y sangre |
| `tp(f,F,x,y,z,pose,{h})` | teletransporte que aparece en `f` |
| `chain(f,A,D,fTira,fSuelta)` | cadena con kunai: clava en `f+6`, tira y acerca al rival |
| `shield(f,fRompe,F)` | escudo de hielo que estalla; haz coincidir `fRompe` con un `atk` y reaccion `block` |
| `arc(F,f0,f1,cx,cy,cz,radio,a0,a1)` | balancea a F en arco, por ejemplo colgado de la cadena |
| `float(f,fCae,[x,y,z],{n,h,s})` | escombros que flotan; ponlo donde haya camara lenta |
| `xray(f,A,V,{kind,sub})` | rotura en primer plano. `kind`: `craneo`, `costillas`, `columna`, `pierna`. Exige `[f,f+.4,162,1]` en `C.time` (2,7 s) y `f` de 1 a 3 fotogramas despues del golpe |
| `pant(f,F)` | jadeo con la boca abierta |
| `breakTo(f,g,null,'forest')` | un golpe rompe el escenario en `f`, atraviesan la tierra y salen en el nuevo en `g` (4 a 9 fotogramas despues); devuelve la funcion para `world`. Obligatorio en cada pelea; `null` es la ciudad |
| `life(izq,der)` | danio total de cada uno; 1 = K.O., el ganador suele perder .7 a .9 |

Opciones de `atk`: `q` distancia y `p` punto del destello (armas largas, escudos); `dodge:1` (esquiva, sin danio), `pw` fuerza (1 suave, 1.5 fuerte, 2 remate), `cut:1` corte de espada, `c` color (`cy` rayo, `fi` fuego, `ice` hielo, `st` metal), `push` empuje, `spin:1` giro, `y`/`yD` altura de cada uno, `n` fotogramas de armado, `ring` onda, `sh` sacudida, `turn:0` golpe por la espalda.

Golpes: `jab cross upper kmid khigh knee axe sweep back fly pkick slam` y con espada `slash slashb slside slup`.
Reacciones: `hhead hgut hup` (recibe), `block pblock pback` (para), `plean pduck phop lean duck` (esquiva).

Deja 4 a 5 fotogramas entre golpes de un combo rapido y 7 a 10 entre golpes sueltos. Los combos se cuentan solos. Tras un golpe fuerte da 15 a 30 fotogramas para que se lea la caida.

## Poses

`stand pocket guard start dash wind jab cross upwind upper kwind kmid khigh knee fly axeup axe sweep back slam land kneel hhead hgut hup limp fall tuck block palm wide raise push power lean duck slash slup slside lie hover pblock pkick pback pduck plean phop pstomp smoke exhale angry roarp throwc pullc swing grabbed slashb iai passp chamber walkA walkB`

Caida al suelo: `fall` con `rot` de unos -70 u 88 y despues `lie` con `rot:-88` (cae hacia atras) u `88` (hacia delante).

## Poderes y gestos

Funciones del fotograma, de 0 a 1 o un poco mas:

- `F.ice=f=>...` punios de hielo; `F.el=f=>...` electricidad; `F.fire=f=>...` pierna en llamas.
- `F.sword=1; F.swOn=f=>...` espada: los tajos y silbidos salen solos.
- `F.traje='zero'|'alakram'` vestuario ninja completo; para otro personaje aniade su paleta a `TRAJES` en `traje.js`. Sin `traje` queda el monigote liso.
- `F.cig=f=>...` cigarro (Rojo). `F.scarf=hex('#2b1c2c')` bufanda.
- `F.face=f=>'calm'|'smirk'|'frown'|'grit'|'shout'|'pain'|'pant'` boca de base; los gritos la abren solos.

`ss(a,b,f)` es una rampa suave de 0 a 1, `lerp(a,b,p)` mezcla, `C.J(F,'handA',f)` da la posicion de una articulacion (`head neck hip mid handA handB footA footB knA tip`).

## Efectos

`S.f(tipo,f,{...})`. `p` puede ser un punto o una funcion que lo calcule.

- `bolt {a,b,dur,s,br}` rayo; `rage {F,end,k}` furia de fuego; `orb`, `beam`, `pillar`, `dome` energia
- `spear`, `frost`, `spikes`, `iceblock`, `shards` hielo
- `dust {p,s,col}`, `rocks {p,n,s,col}`, `crack {p,s}`, `leaves`, `tree`
- `ring`, `burst`, `star`, `lines`, `clone`, `whirl`, `puff`, `cigfly`

Para los que no aparecen en `plantilla.js`, copia una llamada real: `grep -o "S.f('spear'.*" duelo.js`. Sus parametros estan en `engine.js`.

`S.slam(f,p,{s,col,rc,dc})` golpe contra el suelo; `S.impact(f,n,F,articulacion,{c,s,inv})` fotograma de impacto en blanco y negro (2 a 5 por video); `S.shake(f,fuerza)`; `S.snd(f,nombre,volumen)`.

## Luz, color y poderes (`luz.js`)

`const X=Luz(S,{mundos:{nombre:{m,l,k,motas,v}}})` va justo despues de `Coreo(S)`. `m` tinta el fondo, `l` y `k` son la luz detras de los luchadores, `motas` los tonos del aire y `v` la vinieta. Un mundo puede ser una funcion del fotograma para que el color cambie con la historia; la ciudad se llama `ciudad`. Desde ahi todo `S.hit` y `S.slam` lleva chispas, fogonazo, onda y golpe de camara segun su fuerza (`pw`), y cada fotograma sale con color, resplandor y vinieta. Tonos: `azul naranja rojo morado verde oro`. Usa un tono por luchador.

| Orden | Que hace |
|---|---|
| `X.poder(a,b,tono,F,k)` | apaga y tinta el mundo mientras dura un poder. Es lo que mas se nota |
| `X.aura(a,b,F,tono,{s,al})` | llamas de picos por capas detras del luchador |
| `X.sello(a,b,F,tono,{s,n,dir})` | circulo de poder que gira en el suelo |
| `X.pilar(a,b,F o [x,0,z],tono,{s})` | columna de energia con anillos; 2 o 3 por video |
| `X.luna(f,A,B,tono,{s,dur})` | media luna de energia que vuela de A a B |
| `X.golpe(f,fuerza)` | zoom, giro, desenfoque radial y separacion de color |
| `S.f('choque',a,{end,at,c,c2,s})` | dos poderes empujandose |
| `S.f('lineas',a,{end,at,c})` | lineas de velocidad; `at` devuelve un punto de pantalla (`pr(...)`) |
| `S.f('llamas',a,{pts,c,s,vida})`, `'chispas'`, `'fogonazo'`, `'onda'`, `'brasa'` | sueltos, para rematar |

Receta de un poder: primer plano contrapicado del que carga (`d` 3, `yaw` +-35 hacia su cara, `p` -9, `roll` 8) con aura, sello y `X.poder` 8 fotogramas antes; disparo con `X.golpe` y lineas; plano abierto para ver el efecto. Entre poderes deja descansar el color, o ninguno destaca. En los tramos grises usa `retardo:4.1` en `S.slam` para que la onda no tape al luchador.

Medidas de los videos que el usuario puso de ejemplo de color profesional: saturacion media 0,63-0,78 y centro entre 2,4 y 2,6 veces mas claro que los bordes. Sin `luz.js` esto daba 0,35 y 1,3.

## Romper el escenario (`entorno.js`)

| Efecto | Uso |
|---|---|
| `S.f('objeto',de,{n,x,z,w,h,rompe,dir,alt,m,back:1})` | una pieza de `bg.js` (`obel`, `anubis`, `sarc`, `sarcm`, `T1`...) que estalla en `rompe` y deja los trozos en el suelo. `m` es el tinte del mundo en `Luz`. Si la pieza ya esta en `PR`, ocultala con `BG.oculta.add(mundo+x)` |
| `S.f('crater',f,{p,v,s:q=>radio,back:1})` | hueco con grietas en una pared; `v` es la direccion que sube por ella |
| `S.f('bloques',f,{p,n,sz,s,d,v,col,desde,end})` | piedras con volumen que saltan, ruedan y se quedan |
| `S.f('bloque',f,{at,an,tam,end})` | un bloque controlado: para lanzarlo o partirlo |
| `BG.pir={x,z,m,h}` | piramide solida cercana en `egipto` |

`kitanna.js` trae `rompe(...)` (objeto + polvo + chispas + sonido + camara), `choca` (pared) y `sarco`. El luchador vuela con `mv(R,q,'grabbed',{x,y,z,rot,e:'lin'})`, el choque lleva camara lenta desde `q+.3`, y despues vuelve a `z:0` de un salto o una carga. `back` decide si se dibuja detras de los luchadores: cambialo cuando estos cambien de profundidad.

## Roturas de hueso (`hueso.js`)

Al usuario le importa que se vea bien la parte que se quiebra. La camara entra en el cuerpo, el hueso llena la pantalla y se ve entero un instante; cruje a 0.30 del tramo y se rompe del todo a 0.56, con astillas, polvo y trozos flotando en camara lenta. Pon 2 a 4 por video de 80 s, cada una con un hueso distinto, y solo tras golpes muy fuertes. El estilo es de radiografia: fondo negro azulado, hueso translucido con borde luminoso, grano de placa y sin sangre; el usuario pidio colores oscuros, no hueso color crema. El lado del golpe se calcula solo; `sub` negativo hace que el brazo venga desde arriba.

## Camara

`C.cam(f,{on,d,yaw,p,roll,dy})`: `on` es `'mid'` (los dos), 0 o 1 (un luchador); `d` distancia; `yaw` giro; `p` picado positivo o contrapicado negativo; `roll` inclinacion; `dy` sube el encuadre.

Es una sola toma: cada clave es un punto de paso. Pon una cada 20 a 40 fotogramas, d de 3.6 a 4.6 para el cuerpo a cuerpo y 5 a 8 para poderes y planos generales. Manten `yaw` entre -45 y 45 cuando pelean sobre el eje x; cerca de 90 uno tapa al otro.

## Escenarios

`Scene(0,[B,R],f=>({kind:'city',mix,world:()=>'forest'}))`: `world` devuelve `'forest'`, `'desert'`, `'snow'`, `'troya'` o `null` (ciudad gris; `mix` 0 dia, 1 noche). Toda pelea lleva dos, con un unico cambio:

```js
let W=()=>null;const S=Scene(0,[B,R],f=>({kind:'city',mix:.5,world:(q=f)=>W(q)}));  // el parametro q es necesario: separa los efectos de cada mundo
W=C.breakTo(500,509,null,'forest');
```

Haz que el golpe lo justifique: gancho, caida o embestida 2 a 4 fotogramas antes de `f`, y polvo, escombros y camara lenta justo despues de `g`. Los efectos creados antes de `g` no se ven en el mundo nuevo (tampoco un rio, una roca o una lanza clavada: vuelve a crearlos). La ciudad tiene una casa con pared rompible; usala mirando el bloque de la pared de `duelo.js`.

## Marcador

`makeHud(S,{show,wins,from,clock,signs})`. `from` es el numero inicial del reloj y `clock:[[0,KO]]` el tramo en que corre. En `signs`, `o` es fotograma de video y `f` de historia; usa `o` en el arranque para que la camara lenta no los alargue. `S.outs` hace lo mismo con los sonidos. `wins:[[KO+2],[]]` enciende la victoria de la izquierda en ese fotograma; `[-1]` la deja encendida desde el principio. `c` en un rotulo es su color: ponlo del ganador, con un tono claro.

## Fallos comunes

- `AVISO: falta el cambio de escenario`: aniade `C.breakTo`.
- `Cannot read properties of null`: algo quedo detras de la camara; comprueba que `pr()` no devuelva null antes de usarlo.
- Un plano de rayos X que no se ve: un `S.impact` lo tapa; pon `f` despues de que termine.
- `AVISO solape`: dos ordenes chocan en el mismo personaje. La nueva manda; separa los tiempos.
- `key order`: orden escrita hacia atras en el tiempo.
- `pose X`: el nombre no existe.
- Uno tapa al otro: cambia `yaw` o separa a los luchadores.
- Un luchador minusculo: el encuadre se abre para meter a los dos; acercalos o usa `on:0`.
