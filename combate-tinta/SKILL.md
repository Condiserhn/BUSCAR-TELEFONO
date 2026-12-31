---
name: combate-tinta
description: Crea videos verticales de peleas de monigotes (stick figures) estilo anime y juego de lucha, animados por codigo y con sonido - golpes, poderes, armas, trajes, camara lenta, roturas de hueso en rayos X, barras de vida, combos, K.O., efectos y gritos. Usala siempre que pidan un video de pelea, batalla, combate, duelo o versus entre dos personajes (ninjas, dioses como Ares y Atenea, Afrodita, Zeus y Hades con Cerbero, Max, Kao, Torgan, Zyron, Raiko, Kragor, Skarn, Nova, Umbrak, Drako, Venox, Sayra, Varga, monstruos, Kitanna contra Montaru, guerreros, "Azul contra Rojo", Zero contra Alacran), un Round 2, Round 3 o revancha, un corto de lucha para TikTok, Reels o Shorts, crear un personaje o escenario para esas peleas, o cambiar, mejorar o volver a sonorizar uno de estos videos, aunque no nombren la skill ni digan "monigotes". No sirve para video realista o con actores, para editar grabaciones ni para reels de producto.
---

# Combate de tinta

Motor propio que dibuja peleas de monigotes 1080x1920 a 24 fps y les pone sonido. Cada fotograma es una funcion pura de su numero: no uses `Math.random`, relojes ni estado entre fotogramas, porque varias paginas renderizan a la vez y desordenadas.

`<skill>` es la carpeta de este archivo. Trabaja en una copia, no dentro de la skill instalada.

## Flujo

1. **Aclara lo que cambie el resultado:** quien pelea, quien gana y como termina. Si falta el resto, decide tu: 80 s, dos escenarios, un solo ganador. Responde en el idioma del usuario y sin jerga.
   Si la pelea es de mitologia o historia, investiga antes donde ocurrio y como acabo, y basa ahi escenario y desenlace. Di que es una recreacion, no una copia exacta.
2. **Prepara el proyecto.**
   ```sh
   node <skill>/nuevo.mjs <carpeta> --nombre round2 --round "ROUND 2" --segundos 80
   ```
   Crea `round2.js` (una pelea completa de ejemplo que ya funciona, con dos escenarios) y `round2.html`, y copia el motor. Conserva los cortos que ya hubiera. La plantilla tiene unos 26 s de historia: para 80 s escribe mas pelea, no la estires.
3. **Personajes y escenarios.** Si hacen falta nuevos, lee `references/personajes-y-mundos.md` y miralos en una hoja de prueba antes de coreografiar.
4. **Escribe la pelea.** Lee `references/coreografia.md`. Ejemplos terminados de 80 s: `duelo.js` (Zero contra Alacran), `kitanna.js` (Kitanna contra la bestia Montaru; el mejor ejemplo de `Luz`, cola, laser y abanicos lanzados) y `ares.js` (Ares contra Atenea; el mejor ejemplo de `C`, con ayudas `seq` y `egida`).
5. **Mira antes de renderizar:**
   ```sh
   export FILM=round2
   node render.mjs events ev.json                 # errores, avisos y ajuste del tramo final
   node render.mjs sheet hoja.jpg 0 1920 40 540   # desde hasta paso ancho; reparte en varias
   ```
   Mira el arranque, los dos escenarios y el momento de traspasar, cada poder, cada camara lenta, los rayos X, el K.O. y el final. Corrige y repite.
6. **Video final.** `node crear.mjs --pelicula round2 --prueba` hace 5 s; sin `--prueba`, el video entero en `salida/round2.mp4`. Tarda de 5 a 15 minutos: ejecutalo en segundo plano.
7. **Comprueba antes de entregar:** ffprobe debe dar 1080x1920, la duracion pedida y **24 x segundos fotogramas** (si faltan, el render se corto y el final queda congelado); saca una hoja a 1 fps del MP4 y mirala entera. Tu no puedes oirlo: di lo que has medido y pide que lo escuchen.
8. **Entrega** el MP4 y, si va a redes, ofrece una descripcion corta con pregunta para comentar y exactamente 5 hashtags relacionados con la pelea, en un bloque para copiar y en un `.txt`. El primero es siempre `#combat`: es el nombre del perfil del usuario. La descripcion va en ingles y empieza con los nombres y el emoji del poder de cada uno, por ejemplo `❄️ ZERO VS ALACRÁN 🔥 ROUND 1`. Sin corazones: no pegan con una pelea. Usa emojis de poder o combate (❄️ 🔥 ⚔️ 👹 💀 ⚡ 🦂). No afirmes que son tendencia sin haberlo comprobado.

