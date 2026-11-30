# Implementación de infraestructura, SEO y calidad

Fecha: 30 de noviembre de 2026. Repositorio: `alejoherrera05-del/HomeEasy-Web`. Base de integración: `4db0a112c9a72dcd135ec833d39508f802608ede`. Rama de trabajo: `fix/auditoria-integral-20261130`.

## Resultado

La compilación y **96 pruebas unitarias/de artefactos pasan, sin omisiones**, con `HOMEEASY_REQUIRE_DIST=1`. El registro de auditoría de dependencias devuelve **cero avisos** en todas las severidades. Los **27 recorridos de navegador están definidos y descubiertos, todavía pendientes de ejecución CI** al redactar este documento.

Las modificaciones aprovechan mejoras válidas de la referencia local de PR #23 (`1194622b286cdb2214c54b192e627fdc0ee30a3a`) y las adaptan a los componentes y datos extraídos en esta entrega. Esto no equivale a haber fusionado esa PR.

## Cambios y propósito

### Catálogo y metadatos coherentes

`scripts/generate-product-pages.mjs` importa el catálogo desde `src/data/products.js`. Ya no localiza y evalúa un fragmento de `App.jsx`. `src/productMetadata.js` comparte título, descripción, canonical, fotografías y grafo Product/WebPage/BreadcrumbList entre HTML generado y navegación de React.

Las doce fichas conservan contenido visible sin JavaScript y rutas públicas `/productos/<id>/`. Vertesse y Onda Serena usan una fotografía horizontal existente para Open Graph/Twitter; la fotografía principal y su relación en datos estructurados se mantienen separadas. El generador verifica dimensiones y orientación de esas fotos. No se inventaron propiedades, precios, reseñas o disponibilidad.

Al elegir otro sistema, React actualiza título, canonical, descripción, Open Graph, Twitter y JSON-LD sin acumular productos antiguos. Las dimensiones de la fotografía anterior se retiran durante navegación cliente, porque no deben acompañar a una imagen diferente. El HTML estático sigue incluyendo dimensiones verificadas.

Al volver a inicio con Atrás se restaura la instantánea original de la home, incluidos sus campos de imagen y grafo. La instantánea sólo se crea si el canonical original identifica la home. La entrada histórica `?producto=` se normaliza a su ruta de ficha, conservando parámetros de campaña. El coordinador verificó Atrás/Adelante en CUA; la entrada histórica tiene cobertura de fuente, routing y escenario Playwright pendiente. Esta normalización cliente no es un redirect HTTP.

### Generados y SEO local

El modo `--check` compara las doce fichas, doce SVG sociales y sitemap con su salida esperada sin reescribirlos. Detecta tanto ausencia como deriva. CI lo ejecuta **antes** de build, evitando que una regeneración automática tape un archivo olvidado.

La página local de persianas enlaza a seis fichas concretas. Ambas páginas locales usan el triángulo dorado oficial visible y la palabra HomeEasy rosa; conservan NAP, contenido local, canonical y funcionamiento sin JavaScript. El sitemap mantiene quince URLs y asocia imágenes que aparecen en sus páginas. Su `lastmod` refleja esta actualización.

### Dependencias reproducibles

El proyecto fija `pnpm@9.15.9`, declara Node `>=22` y mantiene `pnpm-lock.yaml` como lockfile. CI utiliza Node 22. Vite, su plugin y Playwright son dependencias de desarrollo.

| Paquete | Versión final relevante |
|---|---:|
| Vite | 6.4.6 |
| Playwright test | 1.65.1 |
| PostCSS transitivo | 8.5.34 |
| nanoid transitivo | 3.3.20 |
| source-map-js transitivo | 1.3.0 |

Antes de actualizar, el registro informaba nueve avisos: tres altos, cinco moderados y uno bajo. La auditoría final devuelve cero. Esto describe el árbol de dependencias evaluado por el registro; no es una certificación general de seguridad de la web.

### Publicación ligada al artefacto probado

El workflow de producción invoca el workflow reutilizable de CI. La secuencia obligatoria es instalación con lockfile congelado, comprobación de generados, auditoría de dependencias, build, todas las pruebas unitarias/de empaquetado, instalación de Chromium/WebKit y recorridos de navegador. Sólo después se empaqueta Pages.

El job de despliegue depende de `verify` y consume **ese mismo artefacto**. No lo reconstruye. Los permisos de Pages e ID token se concentran en ese job, restringido a `main`. Se guardan reportes, trazas y capturas de fallos de navegador durante catorce días.

`pnpm test` comprueba generados y ejecuta todos los archivos `tests/*.test.mjs`, de modo que los nuevos suites no queden fuera del comando principal.

### 404 coherente en Sites y pruebas HTTP

El worker devuelve directamente la respuesta de `ASSETS.fetch`, incluido el status 404 y el método original. Se retiró la conversión de rutas inexistentes a la home con status 200. El resto del scaffolding de Sites conserva su contrato.

`scripts/serve-built-site.mjs` sirve el artefacto `dist/client` para CI con rutas estáticas reales, límites de directorio, tipos MIME, GET/HEAD y 404. El revisor independiente comprobó páginas válidas, rutas inexistentes, HEAD sin cuerpo y POST 405. Esta prueba local no acredita el status del dominio después de publicar.

## Validación registrada

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Instalación congelada, pnpm 9.15.9 | Aprobada | `frozen-install.txt` |
| Generados | Doce fichas, SVGs y sitemap sin deriva | Inicio de `unit-tests.txt` |
| Build Vite y empaquetado Sites | Aprobados | `build-output.txt` |
| Unitarias, routing, SEO, movimiento y empaquetado | **96/96**, cero fallos/omisiones | `unit-tests.txt` |
| Auditoría antes/después | **9 → 0 avisos** | `dependency-audit-before.json`, `dependency-audit-after.json` |
| Descubrimiento Playwright | **27 casos**, sin ejecución | `browser-test-discovery.txt` |
| Revisión independiente de infraestructura | Alcance técnico aprobado tras corregir R1/R2 | `independent-infra-review.md` |

Build final de esta validación: JavaScript **454,22 kB**, gzip **149,93 kB**; CSS **71,44 kB**, gzip **14,70 kB**. Son tamaños del bundle, no tiempos de experiencia de usuario. El build dejó `dist/client/index.html`, `dist/server/index.js` y `dist/.openai/hosting.json`.

Los nueve escenarios Playwright se ejecutarán en tres proyectos: Chromium 1440 × 900, Chromium 390 × 844 y WebKit 390 × 844. Cubren menú/foco, diálogo de poca altura/errores, Anterior en Hommy, respuestas hasta WhatsApp, catálogo/filtros/metadatos/historial, compartir fallido, papel, visita y quince rutas públicas más rutas inexistentes. WhatsApp queda interceptado con datos sintéticos; no se envían mensajes reales.

## Límites de entrega

El sitio público sigue requiriendo el gate de publicación del coordinador. La ejecución real de CI y sus 27 recorridos debe registrarse después de crear la PR; un listado de pruebas no es un resultado aprobado. La configuración de esas pruebas usa movimiento reducido y se complementa con revisión visual/de movimiento.

**Requiere validación física en Safari/iPhone.** Los informes independientes de responsive y recorridos documentan la evidencia disponible y lo que falta. Este documento informa implementación y pruebas, sin autoaprobar release.
