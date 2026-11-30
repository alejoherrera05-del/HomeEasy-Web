# Revisión independiente de infraestructura y SEO

Fecha: 30 de noviembre de 2026. Revisor: `source_flows`, distinto del implementador `code_audit`.

## Veredicto de esta revisión

**APPROVED para el alcance técnico revisado, con límites de validación explícitos.** La primera revisión rechazó la integración de navegación por R1 y señaló R2; ambas correcciones se revisaron de nuevo y las pruebas focalizadas pasan. No se encontró otro bloqueador en dependencias, generador estático, empaquetado ni estructura de CI dentro de la evidencia examinada. La ejecución de las transiciones en navegador y del workflow real sigue pendiente de evidencia en este documento. Este veredicto no autoriza producción ni aprueba diseño, Hommy o Safari.

No se revisan ni se autoaprueban aquí los assets y cambios de rendimiento de Hommy implementados por este mismo revisor.

## R1 — Metadata de producto persiste al volver al inicio con Atrás

**Severidad original: Medium. Estado: corregido en código y pruebas focalizadas; comprobación de navegador a cargo del coordinador.**

Hallazgo inicial: abrir `/`, pulsar `Persianas` para crear la entrada `/#productos`, elegir Sheer Vertesse y pulsar Atrás. La selección sustituía esa entrada por `/productos/vertesse/` y sincronizaba title, canonical, Open Graph y JSON-LD. Al volver a `/`, `syncFromLocation()` de `src/components/Products.jsx` obtenía un ID nulo y terminaba inmediatamente. No restauraba la metadata de inicio.

La corrección en `src/productMetadata.js:20–51` conserva una instantánea antes de la primera mutación únicamente cuando el canonical inicial es el de home. Restaura title, descripción, canonical, Open Graph, Twitter, dimensiones de la imagen y JSON-LD; elimina además campos añadidos por el producto que no existían en home. No confunde una ficha estática de producto con la página de inicio. `src/components/Products.jsx:97–106` llama a `restoreHomeMetadata()` cuando el evento `popstate` devuelve una URL sin producto; al avanzar de nuevo, sincroniza el producto correspondiente sin modificar la entrada del historial.

Evidencia de cierre de código: `tests/product-metadata.test.mjs` compara la instantánea completa después de navegar a dos productos y volver a home, incluida la recreación de dimensiones y la eliminación de campos originalmente ausentes. Una segunda prueba impide guardar una ficha de producto como home. Las cinco pruebas del archivo pasan en la ejecución independiente. `tests/browser/customer-journeys.spec.mjs:191–206` añade Atrás y Adelante, canonical de inicio, `og:type=website` y ausencia de Product en el grafo de home. Esa regresión de navegador está revisada, pero no fue ejecutada por este revisor.

## R2 — Entrada histórica por parámetro conserva metadata de inicio

**Severidad original: Low/Medium. Estado: corregido en código; URL y parámetros comprobados de forma independiente.**

Hallazgo inicial: `/?producto=vertesse` seleccionaba Vertesse porque `getCatalogProductId` soporta el parámetro y el estado inicial lo usa. El efecto inicial solo desplazaba al catálogo; no normalizaba la URL ni sincronizaba los metadatos. La ficha visible y el canonical/title permanecían asociados a superficies diferentes.

La corrección en `src/components/Products.jsx:52–59` resuelve el producto válido al montar y llama a `chooseProduct` si la ruta requiere normalización o aún existe `?producto=`. `replaceCatalogProductUrl` elimina únicamente ese parámetro, normaliza a `/productos/<id>/`, elimina el hash de entrada y conserva los demás parámetros y el estado del historial. Después se sincroniza la metadata del producto. La comprobación independiente de las funciones de routing confirmó que `utm_source` y `utm_campaign` se conservan y que un producto inexistente devuelve `null`; la rama inicial no trata ese valor como un producto válido. La regresión de navegador comienza en `/?producto=sheer-elegance` y comprueba su URL y metadata; permanece pendiente de ejecución en este documento. Esta normalización en cliente no sustituye un redirect HTTP para crawlers que no ejecutan JavaScript.

## Aspectos revisados y correctos

