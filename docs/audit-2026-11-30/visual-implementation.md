# Implementación visual de la auditoría — 30 de noviembre de 2026

## Alcance y dirección

La auditoría y el encargo posterior del usuario autorizan corregir jerarquía, legibilidad, catálogo, papel, proceso y contacto. La dirección independiente de diseño pidió una experiencia editorial: fotografía útil, tipografía, reglas y espacios coherentes; sin tarjetas decorativas, círculos conectados ni nuevos efectos de relleno.

Se conservaron los assets oficiales, la geometría y los cuatro estados de la escena hero, el rig y la pose de Hommy, la comparación del mismo ambiente de papel de colgadura, la marca rosa `#B2566C` y el origen canónico. No se añadieron imágenes, reseñas, cifras ni garantías.

## Organización de estilos

`src/main.jsx` carga un sistema por responsabilidades:

- `styles/base.css`: tokens, tipografía, shell, acciones, foco y utilidades.
- `styles/approved-foundation.css`: reglas aprobadas de hero, cabecera y recomendador que originalmente precedían a `heroScene.css`.
- `hero/heroScene.css`: geometría y escena, sin modificaciones.
- `styles/approved-experience.css`: presentación aprobada de hero y Hommy, conservando el orden de selectores y media queries de la cascada previa.
- `styles/recommender.css`: jerarquía del encabezado y legibilidad de la información del resultado, sin modificar el rig.
- `styles/catalog.css`: navegación, selector móvil, galería, especificaciones y compartir.
- `styles/wallpaper.css`: comparación y contexto de la colección.
- `styles/service.css`: proceso y contacto local.

La consolidación separa la composición secundaria de las reglas de movimiento aprobadas. Los archivos de escena y articulación no se reescribieron. Las catorce hojas generales anteriores se retiraron después de comprobar que ningún módulo de la aplicación las importaba. La migración de pruebas que referenciaban sus nombres corresponde a la integración. El punto de entrada pasó de quince imports CSS a ocho, incluido el archivo de escena hero que permanece intacto.

Se retiró `customerCopyV15.js`: los textos se escriben en React. No queda un MutationObserver reescribiendo encabezados. Los nuevos bloques de contenido son visibles al renderizar; el proceso ya no espera una secuencia de temporizadores para mostrar los seis pasos.

## Cambios visibles

### Catálogo

Titular secundario de 38–52 px en escritorio y 32–38 px en móvil; descripción breve visible. Filtros planos con estado por subrayado, de al menos 48 px de altura. Familias de producto de 15 px, descriptores de 12 px y enlaces compatibles con apertura nativa en otra pestaña. La fotografía conserva el protagonismo con una columna de información próxima.

Miniaturas de 100 px, imagen de 72 px, etiqueta de 12 px y estado seleccionado por línea rosa; ninguna miniatura se atenúa hasta resultar difícil de leer. El video conserva tratamiento e icono distinguibles. Las especificaciones usan etiquetas de 13 px y valores de 15 px, con colores legibles y separación mediante reglas.

En móvil se mantiene una sola fila horizontal de filtros, selector de sistema con posición y flechas, y lista en diálogo. La ficha pasa a una columna y la acción principal ocupa el ancho disponible.

### Papel de colgadura

Misma pareja antes/después, sin sustitución de ambientes. Encabezado y apoyo con jerarquía más contenida, fotografías sin caja decorativa y nota de colección legible. Root corrige el texto y destino de la llamada a la acción para describir la asesoría real.

### Proceso

Seis filas ordenadas siempre disponibles: asesoría, cotización, visita sin costo, medición, sistema y material e instalación. No hay círculos, sombras, línea de conexión ni aparición secuencial. Escritorio combina introducción y visita a la izquierda con pasos a la derecha; móvil apila la información. La visita tiene una llamada a la acción funcional mediante `openAdvisorFor`.

### Contacto

Cierre compacto de dos columnas, una en móvil. Logotipo con triángulo dorado y palabra HomeEasy íntegramente rosa. Titular local breve, tres acciones con jerarquías distintas, dirección, enlace de mapa, teléfono e iconos reconocibles de WhatsApp, Instagram, Facebook y ubicación. Se conservan NAP y enlaces oficiales.

## Verificación y responsabilidad

- Sintaxis de las hojas nuevas comprobada con el parser CSS existente del proyecto.
- `git diff --check` sin problemas tras la implementación.
- Las pruebas de interacción, compilación y despliegue las coordina root.
- La revisión visual corresponde a `design_review`, que no implementó estos cambios. Este documento no representa aprobación de diseño ni de release.
- Capturas equivalentes a 1440 y 390 px deben compararse con el baseline antes de aprobar.
- **Requiere validación física en Safari/iPhone.**
