# Sonido y voces

`audio.py` coloca grabaciones reales (CC0, carpeta `sonidos/`) en los tiempos que exporta la pelea, por capas, sin musica ni reverberacion. `atk`, `tp`, `chain`, `shield` y los tajos ya suenan solos: no los dupliques.

```sh
FILM=round2 node render.mjs events ev.json && python3 audio.py ev.json a.wav
```

`AVISO sin sonido: X` significa que X no existe: corrige el nombre o graba esa voz.

## Nombres para `S.snd(f,nombre,volumen)`

- Golpes: `punch heavy mega boom crash thud thunder rubble`
- Movimiento: `whoosh dash step blink`
- Espada: `slash draw clang bigcut stab grind`
- Poderes: `zap bolt orb charge2 fire ignite rugido freeze icebreak glass`
- Cadenas y otros: `chain chaintug lighter sizzle heart bone slowin slowout`
- `S.vox(f,F,'hyah'|'haah'|'yaah'|'ugh'|'aargh',vol)` grita con su voz y abre la boca; evita que se pisen.
- Locutor: `an_r1 an_r2 an_fight an_ko`

## Huesos rotos (`bone`)

Medido en 30 roturas del video de referencia del usuario: el primer chasquido es seco y brillante en todas las bandas; el grave (<150 Hz) aguanta unos 200 ms y despues cae; siguen de 9 a 14 crujidos irregulares hasta 0.65 s, cada vez mas flojos. Sin porcelana, chapoteo ni voces encima. Se construye en `hueso()` de `audio.py` y suena dos veces por rotura, en cada crujido de la imagen.

## Hielo (`freeze`, `icebreak`)

`icebreak` debe sonar como una lamina fina de vidrio que se quiebra (asi lo pidio el usuario): delante `vidrio-fino-*` (energia entre 4 y 8 kHz, sin graves, pedacitos cayendo casi un segundo) y debajo hielo real (`hielo-*`). Sin porcelana ni golpe grave, que lo vuelven vaso o bloque. `freeze` son grietas de hielo real que se juntan.

Para buscar mas grabaciones: API de Openverse, `https://api.openverse.org/v1/audio/?q=ice+shatter&license=cc0`. Sin registro tiene un limite bajo de consultas; haz una o dos y descarga con curl. Usa solo CC0 y anota autor y enlace en el README. En Claude en la nube hay que permitir `api.openverse.org` y `cdn.freesound.org`.

## Voces nuevas

Hay voces para Azul, Rojo y el locutor (Round 1, Round 2, Fight, K.O.). Para "Round 3", "Final Round" u otro personaje:

1. Genera un solo audio con todas las palabras separadas por pausas, para gastar pocos creditos. Con el conector de ElevenLabs: elige una voz grave (`creative_list_voices`), genera (`creative_generate_speech`) y descarga el resultado. Mira antes los creditos y avisa si no alcanzan. Tambien vale una grabacion del usuario. No imites la voz de una persona real ni la de un juego concreto.
2. Guardalo en `sonidos/`, por ejemplo `voz-r3.mp3`, y busca los cortes:
   ```sh
   ffmpeg -i sonidos/voz-r3.mp3 -af silencedetect=noise=-35dB:d=0.15 -f null -
   ```
3. Declara cada trozo en `voces.json`, junto a `audio.py`: `{"an_r3":["voz-r3",0,1.2]}`. Para un personaje con `voz:'verde'`: `v_verde_hyah`, `v_verde_haah`, `v_verde_yaah`, `v_verde_ugh`, `v_verde_aargh`.
4. En la pelea usa ese nombre, por ejemplo `S.outs=[[5,'an_r3',1],...]`.

Al usuario le gustan las voces limpias. La unica excepcion fue el locutor, que sonaba agudo y se bajo de tono una vez:
`ffmpeg -i entrada.mp3 -af "rubberband=pitch=.56:formant=shifted" sonidos/voz-r3.mp3`. Usalo solo si la voz original no es grave.

Si no hay forma de generar la voz, deja el rotulo sin voz y dilo; no pongas otra en su lugar.

## Volumen

`crear.mjs` baja 4.5 dB al codificar para que el AAC no sature. Comprueba con `ffmpeg -i v.mp4 -af ebur128=peak=true -f null -`: unos -14 LUFS y pico por debajo de -1 dBFS.

## Licencias

Los efectos son CC0 (ver README). Las voces salieron de ElevenLabs con una cuenta gratuita: antes de monetizar, el usuario debe revisar que permite su plan.