Requisitos: Node 20+, Python con numpy y `npm install` en la carpeta (trae Playwright con Chromium y ffmpeg). Si Playwright y ffmpeg ya estan en el sistema, no reinstales.

## Gustos ya aprendidos

Son correcciones del usuario sobre versiones anteriores. Aplicalas salvo que pida otra cosa:

- **Arranque inmediato:** en el primer segundo ya hay un golpe en marcha, en camara lenta. Los rotulos van encima, sin intro.
- **Sonido solo de la accion:** golpes secos sin eco, silbido en cada espadazo, electricidad, fuego, hielo, cadenas, objetos que se rompen, gritos y jadeos. Sin musica, sin narracion y sin ambiente. El locutor dice ROUND 1, FIGHT y K.O. en todas las peleas, con su rotulo en ingles al empezar: el usuario quiere que siempre se sepa que round es. Las voces van sin efectos.
- **Final sin jadeos.** Los jadeos sueltos en el desenlace le sonaron a gemidos. En el ultimo duelo y despues del K.O. deja solo gritos de golpe, el grito del K.O. y el locutor. En el resto, pocos y nunca varios seguidos.
- **Huesos rotos con peso:** chasquido seco, grave que aguanta y cola de crujidos; en imagen, primerisimo plano tipo radiografia oscura, con particulas y camara lenta (ver `references/sonido.md`).
- **Luz y poderes de nivel profesional.** El usuario sintio que faltaban chispas y efectos de camara. Usa siempre `Luz(S,...)`: fondo oscuro tintado, colores intensos, auras, sellos, chispas en cada golpe y camara que reacciona (seccion "Luz, color y poderes" de `references/coreografia.md`). Toma la tecnica de los videos de ejemplo, no sus personajes.
- **Todos los textos en pantalla, en ingles.** ROUND 1, FIGHT!, K.O., HITS, COMBO!, BRUTAL!, "ZERO WINS", nombres de dioses en ingles (ATHENA). Nada de "GANA" ni signos de apertura. Los nombres propios que eligio el usuario (ALACRÁN, KITANNA, MONTARU) se quedan. Con el usuario se habla en espaniol; la descripcion de TikTok va en ingles.
- **Sangre solo en el instante del golpe.** Desaparece enseguida y nunca queda en cuerpos ni suelo, para reducir el riesgo de que TikTok retire el video.
- **Dos escenarios en cada pelea, siempre.** Se empieza en uno y, hacia la mitad, un golpe hace que atraviesen algo (techo, pared, suelo) y salgan en el segundo, donde se quedan hasta el final. Ni cero cambios ni mas de uno. Tiene que verse el momento de traspasar: rotura, camara siguiendolos y llegada con escombros. Faltó en Ares contra Atenea y el usuario lo echó en falta cuando ya la habia publicado; comprueba en las hojas de contacto que ambos escenarios salen antes de entregar. Usa `C.breakTo`.
- **Pelean con el escenario.** El usuario lo pidio expresamente: que un golpe mande al rival contra la piramide, que rompan estatuas, sarcofagos, paredes o arboles. Pon al menos dos choques grandes en cada escenario, con hueco, escombros que quedan en el suelo y alguien que use un trozo como arma. Herramientas en `entorno.js` (seccion "Romper el escenario" de `references/coreografia.md`).
- **El cambio de escenario se tiene que notar.** Dos reglas que el usuario pidio tras no verlo en Atenea contra Afrodita: (1) la luz cambia de golpe entre un mundo y otro, por ejemplo dia claro y dorado arriba y noche azul abajo (`m`, `l`, `v` de `Luz`); (2) se cuenta en tres planos claros: el suelo o la pared se abre y se ve el hueco, el trayecto muestra lo que dejan atras y lo que se acerca, y la llegada es un golpe grande. Modelo: `boquete`, `losas`, `caida` y `cometa` en `afrodita.js`, usados en `olimpo.js`. Un destello y un corte no bastan.
- **Miradas y filo de cine (version 2):** el usuario vio la muestra (Skarn contra Zero) y le gusto: es el estilo por defecto de las peleas nuevas. toda pelea nueva lleva pausas en las que los rivales se miran, el arma que se enciende en primer plano, losas que se parten en el aire, plano cenital, traba de aceros y fotogramas de tinta. Lee `references/filo.md`. En las pausas el sonido baja pero no desaparece.
- **El escenario pelea (version 3):** suelo que se parte y se queda roto, carreras por muros de roca, incrustado en la pared, giro de camara de 360 grados y grieta final. Golpes graves y pocos gritos: solo en los golpes de mas poder. Lee `references/arena.md`. Usa la version 3 en peleas nuevas.
- **Contraste de personalidades:** cada luchador con su poder, su arma y su caracter. Zero ataca con rayo, hielo y espada; Alacran es tranquilo, fuma, y cuando se enfada usa fuego y cadenas.
- **Voces acordes al personaje:** gritos de mujer para ellas y de hombre para ellos.
- **Los golpes se tienen que ver:** el destello detras del punio, reaccion clara y barra que baja poco con golpes suaves y mucho con los fuertes.
- **Camara lenta con objetos flotando** y contorno brillante. No uses tramos grises ni mudos (`g:1` en `C.time`): al usuario le parecio que el video se quedaba "como mudo" justo en los mejores golpes. La camara lenta lleva siempre color y sonido.
- **Decorados propios.** Nada de edificios amarillos: el usuario no quiere que parezca copiado de otro canal. Si dan un video de referencia, toma ritmo y tecnica, no sus personajes ni sus fondos.

