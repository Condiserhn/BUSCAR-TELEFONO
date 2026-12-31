# Escala de cine: lo medido en dos videos de referencia

El usuario envio dos cortos de anime realista hechos con IA (duelo de titanes bajo la lluvia, 70 s; entrenamiento entre cascadas, 38 s) para aprender ritmo, roturas y sonido. De ahi salen estas cifras. Toma la tecnica, nunca sus personajes. Modelo montado: `muestra.js`. Efectos: `cine.js`.

## Ritmo
| | Duelo | Cascadas |
|---|---|---|
| Cortes | 62 en 70 s | 24 en 38 s |
| Plano tipico | 0,7 s (de 0,3 a 2,2) | 1,4 s (de 0,8 a 2,2) |
| Golpes graves | 43: uno cada 1,6 s | 9 grandes, muy separados |

- **Alterna rapido y casi quieto.** Tras 2-4 planos frenéticos viene uno de 0,5-1,3 s casi inmovil (ojo, punio, espera en el aire). Sin esa pausa no se siente la velocidad.
- **Un corte por golpe**, cambiando de lado y de tamanio: cara enorme -> dos cuerpos -> paisaje con figuras diminutas. `K.plano(f,{...})`.
- **El golpe dura 2-4 fotogramas**: carga lenta, brazo que cruza en 0,1 s y contacto. El cuerpo lanzado cruza el paisaje en 0,2-0,3 s, como una raya.
- El duelo corta a negro 0,4-0,6 s antes de algunos golpes. **No lo copies:** al usuario no le gustan los momentos mudos o apagados. La misma tension se logra con la espera suspendida, con color y sonido.

## Camara lenta
Va ANTES del contacto, no solo despues: 0,3-0,5 s de cuerpos casi parados, gotas quietas en el aire y aura viva; luego velocidad normal de golpe. `C.time` con `[p-3,p-.4,8 o 9]` y `FX.lluvia` con los mismos tramos en `lento`.

## Montania (`K.montania(f,{p,w,h,golpe,dir,c,...})`)
1. Raya que entra en 6-8 f y deja aros de aire quietos (`FX.aros`), que duran cerca de 1 s.
2. Grieta de luz y estallido por el lado CONTRARIO al que entra.
3. La cumbre tarda unos fotogramas en enterarse: se parte en bloques grandes, se inclina y se hunde. Los pedazos pequenios vuelan; los grandes caen.
4. Cortina de polvo que tapa la base. Plano lejano y fijo: la escala la da ver la montania entera.

## Suelo (`K.crater(f,p,{s,c,col})`)
Punto de luz -> onda blanca a ras que llena el cuadro en 5 f -> losas que se levantan por anillos, uno cada ~1,7 f, y quedan como borde -> corona de tierra -> la camara se aleja a la vez que crece. Mirar desde arriba (`p` 30-40).

## Ondas y aura
- La onda no es una linea: es una corona de estrias de gas, transparente por dentro (`FX.gas`). De lado en punietazos, a ras en caidas, de frente en choques. Doble en golpes grandes.
- El aura no es un ovalo: son lenguas que nacen del cuerpo, suben y se sueltan. Se abre de golpe en 4-6 f y luego respira (`FX.lenguas`, `explota:[f]`). Tinie el escenario entero (`X.poder`).

## Sonido
- Golpe grande = `succion` (0,2 s de aire que se retira) + `cine` (grave que baja, con chasquido agudo en el mismo instante) + `ondagas` + `derrumbe` si algo se rompe. `K.golpe`, `K.crater` y `K.montania` ya los ponen.
- En las referencias el grave salta 9-17 dB sobre lo anterior, y el agudo 10-22 dB en los golpes secos. La cola es corta en intercambios (menos de 0,3 s) y de 1,5-3 s en montanias y crateres.
- No metas `cine` en todos los golpes: uno de cada tres o cuatro. Si todos son enormes, ninguno lo es.
