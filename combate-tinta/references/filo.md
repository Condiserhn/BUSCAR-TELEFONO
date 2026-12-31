# Filo: duelo de espadas de cine

Tecnicas medidas en un video de referencia que envio el usuario (48 s, dos guerreros con espada). Tomamos ritmo, camara y sonido; nunca sus personajes, fondos ni nombres. Todo esta en `filo.js` y se activa con la version 2 del director: `V=2 FILM=pelea NUM=60 node render.mjs ...`, o `v:2` en `torneo({...})`, o un septimo dato `2` en la fila de `peleas.js`. La version 1 (las primeras 64 peleas) queda igual.

| Que hace el video | Medida | Orden |
|---|---|---|
| **Miradas.** Se separan y se miden, camara por encima del hombro: uno enorme, el otro lejos | 2 a 3 s, cuatro veces en 40 s; el volumen baja unos 8 dB, no a cero | `mirada(f,{arde,n,t})` |
| **La hoja se enciende.** Primer plano del filo, el rival detras desenfocado | 1,3 s de oscuro a rojo vivo | `enciende(f,A)` |
| **Tajos gigantes** que cruzan la pantalla y dejan bruma | luz 5 f, bruma 20 f o mas | `tajo(f,F)`, `FX.arco` |
| **Rocas.** El suelo sale en losas, uno corre y salta por ellas y el otro las parte | 3 losas en 3,5 s, un corte por salto | `losas(f,A)`, `FX.losa` |
| **Plano cenital** con cruces a toda velocidad | 2,7 s, 5 pasadas | `cenital(f,A,n)` |
| **Traba** de aceros con chispas y camara que gira; acaba en patada | 0,8 a 1,2 s | `traba(f,A)` |
| **Fotograma de tinta**: papel blanco, siluetas negras, brochazo de color | 2 f en golpes sueltos, 1,2 s sostenido en el gran corte | `imp('tinta')`, `congela('tinta')` |
| **Fotograma de lineas**: contornos sobre negro y rayos de color | 1,4 s | `congela('lineas')` |
| **Cruce final**: ola de rocas, la atraviesa, pasa de largo, pausa, el otro cae | pausa 1,2 s antes de caer | `cruce(f,A)` |

Sonido (`audio.py`): `acero` (parciales de 2,5 a 6,7 kHz, cola de 150-220 ms, grave seco debajo), `acerolargo`, `tajazo` (soplido con 65 % de energia bajo 200 Hz), `roce` (hojas que se aprietan), `calienta`, `tension` (viento bajo; no es musica) y `brillo`. En la mirada hay viento, latido, pasos y roce: el usuario pidio pausas, pero no quiere partes mudas.

El usuario dijo que las pausas en las que los rivales se miran hacen que la pelea no sea aburrida: toda pelea nueva lleva al menos tres. El color del brillo es el de cada luchador. Sin espada, se encienden los punios.