## Serie Zero contra Alacrán

Son los nombres definitivos que el usuario dio a Azul y Rojo (en pantalla ZERO y ALACRÁN; antes fueron Zero Asoluto y Alakram, ya no se usan): **Zero**, ninja azul de hielo y rayo; **Alacrán**, ninja oro y negro con brazos y bufanda rojos, fuego y cadena. En el codigo siguen siendo `B`/`azul` y `R`/`rojo`. El traje se activa con `F.traje='zero'` o `'alakram'` (`traje.js`). Los disenios se inspiran en ninjas clasicos de juegos de lucha que envio el usuario, pero con emblemas y mascaras propios: no los acerques mas a los originales ni uses sus nombres.

`duelo.js` ya lleva luces: ciudad azul mientras domina Zero, fuego cuando Alacran se enfada, bosque turquesa, y un bloque "LUCES Y PODERES" que sirve de ejemplo para aniadir `Luz` a una pelea terminada sin tocar la coreografia. Zero siempre `azul`, Alacran siempre `naranja`.

Cada round es un video aparte, de 80 s, al mejor de tres. Alacran gano el Round 1. En el Round 2 arranca con esa victoria encendida: en `makeHud`, `wins:[[...],[-1]]` (primero Zero, luego Alacran). Si gana Zero hay empate y el Round 3 decide. Pregunta quien gana el Round 2; no lo decidas tu.

## Ares contra Atenea

`ares.js` + `ares.html`: batalla de 80 s en la llanura de Troya (mundo `troya`), basada en el canto XXI de la Iliada. Personajes en `dioses.js` (`F.vest=ARES|ATENEA`), con cresta, capa, pelo, vestido, lanza, espada y escudo. `B.esc` levanta la egida, que nunca se rompe; `FX.piedra` es la roca, `FX.lanza` una lanza suelta y `FX.egida` el destello del escudo. Se hizo sin locutor (si se rehace, aniade ROUND 1 y FIGHT): gritos de mujer para ella y de hombre para el. Voces en `voces.json`. Atenea lleva coraza y vestido largo; mantenla como guerrera, sin sexualizarla.

## Kitanna contra Montaru

`kitanna.js` + `kitanna.html`: 80 s. Piramides de noche (`egipto`) y, cuando la bestia la estrella y hunde el suelo, tumba con sarcofagos y momias (`tumba`). Personajes en `bestias.js` (`F.vest=KITANNA|MONTARU`). El usuario pidio ella azul con abanicos de cuchillas, el naranja con cola y laser rojo por los ojos, y fondos de terror. Los nombres se escriben asi. Gana Kitanna (propuesta de Claude; el usuario no eligio). Las imagenes de referencia eran de personajes conocidos: se conservan mascara, emblemas y armadura propios, y ella va cubierta. Abre con ROUND 1 y FIGHT, dichos por el locutor.

## Atenea contra Afrodita

`olimpo.js` + `olimpo.html`: 80 s. Empieza en el Olimpo (`olimpo`); Afrodita lanza un corazon gigante, rompe el suelo de marmol, caen peleando entre nubes (`FX.caida`) y siguen en Grecia de noche (`grecia`). Gana Atenea, por decision del usuario. `afrodita.js` trae `F.vest=AFRODITA` y sus poderes: `burbuja` (corazon burbuja), `pop`, `prision`, `manzana`, `petalos`. Tono `rosa`, golpe `ro`. En esta pelea los corazones son el poder que pidio el usuario; en las descripciones siguen sin usarse. Su ropa cubre mas que la imagen de referencia y el disenio es propio. Ayudas utiles: `amor` (corazon que se bloquea, corta o esquiva), `guerra` (teletransportes por el aire), `rompe` y `cerca`. En pantalla: ATHENA y APHRODITE.

