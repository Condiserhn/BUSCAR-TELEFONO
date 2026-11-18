# BUSCAR-TELEFONO

Skill para investigar teléfonos móviles con fuentes oficiales y crear recreaciones publicitarias hiperrealistas basadas en referencias verificadas.

## Qué resuelve

Interpreta solicitudes naturales como `Samsung A17 4G Dual SIM, negro, azul y silver, 128 GB`, identifica la variante correcta, registra evidencia oficial, prepara una ficha visual, genera imágenes individuales con manos humanas y escenarios comerciales, y aplica una revisión de fidelidad.

La skill no convierte imágenes generadas en material oficial. Todo resultado visual debe etiquetarse como recreación publicitaria generada por IA.

## Instalación en Manus

1. Añadir la carpeta de esta skill como skill de usuario o instalar el archivo `.skill` distribuido por Manus.
2. Confirmar que la sesión tenga navegador para investigar páginas dinámicas y `manus-tools.generate_image` para generar imágenes.
3. Abrir `SKILL.md` si se necesita conocer el flujo o los límites.

No se requieren claves dentro del repositorio. Las herramientas conectadas las gestiona Manus.

## Uso

Escribir una petición en lenguaje natural. Ejemplo:

> Samsung Galaxy A17 4G Dual SIM, negro, azul y silver, 128 GB. Quiero 4 imágenes por color, con manos de hombre y mujer, en tienda, oficina y exterior urbano.

La skill preguntará solo por datos esenciales que cambien la identidad del teléfono. Las preferencias no indicadas usan los valores por defecto descritos en `config/defaults.yaml`.

## Estructura

- `SKILL.md`: instrucciones que carga Manus.
- `references/`: protocolos, esquema de ficha y criterios de QA.
- `prompts/`: plantilla de prompt fotográfico.
- `templates/`: plantillas de salida.
- `config/`: valores predeterminados.
- `examples/`: solicitudes y fichas de muestra.
- `scripts/`: normalización y pruebas locales.
- `tests/`: fixtures de tres fabricantes para pruebas de identidad.

## Requisitos y limitaciones

La investigación real depende de acceso a navegador y de páginas públicas del fabricante. La generación depende de una herramienta de imágenes habilitada y de sus límites de resolución/formato. El repositorio incluye pruebas deterministas de parsing, estructura y reglas; las pruebas fotográficas requieren ejecutarse en una sesión con esas herramientas y no se falsifican.

## Licencia

MIT. Ver `LICENSE`.
