# Torneo: peleas de Round 1 en serie

- `mundos.js`: 18 escenarios pintados (`foso acido viviente santuario monasterio paramo coliseo almas selva trono armeria forja nevado metro calles cementerio isla piramide`). Se registran con `BG.registra(clave,{wd,seed,niebla,pano,suelo,piezas})`; piezas rompibles `tipo|paleta`.
- `torneo.js`: `torneo({a,b,w0,w1,gana,semilla})` compone 80 s exactos. `FICHA` describe a los doce luchadores (golpes, remate, color) y `LUZ` la luz de cada mundo. Aqui estan tambien los golpes montados de Zero, Alacran, Kitanna y Montaru.
- `peleas.js`: el calendario en datos. `FILM=pelea NUM=12 node render.mjs sheet hoja.jpg 20 1920 80 250` mira una pelea.
- `fabrica.sh salida 1 64`: las renderiza seguidas (unos 8 minutos cada una con 4 nucleos), rellena huecos mudos, comprueba 1920 fotogramas y escribe la descripcion. Se puede cortar y reanudar.

Estructura de cada pelea: golpe en el primer segundo, ROUND 1 / FIGHT, primer escenario donde manda el que va a perder, rotura del decorado, rayos X, paso al segundo escenario peleando en el aire, remontada, choque de energias, rayos X distintos, remate propio del ganador, K.O. y victoria. Los momentos fuertes caen en segundos distintos segun la semilla. Si una pelea sale floja, cambia su semilla antes de tocar el codigo comun.

Para un combate especial (final, revancha importante) escribe la coreografia a mano, como `hades.js`.

Los dos escenarios de una pelea tienen que contrastar en color y luz (rojo a azul, verde a rojo, oro a nieve). Dos verdes, dos rojos o dos dorados hacen que el cambio no se note, y el usuario lo echa en falta. Compruebalo al elegir la pareja en `peleas.js`.
