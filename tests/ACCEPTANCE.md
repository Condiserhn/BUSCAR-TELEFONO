# Pruebas de aceptación

## Pruebas automatizadas ejecutadas

`python3 scripts/self_test.py` pasó correctamente con tres fabricantes: Samsung, Xiaomi y Motorola. El parser identificó las marcas y las pistas 4G/5G y Dual SIM sin convertirlas en hechos verificados.

## Comprobación de fuentes oficiales

Se abrieron páginas oficiales para comprobar que el flujo puede distinguir variantes y no depender de snippets de terceros.

- Samsung: [Galaxy A17 5G, Black 128 GB](https://www.samsung.com/ie/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/). La página confirma 5G, 128 GB, colores Black/Grey/Blue y un arreglo triple de cámaras. Por tanto, una solicitud “A17 4G” no debe darse por confirmada con esta fuente.
- Xiaomi: [Redmi Note 14 global specs](https://www.mi.com/global/product/redmi-note-14/specs/). La página confirma variantes de almacenamiento, colores, cámaras y conectividad 4G. Una solicitud “Redmi Note 14 5G” debe buscar otra ficha regional específica y no reutilizar esta.
- Motorola: [moto g55 5G specifications](https://en-gb.support.motorola.com/app/answers/detail/a_id/183716/~/specifications---moto-g55-5g). La página confirma 5G, 256 GB, 8 GB RAM, Dual SIM y la configuración de cámara/flash; también advierte que ciertas especificaciones varían por mercado.

## Pruebas visuales y generación

No se marcaron imágenes como aprobadas en esta ejecución porque no se inició una generación ni se presentó un lote de imágenes para revisión visual. La skill documenta esa condición como `not_reviewed` y no afirma una validación que no se haya ejecutado. En una sesión Manus con navegador, referencias locales y `manus-tools.generate_image`, el operador debe ejecutar la matriz completa de `references/generation-and-qa.md`.