## Zeus contra Hades

`hades.js` + `hades.html`: 80 s. Gana Hades, por decision del usuario. Empieza en las puertas del Inframundo (`averno`, fuego rojo), con Cerbero encadenado al fondo; un sol negro revienta el suelo, caen por la garganta (`FX.garganta`) y siguen en el Tartaro (`tartaro`, fuego espectral turquesa). Hades rompe la cadena con el bidente, Cerbero ataca con sus tres cabezas y parte a Zeus en dos (`FX.mitades`: corte de luz, sin visceras ni charcos). Todo en `inframundo.js`: `F.vest=ZEUS` (`F.rayo`), `F.vest=HADES` (`F.sombra`), `FX.cerbero` (su estado se calcula por fotograma: posicion, bocas, a donde mira cada cabeza, cadenas) y `bocaC(estado,i)`, que da el punto de cada boca. `C.xray(...,{mand:1})` rompe el hueso con mandibulas en vez de un punio.

**Segunda version (la buena): `hades2.js` + `hades2.html`** (`FILM=hades2`). Olimpo -> Inframundo con el director de `torneo.js` en `v:3`. Poderes nuevos: Zeus `aguila tormenta relampago jabalina trueno`; Hades `sol almas manos casco cadena`. Opciones del director que estrena y que sirven para cualquier pelea con guion propio: `fijos` (poderes obligatorios de cada escenario, `[quien,nombre]`), `sin` (momentos que se saltan), `hueso1`, `llega` (monta el segundo escenario) y `remate` (final a medida). La semilla ajusta el tiempo: busca una con "tramo final" cerca de x1.

**Cortes de animal, no de espada.** El usuario rechazo `FX.mitades` porque parecia un tajo recto. Para mordiscos y garras usa `FX.desgarro` (borde irregular, columna que se estira y se parte, vertebras) y `FX.aranado` (surcos sobre el cuerpo), con `C.xray(...,{kind:'columna',mand:1,parte:1})`. El borde brilla en dorado (icor), sin sangre que se quede. No pongas `luna`, `cutline` ni sonido de espada en ese golpe.

La cola de Cerbero es una serpiente (Apolodoro, Biblioteca 2.5.12). Tiene que moverse: ondas, balanceo, lengua y mordiscos al aire. La vieja le parecio quieta.

Cuando el usuario pide un remate concreto, ese golpe se tiene que entender: cabeza y victima dentro del cuadro, y despues camara lenta sin un destello que lo tape. Mira ese tramo cada 8 fotogramas.

## Escala de cine

El usuario pidio aplicar a los proximos videos lo aprendido de dos referencias: montanias que se rompen, suelo que se fractura por anillos, ondas de gas, auras de lenguas, espera suspendida antes del golpe y cortes por golpe. Usa `cine.js` (`const K=Cine(S,C)` tras `Luz`) y lee `references/cine.md` antes de coreografiar. Minimo por pelea: una montania o estructura gigante rota, un crater y tres esperas suspendidas.

## Plantel

Ocho luchadores nuevos con todos sus poderes montados: MAX, KAO, TORGAN, ZYRON, RAIKO, KRAGOR, SKARN y NOVA. Lee `references/plantel.md` antes de usarlos. Son disenios y nombres propios; no uses los del videojuego en el que se inspiran.

## Que leer

- `references/coreografia.md`: antes de escribir o cambiar cualquier pelea.
- `references/personajes-y-mundos.md`: para trajes, armas, escudos y escenarios, existentes o nuevos.
- `references/arena.md`: suelo, muros, giro de 360 y sonido de golpes de la version 3.
- `references/filo.md`: tecnicas de duelo de espadas y como activarlas.
- `references/sonido.md`: para sonidos, voces nuevas, locutor o volumen.
- `references/cine.md`: ritmo, roturas gigantes, ondas, auras y sonido, con cifras medidas.
- `references/plantel.md`: los ocho luchadores, sus golpes y como llamarlos.
- `references/calendario.md`: las 64 peleas de Round 1 previstas, con sus dos escenarios. Sin dioses del Olimpo.
- `references/torneo.md`: fabricar peleas en serie con el director, los veinte escenarios y las doce fichas.
