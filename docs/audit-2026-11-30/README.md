# HomeEasy: correcciones de la auditoría integral

Implementación aprobada por el usuario el 30 de noviembre de 2026, basada en `main` (`4db0a112c9a72dcd135ec833d39508f802608ede`). Alcance exclusivo: `alejoherrera05-del/HomeEasy-Web`.

## Resultado implementado

La versión reorganiza catálogo, papel de colgadura, proceso y contacto, corrige el recorrido Hommy → producto → cotización, y convierte el formulario en un diálogo accesible que funciona con poca altura. Conserva el hero aprobado, la identidad de Hommy, su gesto articulado, el rosa corporativo y el triángulo dorado oficial.

| Área | Cambio concreto |
| --- | --- |
| Cotización | Validación real, campos asociados a sus errores, foco contenido y restaurado, Escape y desplazamiento interior. |
| Continuidad | Habitación y preferencias activas llegan a la solicitud; el cliente puede revisarlas y editarlas. |
| Servicios | Papel y visita tienen propósito, texto y mensaje específicos. Una visita se solicita y coordina, no se promete como reservada. |
| Catálogo | Encabezado proporcionado, filtros legibles, enlaces reales, miniaturas de 100 px en móvil, ficha ordenada y selector accesible. |
| Compartir | Web Share/copia con alternativa que muestra el enlace canónico exacto del producto. |
| Proceso y contacto | Seis pasos editoriales, acciones útiles, cierre compacto, dirección de Popayán y redes identificables. |
| Código | App reducido a coordinación; catálogo, recomendador y solicitud tienen módulos propios. Se eliminan capas históricas de CSS y mutaciones de textos React desde el DOM. |
| Rendimiento | 20 derivadas WebP sin pérdida y carga del rig al acercarse; maestros gráficos y animación preservados. |
| SEO | Una fuente de producto para páginas estáticas y metadatos en cliente; navegación, historial, enlaces históricos y 404 corregidos. |
| Entrega | Dependencias actualizadas, lockfile reproducible y despliegue condicionado al artefacto que supera los controles. |

## Evidencia

- [Recorridos manuales y rendimiento verificados](browser-verification.md).
- [Implementación visual](visual-implementation.md).
- [Revisión independiente de infraestructura y SEO](independent-infra-review.md).
- [Conversión de imágenes y precarga](performance.md) y [manifest de igualdad de píxeles](performance-assets.json).
- [Pruebas unitarias ejecutadas](unit-tests.txt), [build](build-output.txt), [instalación congelada](frozen-install.txt) y [auditoría de dependencias](dependency-audit-after.json).
- [CI real aprobado: 96 unitarias y 27 recorridos de navegador](ci-verification.md), con el commit y el run identificados. El [listado inicial](browser-test-discovery.txt) se conserva como evidencia de preparación, separado del resultado real.

Las revisiones de diseño, flujos, iOS y release se conservan junto a estos documentos. Las capturas están en `screenshots/before/` y `screenshots/after/`.

### Comparación visual

| Antes | Después |
| --- | --- |
| ![Catálogo anterior](screenshots/before/1440-catalogo.jpg) | ![Catálogo corregido](screenshots/after/1440-catalogo.jpg) |
| ![Proceso anterior](screenshots/before/1440-proceso.jpg) | ![Proceso corregido](screenshots/after/1440-proceso.jpg) |
| ![Contacto anterior](screenshots/before/1440-contacto.jpg) | ![Contacto corregido](screenshots/after/1440-contacto.jpg) |

## Validación y publicación

Los controles locales acreditan 96 pruebas unitarias correctas, build y empaquetado Sites correctos y cero avisos en la auditoría de dependencias al momento de la ejecución. [CI #169](https://github.com/alejoherrera05-del/HomeEasy-Web/actions/runs/46423398836) también aprobó las 96 pruebas y los 27 recorridos de Chromium escritorio/móvil y WebKit móvil sobre la implementación identificada en su informe. Los checks de la [PR #24](https://github.com/alejoherrera05-del/HomeEasy-Web/pull/24) muestran el estado de cada head posterior. No se presenta WebKit automatizado como evidencia de Safari físico.

La [versión privada de revisión](https://homeeasy-persianas.alejohs5.chatgpt.site) conserva el acceso exclusivo del propietario; puede solicitar iniciar sesión con ChatGPT. Su publicación fue confirmada por Sites. La inspección visual acreditada corresponde a la preview local, mientras que la apertura remota mostró la puerta de acceso privado.

**Requiere validación física en Safari/iPhone.** La entrega revisable en rama/PR y la versión privada de revisión no sustituyen la aprobación de producción prevista por `AGENTS.md` y el gate de release.
