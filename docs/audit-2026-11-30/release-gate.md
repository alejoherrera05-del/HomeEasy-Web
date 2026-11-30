# Puerta independiente de entrega

Fecha: 30 de noviembre de 2026. Supervisor: design_review, sin implementación de código. Rama evaluada: fix/auditoria-integral-20261130. Base: 4db0a112c9a72dcd135ec833d39508f802608ede.

## Decisión

**APPROVED WITH DOCUMENTED LIMITATIONS — para entregar una PR revisable y publicar la versión privada de QA en el Sites owner-only existente.**

La evidencia local permite presentar el trabajo para revisión y publicar ese preview privado, manteniendo su audiencia owner-only y su aislamiento de homeeasy.com.co. **No se autoriza merge a main ni publicación en el dominio comercial de producción:** IPHONE permanece pendiente y la ejecución real de CI debe incorporarse cuando concluya. La publicación privada no amplía la audiencia ni cierra IPHONE. Esta decisión se refiere al árbol de trabajo revisado; no afirma un estado verde de un commit remoto que todavía no se ha ejecutado en GitHub.

La autorización de implementación del usuario cubre la corrección integral y la preparación de una entrega revisable. La restricción de producción procede de AGENTS.md y de homeeasy-release-gate: los gates aplicables deben estar satisfechos y la emulación no sustituye evidencia física de Safari/iPhone.

## Estado de los gates

| Gate | Estado a la fecha | Evidencia y límites |
| --- | --- | --- |
| DESIGN | Aprobado para las pantallas revisadas | Comparación independiente de seis secciones a 1440 y 390, estados adicionales de quiz, resultado, selector y formulario. Informe independent-design-review.md. |
| IPHONE | Pendiente; no aprobado | No hay evidencia física de Safari/iPhone de esta versión. WebKit automatizado, cuando corra, será evidencia adicional y no cerrará este gate. |
| ACCESSIBILITY | Aprobación limitada a los recorridos comprobados | Etiquetas legibles, foco visible, errores asociados y modal desplazable observados. Root verificó teclado, Escape y restitución de foco. Reduced Motion y comportamiento físico de iOS siguen sujetos a la validación pendiente. No es una certificación completa WCAG. |
| TECHNICAL | Local aprobado; CI y publicación pendientes | 96/96 pruebas unitarias, build, instalación congelada y diff check correctos. Revisión independiente de infraestructura y rutas. 27 pruebas Playwright descubiertas, no acreditadas como ejecutadas todavía. |
| SEO | Aprobado en fuente, artefacto y recorridos locales revisados | Doce fichas, canonical, metadata, JSON-LD, sitemap, rutas locales y NAP revisados. R1/R2 confirmados en pruebas y por el coordinador en navegador. Verificación posterior del dominio publicado pendiente del despliegue autorizado. |

## Evidencia consolidada y atribución

### Diseño y contenido

El informe independent-design-review.md registra capturas, comparación y límites. El revisor no implementó CSS, componentes, lógica ni artwork. El rostro iluminado de Hommy se revisó en el estado ambiente estable: conserva la identidad aprobada y aparece integrado con la iluminación de la escena. El proceso y el cierre muestran una dirección editorial consistente, sin círculos conectados, tarjetas de relleno ni grandes vacíos accidentales observados.

### Revisión técnica independiente

independent-infra-review.md fue emitido por source_flows, distinto del implementador de infraestructura. Registra la corrección y revisión de R1/R2, 24/24 comprobaciones focalizadas de artefacto/rutas/SEO, cinco pruebas de metadata, generación estática comprobada, respuestas HTTP locales y revisión del workflow. Excluye expresamente la autoaprobación de los assets de rendimiento que ese revisor implementó.

El supervisor leyó ese informe y los archivos de evidencia; no presenta sus comandos como ejecutados de nuevo por él. El log integrado unit-tests.txt contiene **96 pruebas aprobadas, cero fallos, cero omitidas**. build-output.txt registra Vite 6.4.6, salida en dist/client y empaquetado de Sites. frozen-install.txt registra instalación con lockfile congelado. dependency-audit-after.json informa cero vulnerabilidades en esa ejecución del registro; no constituye una garantía permanente sobre dependencias futuras.

browser-test-discovery.txt enumera **27 casos** repartidos entre Chromium 1440, Chromium 390 y WebKit 390. Ese archivo es un listado, no un resultado de ejecución. La configuración usa reducedMotion: reduce, por lo que una ejecución verde tampoco probará por sí sola toda la animación normal.

