# Revisión técnica independiente de los recorridos

Fecha: 30 de noviembre de 2026. Revisor: `code_audit`. Autor de los componentes revisados: coordinador `root`.

## Resultado y alcance

**No quedan bloqueadores de código pendientes en los recorridos funcionales revisados.** La conclusión se limita a la revisión de fuente y a la evidencia disponible. Los 27 recorridos Playwright aún requieren ejecución en CI; este informe no autoriza publicación en el dominio público ni certifica Safari físico.

Se revisaron `App.jsx`, `AdvisorDialog.jsx`, `advisor/request.js`, `Header.jsx`, `Products.jsx`, `Recommender.jsx` y `tests/advisor-journey.test.mjs`. La infraestructura, el generador y el helper de metadatos fueron implementados por este revisor y quedan fuera de su autoaprobación: tienen revisión separada de `source_flows` en `independent-infra-review.md`.

## Hallazgos resueltos durante esta revisión

### F1 — Retorno de foco desde la cotización abierta en el menú móvil

**Severidad: media. Resuelto.** El menú se cerraba antes de abrir el diálogo, por lo que el elemento que abría el formulario podía quedar oculto o perder el foco antes de guardar el destino de retorno. El coordinador cambió `Header` para enfocar el control de menú antes de cerrar el panel y abrir la cotización. Esto mantiene un destino visible al cerrar el diálogo.

Evidencia: handler de `Cotizar proyecto` en `src/components/Header.jsx`, con `toggleRef.current?.focus({ preventScroll: true })` cuando `open` es verdadero. El coordinador comprobó mediante CUA la secuencia menú → Cotizar → Escape y el retorno a `Abrir menú`. El recorrido de navegador de inicio incluye ahora esa secuencia como regresión.

### F2 — “Conocer” desplazaba la pantalla sin llevar el foco al producto

**Severidad: media. Resuelto.** La acción desde el resultado de Hommy desplazaba el documento al catálogo, pero conservaba el foco en el resultado anterior. El coordinador añadió foco programático al artículo del producto después de aplicar `selectionRequest`.

Evidencia: `productExplorerRef`, el `requestAnimationFrame` del efecto de selección y `<article className="product-explorer" tabIndex={-1} aria-labelledby="selected-product-title">` en `src/components/Products.jsx`. El artículo recibe un nombre accesible con el producto y usa `preventScroll`, de modo que el foco no salta hasta un título situado debajo de la fotografía móvil. El recorrido Hommy → cotización exige que ese artículo tenga el foco. Su ejecución automatizada sigue pendiente.

### R1/R2 — Identidad de la página al usar historial o enlaces históricos

Se identificaron también el retorno a inicio con metadata de producto y la entrada `?producto=` sin sincronización inicial. Se corrigieron mediante restauración de la identidad de inicio y normalización del enlace histórico. Como este revisor implementó esas correcciones, su validación independiente corresponde a `source_flows`, que aprobó el alcance técnico y dejó la comprobación de navegador separada. Véase `independent-infra-review.md`.

## Conductas verificadas en fuente y pruebas

| Área | Conclusión y evidencia |
|---|---|
| Estado compartido | `App` conserva las respuestas con `onAnswersChange`; la solicitud pasa por `normalizeAdvisorRequest` y la selección recomendada llega a `Products` mediante una petición explícita. No depende de un enlace ficticio o de reescrituras del DOM. |
| Habitación y preferencias | `advisorSpace` convierte `bedroom` en `Habitación`. `advisorAnswerSummary` usa las opciones reales del cuestionario y `buildAdvisorMessage` incorpora los valores vigentes. Las preferencias editadas se usan en el mensaje final. |
| Ramas condicionales | `sanitizeAnswers` descarta campos desconocidos y elimina `passage` si la apertura deja de ser corrediza y `privacyMode` cuando la necesidad deja de ser privacidad. Así no viajan respuestas ocultas contradictorias. |
| Validación | Nombres vacíos, sólo numéricos, teléfono con letras, teléfono demasiado corto/largo y espacio sin elegir bloquean el envío. Los errores tienen `role="alert"`, asociación `aria-describedby` y foco en el primer campo inválido. La validación no acredita que el número pertenezca al visitante. |
| Traspaso a WhatsApp | El único cambio de ubicación se ejecuta tras validación. El texto se codifica con `encodeURIComponent` y el destinatario comercial es fijo. Los datos permanecen en estado de React hasta que el usuario continúa; no se añadió almacenamiento ni backend de contactos. |
| Intención comercial | Papel de colgadura construye una consulta propia y elimina respuestas de persianas. Visita solicita coordinar fecha/hora; no afirma que exista una reserva confirmada. |
| Diálogo | `showModal` aporta semántica e inactividad del fondo. El control explícito de Tab contempla el título inicial; Escape cierra; la limpieza restaura el overflow y el foco anterior. La altura se ajusta a `visualViewport` y permite desplazamiento interior. |
| Cuestionario | `interactionLocked` evita doble avance; la navegación anterior y el reinicio marcan el foco pendiente en el título de la pregunta. Las ramas se recalculan a partir de las respuestas y el resultado conserva foco propio. |
| Catálogo | Los enlaces tienen rutas reales y respetan teclas modificadoras. Filtros y flechas se limitan al conjunto filtrado. La selección reinicia la galería y elimina mensajes de compartir obsoletos. El selector nativo restaura su control al cerrar. |
| Compartir | Cancelar Web Share no se presenta como error. Si compartir y copiar fallan, queda un enlace canónico visible, seleccionable y con etiqueta; no se promete falsamente que se haya copiado. |

## Evidencia de navegador y límites

El coordinador informó comprobaciones CUA de Habitación con sus seis preferencias, diálogo a 681 × 468 con cierre y CTA alcanzables, Tab/Shift+Tab contenidos, Escape con retorno al producto, selector móvil y metadatos de Vertesse. Esta evidencia se atribuye al coordinador; el revisor no ejecutó un navegador fuera de CUA.

El coordinador también confirmó posteriormente en CUA inicio → Persianas → Vertesse → Atrás → Adelante: inicio recupera exactamente su título y canonical; al avanzar reaparecen los de Vertesse. La corrección de historial queda así respaldada por revisión independiente de fuente y una comprobación de navegador del equipo.

La configuración Playwright contiene 27 ejecuciones previstas en Chromium de escritorio, Chromium móvil y WebKit móvil. Su listado comprueba descubrimiento y sintaxis, no acredita recorridos aprobados. El traspaso a WhatsApp usa identidad sintética y una ruta interceptada en CI; no envía mensajes reales.

**Requiere validación física en Safari/iPhone.**
