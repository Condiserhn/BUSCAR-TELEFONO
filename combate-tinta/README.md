# Combate de tinta

Corto vertical (1080x1920, 24 fps) de peleas de monigotes, animado por código. Sin voz.

- `engine.js`: esqueleto, cámara, estelas, rayos, fuego, fotogramas de impacto y escenarios.
- `luz.js`: color, resplandor, auras, poderes, chispas y golpes de cámara.
- `entorno.js`: objetos, paredes y bloques que se rompen.
- `coreo.js`: órdenes de coreografía. `duelo.js`, `ares.js` y `kitanna.js`: peleas terminadas. `plantilla.js`: punto de partida.
- `traje.js`, `dioses.js`, `hueso.js`: vestuario, dioses y roturas en rayos X.
- `bg.js`: escenarios pintados (texturas a brocha y tinta sobre WebGL).
- `audio.py`: efectos por capas, sin música (requiere numpy).

## Usarlo en tu ordenador

1. Instala [Node.js](https://nodejs.org) (20 o superior) y [Python](https://www.python.org). En Windows marca "Add Python to PATH".
2. Abre una terminal en esta carpeta y ejecuta una sola vez:

```sh
npm install
python -m pip install numpy
```

3. Prueba de 5 segundos y, si va bien, el video completo:

```sh
npm run prueba
npm run video
```

El resultado queda en `salida/`. Opciones: `node crear.mjs --gpu` (usa la tarjeta grafica), `--nucleos 4` (deja libre parte del equipo), `--salida round1.mp4`.
Para ver la animacion al instante, sin sonido, abre `duelo.html` en Chrome.

## Crear otra pelea

`node nuevo.mjs . --nombre round2 --round "ROUND 2"` y despues `node crear.mjs --pelicula round2`. Guia completa en `SKILL.md`.

## Comandos sueltos

```sh
node render.mjs video v.mp4            # imagen; admite desde/hasta en fotogramas
node render.mjs events ev.json         # tiempos de los golpes
python3 audio.py ev.json a.wav
ffmpeg -i v.mp4 -i a.wav -map 0:v -map 1:a -c:v copy -af volume=-2.5dB -ar 48000 -c:a aac -b:a 320k final.mp4
node render.mjs sheet hoja.jpg 0 336 7 # hoja de contacto
```


## Duelo

`duelo.html` + `duelo.js`. Usa `FILM=duelo` delante de los comandos de `render.mjs`.

El marcador, los rótulos y las voces del duelo están en `hud.js` y al final de `duelo.js`.

## Créditos de sonido

Las grabaciones de `sonidos/` son CC0 1.0: Kenney (kenney.nl), autores de OpenGameArt y Freesound recopilados en el paquete `game-sound-effects`, y SFX Kit by Wyzowl (`@fastmotion/sfx`).

Las voces (`voz-*.mp3`) se generaron con ElevenLabs. Fuentes de `fuentes/`: Cinzel y Metal Mania, licencia OFL 1.1.

Hielo (`hielo-*.mp3`): recortes de grabaciones CC0 de Freesound halladas con Openverse: [Break Ice](https://freesound.org/people/davilca/sounds/677230) (davilca), [pool-cover-ice](https://freesound.org/people/alienistcog/sounds/258354) (alienistcog), [Breaking icicles](https://freesound.org/people/AugustSandberg/sounds/677719) (AugustSandberg), [ice break on ice](https://freesound.org/people/itinerantmonk108/sounds/668786) (itinerantmonk108) y [Icicles breaking](https://freesound.org/people/GodofPH/sounds/114253) (GodofPH).

Vidrio fino (`vidrio-*.mp3`), CC0 de Freesound: Glass Shatter 2-7 de [Greg_Surr](https://freesound.org/people/Greg_Surr/) (554563, 554564, 554566, 554568, 554569, 554570), [Breaking-Glass](https://freesound.org/people/wjl/sounds/267889) (wjl) y [Glass Shatter 2](https://freesound.org/people/lurpsis/sounds/444135) (lurpsis).

`voz-afrodita.mp3` y `grito-afrodita.mp3`: versiones mas agudas de `voz-atenea.mp3` y `grito-mujer.mp3`. `voz-zeus.mp3` y `voz-hades.mp3`: versiones mas graves de `voz-azul.mp3` y `voz-rojo.mp3`. `voz-max`, `voz-torgan`, `voz-kragor`, `voz-skarn` (de `voz-rojo.mp3`) y `voz-kao`, `voz-zyron`, `voz-raiko`, `voz-nova` (de `voz-azul.mp3`): cambios de tono y, en Zyron y Skarn, un efecto leve. `voz-bestia.mp3`: `voz-rojo.mp3` mas grave. `grito-mujer.mp3`: `scream-1` del paquete `game-sound-effects` (CC0). `voz-atenea.mp3` y `voz-ares.mp3` son transformaciones de tono y timbre de `voz-azul.mp3` y `voz-rojo.mp3` (ElevenLabs).
