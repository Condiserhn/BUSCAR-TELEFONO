---
name: buscar-telefono
description: Investigar teléfonos móviles por marca, modelo y variante usando fuentes oficiales, construir una ficha visual verificable y generar fotografías publicitarias hiperrealistas con referencias reales. Usar cuando el usuario pida identificar un teléfono, verificar colores o variantes, crear imágenes comerciales del dispositivo o preparar un paquete de referencias y resultados.
---

# BUSCAR-TELEFONO

Ejecutar este flujo de extremo a extremo sin inventar especificaciones ni presentar imágenes generadas como fotografías oficiales.

## Flujo obligatorio

1. **Interpretar la solicitud.** Extraer marca, modelo, región si existe, red (4G/5G), SIM, almacenamiento/RAM, colores, cantidad, escenarios, manos, ángulos y proporción. Aceptar lenguaje natural. Usar `scripts/parse_request.py` para normalizar una solicitud larga o ambigua.
2. **Resolver identidad.** Buscar primero el nombre comercial exacto y después la variante regional. Si hay dos dispositivos plausibles, detenerse y hacer una pregunta breve; no fusionar datos de variantes.
3. **Investigar fuentes oficiales.** Consultar la página de producto, especificaciones, galería/prensa y, cuando haga falta, la página regional o global del fabricante. Usar navegador/búsqueda disponibles en la sesión. Registrar URL, fecha de consulta, región, dato soportado y nivel de confianza en `references.md`. Las tiendas, reseñas y marketplaces sirven solo como pistas secundarias y nunca como fuente oficial.
4. **Cerrar contradicciones.** Dar prioridad a la página regional que corresponda al usuario; después a la ficha oficial de variante; después a la página global. Si una especificación no se confirma, escribir `no confirmado` y excluirla del prompt. No completar huecos con un modelo parecido.
5. **Crear ficha visual.** Copiar `templates/phone-reference.yaml` a la carpeta de trabajo y completar: frontal, trasera, laterales, cámaras/flash, botones, proporciones, acabado, logo, colores y URLs de imágenes de referencia. Distinguir hechos confirmados de inferencias visuales.
6. **Preparar generación.** Leer `references/generation-and-qa.md` y usar `prompts/product-photo.md`. Generar lotes de hasta cinco imágenes cuando sea posible. Los prompts para `manus-tools.generate_image` deben escribirse en inglés; conservar sin traducir cualquier texto que el usuario solicite, aunque en esta skill la pantalla debe quedar sin texto de marca.
7. **Aplicar reglas de fidelidad.** Mantener exactamente el diseño de cámaras, flash, botones, marco, acabado, color y logotipo trasero confirmados. No añadir marca, modelo, texto, publicidad ni marca de agua a la pantalla. Usar fondos de pantalla abstractos sin letras. No pedir una copia de una persona real ni una identidad protegida.
8. **Revisar cada imagen.** Usar `references/generation-and-qa.md`. Si falla un criterio crítico, regenerar con una corrección concreta. Si persiste, marcar el resultado como fallido y no entregarlo como aprobado. La revisión visual no debe afirmarse si no se ejecutó.
9. **Organizar y entregar.** Crear `MODELO/COLOR/` con imágenes individuales, `phone-reference.yaml`, `references.md`, `generation-log.jsonl`, `qa-report.md` y `README.md`. Sanitizar nombres de archivo. Incluir una nota visible: `Recreación publicitaria generada por IA basada en referencias oficiales; no es una fotografía oficial del fabricante.`

## Preguntas mínimas

Preguntar solo cuando falte un dato esencial para identificar el dispositivo: marca/modelo incompleto, variante que cambia el diseño, o región cuando las páginas oficiales difieren. Para preferencias faltantes usar estos valores: 4 imágenes por color, 9:16, escenarios variados, mezcla de manos masculina y femenina, y ángulos no repetidos. Informar antes de generar si el usuario solicita más de cinco imágenes en un lote o una resolución no soportada por la herramienta.

## Herramientas y límites reales

- Para páginas dinámicas, navegar con la herramienta de navegador disponible y guardar las URLs visitadas; no simular una consulta.
- Para imágenes nuevas, usar `manus-tools.generate_image` con `transparent_background: ""`, rutas absolutas `.png` o `.jpg`, referencias locales y modelo fotorealista disponible. No usar una herramienta de edición para afirmar que se verificó el diseño.
- Las imágenes de referencia del fabricante se usan para fidelidad visual y deben conservar su URL de origen. No redistribuir activos con copyright salvo que el usuario tenga permiso.
- Si no hay navegador, generación de imágenes o análisis visual disponible, entregar la ficha y un plan pendiente, documentando exactamente la limitación.

## Navegación de recursos

- Investigación y contradicciones: `references/research-protocol.md`.
- Ficha y evidencia visual: `references/phone-reference-schema.yaml` y `templates/phone-reference.yaml`.
- Prompts: `prompts/product-photo.md`.
- Control de calidad y regeneración: `references/generation-and-qa.md`.
- Configuración por defecto: `config/defaults.yaml`.
- Ejemplos completos: `examples/`.
- Validación local: `python3 scripts/parse_request.py --text "..." --json` y `python3 scripts/self_test.py`.

## Formato de respuesta

Entregar en español: identidad resuelta, variante/región, datos confirmados, fuentes oficiales, número de imágenes aprobadas y fallidas, enlaces/rutas de resultados y limitaciones. Separar claramente `Confirmado`, `No confirmado`, `Generado por IA` y `Pendiente`. Nunca llamar “foto oficial” a una imagen generada.
