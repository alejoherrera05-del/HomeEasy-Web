## Por qué hace falta

La auditoría encontró interrupciones en el recorrido comercial: el formulario perdía foco y se recortaba con poca altura, las respuestas de Hommy no se conservaban íntegramente al cotizar, la consulta de papel no describía su destino, y la navegación de producto podía dejar metadatos de otra página. La acumulación de estilos y reescrituras tardías del DOM dificultaba mantener una presentación coherente. El despliegue tampoco estaba ligado al mismo artefacto que superaba las comprobaciones completas.

## Qué cambia

- Reorganiza la aplicación en componentes con responsabilidades claras y extrae catálogo, modelo de recomendación y construcción de consultas. Retira las reescrituras de copy mediante MutationObserver.
- Convierte cotización, papel y visita en solicitudes diferenciadas. Conserva Habitación y las preferencias de Hommy, permite revisarlas y editar sus campos y valida nombre, teléfono y espacio antes del traspaso a WhatsApp.
- Usa un diálogo nativo con foco contenido, errores asociados, cierre alcanzable y scroll en poca altura. Restituye foco al origen, incluido el menú móvil, y lleva el foco al producto al elegir una recomendación.
- Ordena catálogo, papel, proceso y contacto con jerarquía editorial, tipografía legible, navegación plana y seis pasos visibles. Consolida las hojas generales en ocho imports por responsabilidad.
- Mantiene enlaces reales de producto, selector móvil nativo y respaldo manual para compartir. Sincroniza metadatos de la selección, restaura la home al volver con Atrás y resuelve enlaces históricos `?producto=`.
- Genera las doce fichas desde los mismos datos del cliente; comprueba deriva antes del build y conserva SEO local, imágenes oficiales y origen canónico `https://homeeasy.com.co/`.
- Reduce veinte imágenes de 9.095.880 a 5.661.730 bytes (**37,76 %**) mediante WebP lossless verificado por píxeles, dimensiones e ICC. Difiere las quince capas articuladas hasta proximidad del recomendador, con respaldo PNG y figura oficial estática. Esta cifra describe esos recursos, no una medición de Core Web Vitals.
- Actualiza Vite y dependencias transitivas: el registro pasa de nueve avisos a cero.
- Conserva 404 reales en el worker de Sites. El workflow de producción depende de CI completo y consume exactamente el artefacto probado, sin reconstruirlo.

Las mejoras válidas de PR #23 se adaptaron a esta implementación; esta entrega no necesita fusionar aquella PR completa.

## Validación realizada

- Instalación con `pnpm@9.15.9` y lockfile congelado.
- Generados sin deriva y build Vite/Sites correcto.
- **96/96 pruebas unitarias/de artefactos**, cero omitidas, con `HOMEEASY_REQUIRE_DIST=1`.
- **Cero avisos** en la auditoría final de dependencias.
- Comparación independiente de los veinte derivados lossless: RGBA, dimensiones e ICC idénticos a los originales.
- QA CUA del coordinador en 1440 y 390 px; formulario 681 × 468, foco, retorno desde menú, selector móvil, Habitación y seis preferencias, metadatos e historial Atrás/Adelante.
- **27/27 recorridos Playwright aprobados en CI #169**, en Chromium escritorio/móvil y WebKit móvil, sin reintentos ni casos flaky. Las pruebas interceptan WhatsApp y no envían mensajes reales.

[CI #169: resultados y artefactos](https://github.com/alejoherrera05-del/HomeEasy-Web/actions/runs/46423398836). El informe identifica su head exacto; los checks de esta PR muestran el resultado del head actual.

El bundle mide 454,22 kB de JavaScript y 71,44 kB de CSS (14,70 kB gzip).

## Revisión y condiciones para publicar

La revisión técnica independiente de infraestructura aprobó el alcance tras corregir historial y enlaces históricos. La revisión de los componentes funcionales no mantiene bloqueadores de fuente. Los informes de diseño, rendimiento, responsive y las evidencias se conservan en `docs/audit-2026-11-30/`.

Diseño y revisiones de código aprobados dentro de su alcance. El gate permite la PR y la publicación privada de QA; el merge a main y el dominio comercial esperan la validación física. **Requiere validación física en Safari/iPhone.** La emulación WebKit y los escenarios configurados con movimiento reducido no sustituyen esa comprobación.

La [versión privada revisable](https://homeeasy-persianas.alejohs5.chatgpt.site) está publicada y conserva acceso exclusivo del propietario. Puede solicitar iniciar sesión con ChatGPT. El dominio comercial conserva su versión anterior hasta cerrar el gate físico.

El ajuste final de copy unifica «Solicitar visita sin costo» también en la portada, manteniendo la misma acción. Está revisado en 1440 y 390; las capturas y el build se actualizaron y el nuevo head vuelve a ejecutar CI.
