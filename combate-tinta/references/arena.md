# Arena: el escenario entra en la pelea

Medido en dos videos que envio el usuario (una arena nevada con guerreros y un patio con uno contra muchos). Solo tomamos tecnica: nunca sus personajes, fondos ni nombres. Se activa con la version 3 del director (`V=3`, `v:3` en `torneo({...})` o septimo dato `3` en `peleas.js`), que incluye tambien todo lo de `filo.md`. Las versiones 1 y 2 no cambian.

| Que hacen los videos | Medida | Orden |
|---|---|---|
| **El suelo se parte y se queda partido.** El golpe cruje en primer plano, un fotograma de tinta, y se ve desde muy arriba como se abre | 0,8 s de crujido, 1,5 s aereo; el suelo roto dura el resto del escenario | `suelo(f,A)`, `FX.placas` |
| **Suben por las paredes** y pelean en el aire | carrera de 1,5 s, saltos de muro a muro | `paredes(f,A)`, `FX.muro` |
| **Incrustado en la pared**: crater, aros, brazos abiertos, resbala | 0,6 s clavado antes de caer | dentro de `paredes` |
| **La camara da la vuelta entera** sin cortar | 360 grados en 5 a 8 golpes, uno cada 0,5 s | `giro(f,A,n)` |
| **El tajo final divide la arena**, visto desde arriba | 1 a 2 s | `zanja`, dentro de `cruce` |

Sonido. Golpe de referencia: 46 % de la energia bajo 120 Hz, 16 % hasta 300, 17 % hasta 1000, casi nada sobre 3 kHz y cola de 0,4 s; por eso en la version 3 `punch` pasa a `pum` y `heavy` a `pumazo`. No subas mas el grave: en el altavoz de un movil no se oye. `cruje` es el suelo que aguanta.

**Gritos: solo en los golpes de mas poder.** Lo pidio el usuario al comparar con estos videos (casi no tienen voz). La version 3 filtra `S.vox`: quedan unos 15 en 80 s en vez de 72. No anadas voces sueltas.

## Subir por objetos, no solo por paredes (`objetos.js`, version 4)

El usuario pidio que no todo fueran muros: "puedes utilizar varios objetos... incluso solo piedras". `V=4` (o `v:4`) hace lo mismo que la 3, pero en lugar de `paredes` usa lo que hay en el sitio:

- `escalones(f,A)`: un pisoton levanta losas, coches o piedras (segun el mundo, tabla `TIPOS`); saltan de uno a otro, pelean encima del mas alto y el ultimo golpe lo parte.
- `tronco(f,A)`: cae un arbol gigante y queda de rampa; suben peleando y se parte. Para `forest`, `selva` y `viviente`.
- `sube:['escalones','tronco']` en la configuracion elige que se usa en cada escenario (tambien vale `'paredes'`). Alterna entre peleas seguidas.

Al estar sobre algo, da siempre `x` e `y` en cada `mv`: si falta `y`, el luchador vuelve al suelo.

Ejemplo completo: `zero2.js` (`FILM=zero2`), Zero contra Alacran rehecho: entrada propia (`entrada`), remate del escorpion de fuego (`FX.escorpF`/`FX.escorpA`), rayos X con aguijon (`aguijon:1`) y pose final fumando (`pose:'smoke'`).