### Comprobaciones de navegador comunicadas por root

Root opera el navegador; este supervisor no repitió esos recorridos. Se recibió confirmación explícita de:

- Cotización: Tab y Shift+Tab contenidos en el diálogo, Escape, retorno del foco al menú cuando procede, validación visible y acceso al botón y nota en 681 × 468.
- Recomendador: Anterior y reinicio enfocan la pregunta; Habitación se conserva al cotizar; resultado y alternativas completos. Las capturas correspondientes fueron examinadas por el supervisor.
- Papel: contexto y copy de asesoría específicos, sin continuar como una consulta genérica de persianas.
- R1 en Chromium 1440: inicio → enlace de Sheer Vertesse → Atrás restaura URL, title y canonical de home; Adelante restaura la identidad de Vertesse.
- R2: /?producto=vertesse&utm_source=qa normaliza a /productos/vertesse/?utm_source=qa, conserva la campaña y muestra title, canonical y og:url propios del producto.
- Carga fría del rig: cero capas en el DOM lejos del bloque y quince al aproximarse, sin imágenes rotas en la prueba comunicada. No se contó el tráfico de red en esa observación; el aplazamiento de la precarga se acredita por implementación y pruebas, no por una medición de solicitudes.
- Consola después de los recorridos: errores atribuidos a una extensión chrome-extension y ninguno atribuido a HomeEasy en esa lectura. No se infiere ausencia universal de errores fuera de los estados examinados.

### Verificación independiente del artwork optimizado

El supervisor ejecutó una comprobación de solo lectura de los veinte originales y derivados relacionados en performance-assets.json. Se compararon los SHA-256 de archivo con el manifiesto, las dimensiones, todos los bytes RGBA decodificados y el perfil ICC. **20/20 comparaciones aprobadas.** No se convirtió ni editó ninguna imagen durante esta comprobación.

Los archivos de ese conjunto pasan de 9.095.880 a 5.661.730 bytes: diferencia de 3.434.150 bytes, **37,76 %**. La cifra corresponde a esos veinte archivos. No mide transferencia total de una visita, LCP, INP, CLS ni Core Web Vitals. La renderización del hero y Hommy se revisó por separado; la estabilidad física de Safari permanece pendiente.

## Cambios consolidados por impacto

1. Formulario accesible con altura limitada, desplazamiento, cierre disponible y validaciones útiles.
2. Continuidad entre respuestas de Hommy, producto, espacio y consulta al asesor.
3. Catálogo con navegación, especificaciones, imágenes y miniaturas legibles.
4. CTA y mensaje específicos para papel de colgadura y solicitud de visita.
5. Proceso editorial de seis pasos y contacto local organizado con acciones distintas.
6. Componentes, datos y estilos consolidados; copy mantenido en React.
7. Artwork exacto optimizado y carga de capas del rig aplazada por proximidad.
8. Identidad de rutas, metadata y contenido estático coherente al navegar y compartir.
9. Dependencias actualizadas y CI de verificación separado del despliegue de main.

## Bloqueadores para merge y producción

| Pendiente | Responsable | Evidencia necesaria para cerrarlo |
| --- | --- | --- |
| CI real del commit de la PR | Root / mantenedor | Enlace y resultado de GitHub Actions con generación, audit, build, unitarias y 27 casos de navegador. Investigar y corregir fallos; no reemplazar su resultado por pruebas listadas. |
| Safari/iPhone físico | Usuario o QA con dispositivo, coordinado por root | Evidencia sobre el preview exacto: primera carga y primer scroll; barras expandidas/contraídas; cuatro estados reversibles del hero y permanencia de ambiente; gesto de tablet y retorno a idle; Reduce Motion activado/desactivado; teclado, formulario y rotación. |

No se solicita una nueva decisión estética. La dirección está implementada y fue revisada. La siguiente validación debe resolver esos dos pendientes concretos, sin abrir otro rediseño.

La página comercial publicada y sus rutas deberán comprobarse después de un despliegue autorizado a producción. El 404 local y el build no acreditan por sí solos el estado del dominio público. Mientras tanto se admite la publicación privada de QA en el Sites owner-only existente y la entrega de la PR, manteniendo esta decisión limitada y los gates pendientes visibles. La retención de producción se refiere a main y homeeasy.com.co, no a ese preview privado aislado.

**Requiere validación física en Safari/iPhone.**
