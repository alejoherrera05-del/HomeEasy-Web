# Verificación manual de los recorridos

Fecha: 30 de noviembre de 2026. Entorno: Chromium disponible mediante CUA y preview local administrada. Coordinación: root.

## Alcance y evidencia

Se comparó la interfaz anterior y la corregida en superficies de 1440 × 900 y 390 × 844 CSS px. Para reproducir el problema del formulario se utilizó además una superficie de 681 × 468 CSS px. Estas superficies comprueban composición y reflow; no se presentan como un dispositivo iPhone ni como una medición de Core Web Vitals.

Las 37 capturas originales del navegador se conservan en `screenshots/before/` y `screenshots/after/`. Las imágenes se copiaron sin retoque; la denominación de archivos se normalizó para facilitar los enlaces. El harness de tamaños era temporal y se retiró del repositorio antes de entregar. La revisión visual independiente solicitó volver a capturar hero, Hommy de escritorio y el estado de luz ambiente cuando terminara la transición; los archivos de esos estados ya contienen las capturas corregidas.

## Recorridos observados

| Recorrido | Resultado observado |
| --- | --- |
| Hommy → Habitación → ventana fija → tamaño normal → oscuridad → discreto → presupuesto medio → manual | El resultado recomienda un sistema y presenta razones, alternativas y condiciones de la visita. Las preguntas esperan el gesto y avanzan sin perder la respuesta. |
| Anterior | El foco vuelve al encabezado de la pregunta anterior, `recommender-question-space`; la selección puede revisarse. |
| Repetir el test | Vuelve a la primera pregunta y coloca el foco en su encabezado. |
| Conocer producto → Cotizar | El formulario muestra el producto elegido y el espacio **Habitación**. |
| Revisar respuestas de Hommy | Las seis preferencias activas coinciden con las respuestas dadas: apertura fija, tamaño normal, oscuridad, acabado discreto, presupuesto medio y control manual. |
| Formulario de poca altura | El panel cabe dentro del viewport, con desplazamiento interior. Se alcanzan el botón y la nota final; el cierre permanece accesible en la parte superior. |
| Nombre en blanco y teléfono `abc` | Aparecen errores junto a los campos y el foco se coloca en Nombre. No se navega a WhatsApp. |
| Tab / Shift+Tab en el formulario | Desde el cierre, Shift+Tab llega a Continuar; desde Continuar, Tab vuelve al cierre. El foco permanece dentro del diálogo. |
| Escape | Cierra el formulario y devuelve el foco al botón Cotizar que lo abrió. |
| Menú móvil → Cotizar → Escape | Devuelve el foco a **Abrir menú**, con el menú cerrado. |
| Selector móvil | La lista de sistemas es desplazable, presenta el seleccionado y cierra al elegir. La selección de Sheer Vertesse vuelve a Cambiar sistema y actualiza la ficha. |
| Papel de colgadura | Abre un formulario específico de asesoría para elegir papel; no muestra preferencias de persianas ni inventa un espacio. |
| Proceso y contacto | Se revisaron el principio y el final: seis pasos completos, dirección, teléfono, WhatsApp, redes y enlaces locales visibles. |

No se envió ningún mensaje ni solicitud real a HomeEasy. La construcción del mensaje se verificó con pruebas de funciones; los recorridos automatizados interceptan la navegación a WhatsApp para evitar contactos reales.

## Rutas y metadatos en navegador

1. Desde `/`, se pulsó Persianas y se eligió Sheer Vertesse. La ruta pasó a `/productos/vertesse/`, el título a `Sheer Vertesse en Popayán | HomeEasy` y el canonical a `https://homeeasy.com.co/productos/vertesse/`.
2. Atrás restauró `/`, el título `HomeEasy | Persianas y papel de colgadura en Popayán` y el canonical `https://homeeasy.com.co/`.
3. Adelante restauró la ficha y sus metadatos de Vertesse.
4. La entrada `/?producto=vertesse&utm_source=qa` se normalizó a `/productos/vertesse/?utm_source=qa`. El título, canonical y `og:url` correspondían a Vertesse, y la campaña permaneció en la URL.

Estos resultados complementan la revisión de infraestructura y cierran los hallazgos R1/R2 en el navegador local. No acreditan por sí solos el estado del dominio público antes de desplegar.

## Carga y conservación del movimiento

- En una carga fría a 1440 × 900, la sección del recomendador estaba a 1638 CSS px del inicio y había **0 capas del rig** en el DOM. La imagen oficial estática permanecía disponible.
- Al acercarse al recomendador y esperar su disponibilidad, aparecieron **15 capas**, con `data-hommy-renderer="layered"`. No se observaron imágenes terminadas con ancho natural cero.
- Se confirmó que el hero utiliza la derivada WebP aprobada. Las cuatro posiciones se mantienen; la captura `1440-hero-ambiente.jpg` muestra Luz ambiente activa, persiana cerrada, lámpara encendida y el rostro iluminado.
- Root verificó de forma independiente las 20 derivadas de imágenes implementadas por otro agente: dimensiones, bytes RGBA decodificados y perfil ICC son idénticos a los PNG originales. Los maestros PNG no se modificaron.
- Se revisaron los cambios de proximidad, precarga, decodificación y fallback; no se modificó el archivo de animación articulada ni sus pivotes o duración. Las pruebas específicas cubren éxito, fallo y recuperación de carga.

La reducción de 9.095.880 a 5.661.730 bytes corresponde a esos 20 archivos fuente (37,76 %), no a una medición de tráfico total, LCP o velocidad percibida.

## Consola y límites

La etiqueta `Ideal para` de la ficha se midió con estilos computados en Chromium: 13 px, `rgb(103, 103, 110)` sobre `rgb(242, 243, 244)`, opacidad 1 y contraste calculado **5,0514:1**. La auditoría anterior medía 10 px y 3,2609:1 para ese elemento. La medición acredita ese par de texto/fondo, no una certificación de accesibilidad de toda la página.

La lectura de errores después de los recorridos devolvió mensajes del script de una extensión del navegador (`chrome-extension://…/content-script.bundle.js`). No se atribuyeron esos mensajes a HomeEasy; no se observó un error de aplicación en esa lectura. No se presenta como un sistema de observabilidad de producción.

Los 27 recorridos automatizados deben acreditarse con la ejecución real de CI; su descubrimiento por Playwright no cuenta como ejecución. La configuración automatizada utiliza movimiento reducido y complementa la observación manual del gesto completo.

**Requiere validación física en Safari/iPhone.** En particular, siguen pendientes barras dinámicas del navegador, teclado real, primer scroll desde carga fría, rotación, secuencia del toque y Reduce Motion del sistema. Las revisiones independientes y el gate de release detallan esta condición.
