# Plantel: trece luchadores con golpes ya montados

El usuario los pidio enviando fichas y dibujos de un videojuego conocido. Son **version propia**: nombre, emblema y traje distintos. Nunca uses los nombres, logos ni emblemas originales, tampoco en descripciones o hashtags, ni los acerques mas a los dibujos. MAX es el nombre que eligio el usuario; los otros siete son propuestas mias y el puede cambiarlos (en pantalla: `label`).

| Nombre | Archivo | Como se crea | Voz / color / tono | Helper y golpes |
|---|---|---|---|---|
| MAX, soldado de brazos bionicos | `max.js` | `vest:MAX` | `max` / `fi` / naranja | `PoderMax`: calor, embestida, terremoto, presa, molino, onda, doble |
| KAO, monje del sombrero de filo | `kao.js` | `vest:KAO` | `kao` / `ja` / jade | `PoderKao`: lanza, tele, tornado, picado, shaolin, trampa |
| TORGAN, gigante de cuatro brazos | `torgan.js` | `vest:TORGAN,tam:1.42,margen:2`, `alc` | `torgan` / `fi` / infierno | `PoderTorgan`: ruge, cuatro, pisoton, salto, tritura, aliento, lanzar |
| ZYRON, ninja maquina | `zyron.js` | `vest:ZYRON` | `zyron` / `ve` / verde | `PoderZyron`: red, bombas, aire, sierra, fuego, combate, autodestruccion |
| RAIKO, dios del trueno | `raiko.js` | `vest:RAIKO` | `raiko` / `cy` / azul | `PoderRaiko`: rayo, tele, vuelo, onda, campo, descarga, tormenta, cielo |
| KRAGOR, emperador del martillo | `kragor.js` | `vest:KRAGOR,tam:1.26,margen:1.7,sword:1,largo:1.5,lanza:1`, `alc` | `kragor` / `mo` / morado | `PoderKragor`: grito, martillo, lanza, embestida, orbes, roba, azote, final |
| SKARN, salvaje de cuchillas | `skarn.js` | `vest:SKARN` | `skarn` / `rd` / rojo | `PoderSkarn`: saca, tajos, chispa, carga, giro, salto, empala, ruge |
| NOVA, estrella de cine | `nova.js` | `vest:NOVA` | `nova` / `ve` / verde | `PoderNova`: patada, gancho, bolas, bajo, sombra, acro, final (claqueta) |

Segunda tanda (tambien version propia; nombres propuestos por mi):

| Nombre | Archivo | Voz / color / tono | Helper y golpes |
|---|---|---|---|
| UMBRAK, sombra viva | `umbrak.js` | `umbrak` / `mo` / sombra | `PoderUmbrak`: clon, placaje, desliza, portales, garras, orbes, caida, final (eclipse y seis dobles). `FX.doble`, `FX.portal`, `FX.charco`, `FX.brazos` |
| DRAKO, monje del dragon | `drako.js` | `drako` / `fi` / infierno | `PoderDrako`: bolas, vuelo, bici, shaolin, destello, ascenso, final (dragon gigante). `FX.dragon` con `at(f)` |
| VENOX, lagarto de acido | `venox.js` | `venox` / `ve` / acido | `PoderVenox`: lengua, latigo, acido, esfera, invisible, garras, desliza, final (fauces). `F.fauce` abre la boca |
| SAYRA, asesina de los sai | `sayra.js` | `sayra` / `mg` / magenta | `PoderSayra`: sais, cielo, rodar, danza, mordida, clavada, final (boca de colmillos). `F.colmillo` baja la mascara |
| VARGA, reina de cuatro brazos | `varga.js`, `tam:1.34,margen:1.9` | `varga` / `or` / oro | `PoderVarga`: cuatro, palmada, azote, aplasta, molinete, sismo, final (meteoro) |

Todos estan en `FICHA` (`torneo.js`), listos para `torneo({a,b,...,v:3})`. Presentacion: `presenta.sh salida NOMBRE` o `FILM=presenta Q=NOMBRE node render.mjs sheet ...`; el catalogo esta en `presenta.js`. En `S.hit(f,F,j)`, `j='mid'` significa que F es quien **recibe**; para el atacante usa mano o pie.
Las voces nuevas salen de otras con el tono cambiado (sin generador de voces en esa sesion): se pueden sustituir.

## Uso
```js
const K=Cine(S,C),M=PoderMax(S,C,X,K,B,R),Q=PoderKao(S,C,X,K,R,B);   // (…, atacante, rival)
f=M.embestida(f); mv(R,f+4,'guard',{e:'io'}); f+=5; f=Q.tornado(f,5);
```
- Cada golpe recibe el fotograma de inicio y devuelve el de fin, con la victima ya de rodillas o en pie. `lanzar`, `autodestruccion`, `tormenta`, `final`, `empala` devuelven ademas el fotograma del impacto; `vuelo` devuelve `{fin,x,d}`.
- Incluyen sonido, voz, danio y efectos. Pon tu la camara y los tramos lentos: hay un ejemplo por personaje en `presenta-*.js`.
- Crea los dos helpers aunque uno no ataque: instalan luces, boca, cuchillas o sombrero.
- En una pelea de verdad mezcla golpes montados con intercambios `atk` y contraataques; las presentaciones son catalogos, no peleas, y no tienen dos escenarios.
- Remates: con luz, rayos X y lanzamientos. Sin visceras ni mutilacion con sangre.
- Para que se vea la cara en una pose de presentacion: `h:-38` si mira a la derecha, `h:218` a la izquierda.
- Ropa que cubre parte del torso: `DU.parche` (pega al borde lo que queda detras). `PG` no dibuja nada si un punto es nulo.
- No pongas un personaje sobre un escenario de su mismo color (TORGAN en `desert` desaparecia).
