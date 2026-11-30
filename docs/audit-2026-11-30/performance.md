# Rendimiento: Hommy y recursos del hero

Fecha: 30 de noviembre de 2026. Rama de trabajo: `fix/auditoria-integral-20261130`.

## Cambio implementado

El recomendador monta desde el primer render la imagen oficial estática. Las 15 capas articuladas comienzan a descargarse cuando Hommy está a 600 px del viewport. Una interacción directa también inicia la carga, y los navegadores sin `IntersectionObserver` conservan la carga inmediata. El observador se desconecta tras activarse y al desmontar el componente.

La cola conserva la reacción más reciente durante la carga y la ejecuta una sola vez al estar listo el rig. La imagen oficial sigue visible mientras tanto y si falla una capa crítica. Se espera a que las imágenes estén decodificadas antes de activar el rig. Si un WebP no carga, se intenta el PNG original de esa capa; el render utiliza el recurso que realmente pudo cargarse.

No se modificaron la pose, dimensiones, geometría, pivotes, articulaciones, keyframes, duración de 1680 ms, timing de respuestas ni el comportamiento de movimiento reducido.

## Optimización sin cambiar píxeles

Se generaron 20 derivados WebP lossless: cuatro imágenes del hero, el fallback oficial y quince capas del rig. Todos los PNG originales siguen intactos.

La conversión utiliza Pillow con `lossless=True`, `quality=100`, `method=6` y `exact=True`. La verificación compara las dimensiones y **todos los bytes RGBA decodificados**, incluidos los canales RGB de píxeles transparentes. También compara el perfil ICC. No se redimensionó, recoloreó, regeneró ni alteró ningún píxel.

| Conjunto | PNG originales (bytes) | WebP exactos (bytes) | Reducción (bytes) | Reducción |
| --- | ---: | ---: | ---: | ---: |
| Hero, 4 imágenes | 4.386.891 | 2.798.998 | 1.587.893 | 36,20 % |
| Fallback oficial | 1.133.715 | 694.676 | 439.039 | 38,73 % |
| Rig articulado, 15 capas | 3.575.274 | 2.168.056 | 1.407.218 | 39,36 % |
| **Total de estos 20 recursos** | **9.095.880** | **5.661.730** | **3.434.150** | **37,76 %** |

Antes de acercarse al recomendador, esos quince recursos del rig ya no se solicitan. Para **este conjunto concreto de imágenes**, la suma de recursos elegibles al inicio pasa de 9.095.880 bytes a 3.493.674 bytes cuando el recomendador queda fuera del margen: una diferencia de 5.602.206 bytes, por conversión y aplazamiento combinados. Es un cálculo sobre archivos, no una medición de transferencia total de la página ni de tiempo de carga. Caché, entradas directas y tamaño de viewport cambian qué se descarga en cada visita.

El catálogo y los otros recursos no están incluidos en estas cifras. Los PNG de respaldo se conservan en el despliegue, por lo que el tamaño total del repositorio/build aumenta; el navegador pide normalmente los WebP. El ahorro de transferencia no se confunde con espacio de almacenamiento.

## Evidencia reproducible

- `scripts/optimize-homeeasy-artwork.py`: regenera los derivados y rechaza cualquier diferencia de píxeles, dimensiones o perfil de color. Requiere Python y Pillow solo para regenerar; los derivados se versionan y no se convierten durante el build.
- `docs/audit-2026-11-30/performance-assets.json`: bytes, dimensiones, SHA-256 de cada original/derivado y hash RGBA compartido. Veinte comparaciones decodificadas exactas aprobadas.
- `tests/hommy-performance.test.mjs`: verifica que no se precarga fuera de proximidad, que no se repite la carga, limpieza del observador, navegador sin IntersectionObserver, respaldo PNG, fallo crítico, cancelación y correspondencia de los recursos activos con el manifiesto.
- `tests/hommy-layered-integration.test.mjs`: actualizado para leer el componente `Recommender.jsx` extraído; conserva los contratos del rig, timing y movimiento.
- Validación focal ejecutada: `node --test tests/hommy-performance.test.mjs tests/hommy-layered-integration.test.mjs tests/motion-hardening.test.mjs`: **39/39 aprobadas**.

## Comprobación visual y límites

La revisión integrada debe comprobar una carga fría lejos del recomendador (sin solicitudes `hommy-rig`), aproximación al bloque (quince capas), entrada directa, respuesta durante carga, animación completa y fallback. También debe comparar el hero en sus cuatro estados. La igualdad de píxeles prueba la fidelidad del archivo; no sustituye la comprobación del render y la interacción en navegador.

No se atribuyen mejoras numéricas de LCP, INP, CLS ni Core Web Vitals: no se midieron aquí con tráfico o condiciones de red representativas.

**Requiere validación física en Safari/iPhone.** Comprobar barras dinámicas, teclado, rotación, primera entrada y Reduce Motion en el dispositivo. No se presenta emulación Chromium como validación Safari.