- `package.json` y `pnpm-lock.yaml` coinciden en Vite 6.4.6, Playwright 1.65.1 y pnpm 9.15.9. Herramientas de build/pruebas están en `devDependencies`.
- `pnpm audit --audit-level=low --json` devolvió cero vulnerabilidades de todas las severidades y 120 dependencias totales en esta ejecución.
- El generador importa el catálogo desde `src/data/products.js`, sin extraer y evaluar texto de `App.jsx`.
- `--check` compara archivos existentes y no los regenera. CI lo ejecuta antes de build, de modo que un archivo generado desactualizado no queda oculto por una regeneración anterior.
- Las doce fichas conservan HTML rastreable, fotografías existentes, canonical de producción, Open Graph, Twitter, Product, WebPage y BreadcrumbList. La fotografía horizontal de compartir es explícita para Vertesse y Onda Serena.
- La sincronización de producto sustituye el grafo anterior y mantiene identidad de negocio/WebSite cuando está disponible; no acumula varios productos tras cambiar de selección.
- El workflow de producción llama al workflow reutilizable de verificación. `deploy` depende de `verify`, restringe ejecución a `main` y despliega el artefacto que se construyó y probó, sin segundo build.
- Permisos de Pages e ID token quedan en el job de despliegue; el resto usa lectura de contenido.
- La verificación instala Chromium y WebKit, conserva evidencia de fallos y tiene las pruebas de navegador antes de empaquetar Pages. Esto describe el código del workflow, no acredita que ya haya corrido en GitHub.
- El worker ya no transforma un 404 de assets en una respuesta de inicio. Conserva el status de la plataforma y no cambia el método HTTP.
- El servidor de prueba sirve `dist/client`, valida el límite del directorio, devuelve tipos MIME y usa 404 real; no simula un SPA fallback que ocultaría rutas rotas.

## Evidencia ejecutada independientemente

1. `node scripts/generate-product-pages.mjs --check`: **12 fichas, SVG sociales y sitemap verificados**.
2. `HOMEEASY_REQUIRE_DIST=1 node --test tests/product-metadata.test.mjs tests/product-sharing.test.mjs tests/seo-metadata.test.mjs tests/sites-worker.test.mjs tests/trust-seo.test.mjs`: **24/24 aprobadas**, incluyendo artefactos construidos.
3. Servidor `serve-built-site.mjs` en puerto aislado: `/`, dos páginas locales, Vertesse y Onda Serena devolvieron **200** y canonical correcto; `/productos/no-existe/` y asset inexistente devolvieron **404**; HEAD devolvió **200 sin cuerpo** y POST devolvió **405** con `Allow: GET, HEAD`.
4. `pnpm audit --audit-level=low --json`: **0 vulnerabilidades** devueltas por el registro en esa ejecución.
5. `node node_modules/@playwright/test/cli.js test --list`: **27 pruebas descubiertas**, repartidas entre Chromium 1440, Chromium 390 y WebKit 390. **Listadas, no ejecutadas por esta revisión.**
6. `git diff --check`: aprobado.
7. Revisión focalizada posterior a R1/R2: `node --test tests/product-metadata.test.mjs`: **5/5 aprobadas**, incluidas restauración completa de home y exclusión de documentos de producto al capturar la instantánea. `git diff --check` volvió a pasar.
8. Comprobación independiente de `getCatalogProductId` y `replaceCatalogProductUrl`: enlace histórico normalizado, **UTM y estado de historial conservados**, producto inexistente rechazado. Esta ejecución prueba funciones de routing; no se presenta como una prueba de montaje de React en navegador.

El wrapper global `pnpm exec` del entorno intentó una reinstalación y se detuvo por no tener TTY durante el listado. No se cambió configuración para forzarlo; el CLI local instalado pudo listar las pruebas directamente. No se interpreta ese comportamiento del wrapper como un fallo del repositorio.

## Límites y siguiente verificación

La ejecución completa de las 27 pruebas Playwright y del workflow real de GitHub queda pendiente de evidencia. La suite configura `reducedMotion: reduce`; por ello su aprobación tampoco probaría por sí sola la animación completa del hero o de Hommy. La revisión visual y de movimiento corresponde a sus revisores independientes.

**Requiere validación física en Safari/iPhone.** WebKit automatizado no se presenta como esa validación.

R1/R2 quedan cerrados en esta revisión de código y pruebas focalizadas. La evidencia de las transiciones reales debe añadirse desde la revisión de navegador del coordinador o desde CI. La prueba local de 404 no acredita por sí sola el status del dominio público después de desplegar.
