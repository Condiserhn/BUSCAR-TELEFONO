# Protocolo de investigación

## Orden

1. Buscar el nombre del modelo junto al dominio oficial del fabricante.
2. Abrir la página regional correspondiente al país del usuario cuando exista.
3. Comparar con la página global y la ficha oficial de especificaciones.
4. Revisar galería oficial, sala de prensa o recursos de producto para el diseño visual.
5. Registrar cada URL consultada y qué afirmación respalda.

## Registro mínimo

Cada fuente debe incluir: `id`, `url`, `title`, `publisher`, `region`, `accessed_at`, `source_type`, `supports` y `notes`. Una fuente no respalda datos que no aparecen en ella.

## Resolución de variantes

No mezclar 4G y 5G, regiones distintas, capacidades distintas ni teléfonos con nombres casi iguales. Si la página solo dice “Galaxy A17” y no confirma 4G, escribir `no confirmado`. Las especificaciones de una tienda no convierten una variante en oficial.

## Evidencia visual

Guardar enlaces de imágenes oficiales sin descargarlas de forma masiva. Para cada vista, anotar si se observan cámaras, flash, logo, botones, acabado y color. Si la galería muestra un render que contradice la ficha, conservar ambas observaciones y resolverlo mediante la página regional o la prensa oficial.

## Salida

`references.md` debe distinguir: `Confirmado por fuente oficial`, `Inferido visualmente` y `No confirmado`. Las afirmaciones críticas para generar —cámaras, color, acabado, logo y variante— necesitan al menos una fuente oficial directa.
