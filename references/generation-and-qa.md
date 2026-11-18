# Generación y control de calidad

## Prompt base

Usar `prompts/product-photo.md` y completar solo con hechos de la ficha. Adjuntar una o más referencias oficiales locales. Pedir una fotografía de producto realista, no un render genérico. Mantener el teléfono como protagonista, fondo con profundidad de campo natural y mano anatómicamente correcta.

## Reglas críticas

Fallar y regenerar si cambia el número o disposición de cámaras, la ubicación del flash, el logo trasero, el color/acabado, la forma del marco o la variante frontal. Fallar si aparece texto de marca/modelo en pantalla, publicidad, watermark, dedos extra o un agarre imposible.

## Revisión por imagen

Registrar `pass` o `fail` para:

- identidad y variante;
- color y acabado;
- cámara/flash y botones;
- logo trasero únicamente donde corresponde;
- pantalla abstracta sin marca ni texto;
- anatomía y agarre;
- proporciones, perspectiva y foco;
- escenario/ángulo solicitado;
- ausencia de textos inventados y marcas de agua.

Una revisión automática de archivos no sustituye una revisión visual. Si no se pudo abrir la imagen, marcar `not_reviewed`, nunca `pass`.

## Regeneración

Hacer como máximo dos correcciones por imagen. Cambiar solo el aspecto que falló y conservar identidad, referencias y composición. Si el tercer resultado falla, conservarlo en `failed/`, excluirlo de aprobados y explicarlo en el informe.

## Entrega

Cada imagen debe ser individual y tener nombre estable: `color_angle_scenario_hand_01.png`. Acompañarla con `generation-log.jsonl` y `qa-report.md`. Añadir siempre: `Recreación publicitaria generada por IA basada en referencias oficiales; no es una fotografía oficial del fabricante.`
