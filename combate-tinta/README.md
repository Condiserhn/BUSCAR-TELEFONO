# Combate de tinta

Corto vertical (1080x1920, 24 fps) de peleas de monigotes, animado por código. Sin voz.

- `engine.js`: esqueleto, cámara, estelas, rayos, fuego, fotogramas de impacto y escenarios.
- `film.js`: coreografía. `k()` y `s()` son poses en el tiempo, `hit()` un golpe, `c()` un plano de cámara.
- `bg.js`: escenarios pintados (texturas a brocha y tinta sobre WebGL).
- `audio.py`: efectos por capas, sin música (requiere numpy).

```sh
node render.mjs video v.mp4            # imagen; admite desde/hasta en fotogramas
node render.mjs events ev.json         # tiempos de los golpes
python3 audio.py ev.json a.wav
ffmpeg -i v.mp4 -i a.wav -map 0:v -map 1:a -c:v copy -af volume=-2.5dB -ar 48000 -c:a aac -b:a 320k final.mp4
node render.mjs sheet hoja.jpg 0 336 7 # hoja de contacto
```

Requiere Playwright con Chromium y ffmpeg. Abrir `index.html` lo reproduce en el navegador, sin sonido.

## Duelo (70 s, una sola toma)

`duelo.html` + `duelo.js`. Usa `FILM=duelo` delante de los comandos de `render.mjs`.

El marcador, los rótulos y las voces del duelo están en `hud.js` y al final de `duelo.js`.

## Créditos de sonido

Las grabaciones de `sonidos/` son CC0 1.0: Kenney (kenney.nl), autores de OpenGameArt y Freesound recopilados en el paquete `game-sound-effects`, y SFX Kit by Wyzowl (`@fastmotion/sfx`).

Las voces (`voz-*.mp3`) se generaron con ElevenLabs. Fuentes de `fuentes/`: Cinzel y Metal Mania, licencia OFL 1.1.
