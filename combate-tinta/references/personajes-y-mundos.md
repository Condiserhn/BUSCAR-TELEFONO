# Personajes y mundos

## Personajes que ya existen

| Personaje | Como se crea | Detalles |
|---|---|---|
| Zero | `mkB()`; `F.traje='zero'` | ninja azul, hielo y rayo, espada (`F.sword=1`) |
| Alacrán | `mkR(2)`; `F.traje='alakram'` | ninja oro y negro, bufanda roja, fuego, cadena, cigarro |
| Ares | `F.vest=ARES` | yelmo, capa, espada; `F.ko=f=>...` le pone ojos en cruz |
| Atenea | `F.vest=ATENEA` | casco, pelo, vestido, lanza y escudo; `F.esc=f=>0..1` lo levanta, `F.brillo=f=>0..1` lo ilumina |
| Kitanna | `F.vest=KITANNA` | dos abanicos de acero, uno por mano: `F.ab=(f,n)=>0..1` apertura; `F.sinAb={A:[[f0,f1]],B:[]}` los oculta mientras vuelan (`FX.abanico`) |
| Montaru | `F.vest=MONTARU`, `tam:1.3`, `tras:.7`, `margen:2` | cuatro patas, cuernos y cola. `F.colas.push({f,d,to})` latigazo; `F.laser=f=>0..1` brillo de ojos con `FX.laser`; `F.corte=f` corta la cola (`FX.colacortada`) |
| Afrodita | `F.vest=AFRODITA` | baston de perla, corona de aros, cinta flotante; `F.amor=f=>0..1` enciende un corazon en sus manos. Voz `afrodita` |
| Zeus | `F.vest=ZEUS` | rayo de los ciclopes en la mano, barba y pelo blancos, laurel; `F.rayo=f=>0..1` electrifica ojos y manos. Voz `zeus` |
| Hades | `F.vest=HADES` | bidente, corona de puas, capa rota, cinturon de Cerbero; `F.sombra=f=>0..1` enciende fuego morado. Voz `hades` |

Ares y Atenea se crean con `new Fighter({name,col,acc,seed})` como en `ares.js`: ahi estan tambien `largo` (longitud del arma), `alc` (distancia de cada golpe con arma larga), `lanza:1` y `voice`.

En `kitanna.js` estan las ayudas `aguijon` (cola), `laser` y `lanza` (abanico de ida y vuelta); copialas para otras bestias. `tam` agranda a un luchador, `tras` y `margen` desplazan y abren el encuadre para que quepa un cuerpo largo, y `sinBase:1` en el traje quita el monigote de debajo.

## Personaje nuevo

- **Rapido:** `luchador('VERDE','#2f9a4c','#9dffb0',{voz:'azul',bufanda:'#1c2b1e',golpe:'cy'})`.
- **Traje ninja con otros colores:** aniade una paleta a `TRAJES` en `traje.js` y usa `F.traje`.
- **Disenio propio:** haz un objeto como `ares` o `atenea` en `dioses.js` con las mismas funciones (`silueta, pierna, brazo, hombrera, de_frente, torso, fajin, faldon, cabeza, arma`) y asignalo a `F.vest`. Reutiliza `cloth` (telas, pelo y capas que ondean), `plate` (metal), `curve` y `headB`. `silueta` debe llamar a todas las piezas que sobresalen, o el contorno de la camara lenta saldra mal.

Consejos aprendidos:

- Cada luchador necesita un color dominante distinto, que se lea en pequeno, y una silueta reconocible (cresta, capa, pelo, arma).
- Las telas y el pelo se ven finos de perfil: usa la opcion `cam` de `cloth` para que se abran hacia la camara.
- Brazos y piernas de un tono distinto al traje para que los golpes se lean.
- Las mujeres guerreras llevan coraza o traje completo; disenio de heroina, sin sexualizar.
- Inspirarse en imagenes del usuario esta bien; copiar mascaras, emblemas o nombres de personajes con duenio, no. Dilo con naturalidad.

Compruebalos antes de coreografiar con una escena corta que recorra poses (`guard, jab, block, khigh, hgut, raise, kneel, lie`) y gire la camara de -50 a 170 grados.

## Mundos que ya existen

`null` ciudad gris (`mix` 0 dia, 1 noche) · `'forest'` bosque nocturno · `'desert'` desierto rojizo · `'snow'` nevado de noche · `'averno'` Inframundo de lava con el palacio de Hades · `'tartaro'` abismo de cristales y titanes encadenados (piezas `pilR pilE criE rocR`) · `'olimpo'` templos sobre las nubes · `'grecia'` acropolis al atardecer (piezas rompibles `colO colG estO estG`) · `'egipto'` piramides de noche con luna calavera · `'tumba'` sala de sarcofagos y momias (anade `FX.tumbas` y `FX.murcielagos` para que se mueva) · `'troya'` llanura de Troya con murallas, monte Ida y naves (`FX.rio` dibuja el Escamandro).

## Mundo nuevo

En `bg.js`, busca `troya` y sigue sus cinco apariciones:

1. `WD`: colores de cielo, suelo, niebla y tinta.
2. `wpano`: el horizonte pintado. `Y(t)` convierte altura en pixeles; el centro de la vista cae en `PW*.25`.
3. `wground`: textura del suelo.
4. `prop`: objetos sueltos (arboles, tiendas, rocas).
5. `PR`: donde van, como `[nombre,x,z,ancho,alto]`. La pelea ocupa x de -4 a 6 y z cerca de 0; pon los objetos con z mayor que 14 o menor que -14.

Los dos escenarios de una pelea deben contrastar en color (gris y bosque, Troya dorada e Inframundo rojo) para que el salto se note en un movil.
