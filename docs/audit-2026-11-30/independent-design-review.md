# Revisión independiente de diseño, UX y contenido

Fecha: 30 de noviembre de 2026. Revisor: design_review. Rama: fix/auditoria-integral-20261130, sobre la base 4db0a112c9a72dcd135ec833d39508f802608ede.

## Veredicto

**APPROVED para las pantallas renderizadas y el contenido revisados.** La nueva composición mejora de forma visible la jerarquía, la legibilidad y la organización. No queda un bloqueador visual observado en la evidencia final examinada. Esta aprobación no acredita Safari físico, la ejecución de CI ni el despliegue de producción.

El revisor elaboró el brief y revisó el resultado, pero no implementó componentes, CSS, lógica ni assets. Las correcciones visuales las implementó visual_implementation; root integró y corrigió los flujos y los últimos detalles señalados en revisión.

## Evidencia examinada

Se compararon las seis secciones principales a 1440 × 900 y 390 × 844 CSS px. Las capturas revisadas se conservan, copiadas sin retoque y con nombres normalizados, en [screenshots/before/](screenshots/before/) y [screenshots/after/](screenshots/after/). Proceden de /workspace/shared/homeeasy-corrections/. Se consultó también la evidencia inicial estable de /workspace/shared/homeeasy-audit/.

| Área | Evidencia final examinada | Resultado |
| --- | --- | --- |
| Hero | 1440-01-hero.jpg, 390-01-hero.jpg, 1440-hero-ambiente.jpg | Se conservan la identidad, la pose y la composición aprobadas. El estado ambiente final muestra lámpara y rostro iluminados, sin sustituir el personaje. |
| Recomendador | 1440-hommy.jpg, 390-hommy.jpg, 390-quiz-seis-opciones.jpg | Preguntas y opciones legibles; las seis opciones caben en el bloque móvil observado. Hommy conserva cara, torso, brazo y tablet reconocibles. |
| Resultado | 390-quiz-resultado.jpg, 390-quiz-resultado-final.jpg | Explicación, alternativas, acción principal y reinicio completos al recorrer el resultado. |
| Catálogo | 1440-catalogo.jpg, 390-catalogo.jpg, 390-ficha.jpg, 390-selector.jpg | Título y explicación separados, filtros legibles, fotografía principal grande, ficha y miniaturas identificables, selector claro. |
| Papel de colgadura | 1440-papel.jpg, 390-papel.jpg, 390-formulario-papel.jpg | Se conserva el mismo ambiente antes/después; el CTA describe una asesoría y el formulario identifica ese servicio. |
| Proceso | 1440-proceso.jpg, 390-proceso.jpg, 390-proceso-final.jpg | Seis pasos completos, siempre disponibles y organizados en filas. La visita sin costo tiene presencia y acción propias. |
| Contacto | 1440-contacto.jpg, 390-contacto.jpg, 390-contacto-final.jpg | Marca, dirección, teléfono, mapa, redes y tres acciones con jerarquía clara. Desaparece el titular fragmentado en cinco líneas. |
| Formulario | 390-formulario-habitacion.jpg, 681-formulario-validacion.jpg, 681-formulario-final.jpg | Habitación se conserva. Los errores son visibles. El final del modal de 681 × 468 muestra botón y nota completos, con cierre fijo disponible. |

Las primeras capturas desktop de hero y Hommy eran prematuras o correspondían al estado incorrecto; se sustituyeron y se revisaron de nuevo. La primera captura de Luz ambiente correspondía a una transición desde Privacidad; la aprobación utiliza la recaptura estable con Luz ambiente activo. No se clasificaron esos errores de captura como defectos del sitio.

Las capturas del hero se actualizaron de nuevo para el refinamiento final del CTA. La revisión acotada del addendum inferior cubre el texto visible y los radios restaurados tanto en escritorio como en móvil, sin cambios de geometría observados.

## Cambios que resuelven la auditoría

1. **Jerarquía más equilibrada.** El catálogo usa un titular breve y una explicación separada. Los títulos secundarios ya no compiten continuamente con el hero. La información de producto tiene una escala legible.
2. **Catálogo utilizable.** Las miniaturas tienen imagen visible y etiqueta; la selección se comunica con una línea de marca. Las especificaciones se organizan con reglas y texto, sin introducir tarjetas decorativas.
3. **Proceso concreto.** Se sustituyó el recurso de círculos conectados por seis filas ordenadas. El contenido explica asesoría, propuesta, visita, medición, elección e instalación. No falta ningún paso.
4. **Cierre local organizado.** El contacto utiliza el triángulo dorado oficial y HomeEasy íntegramente rose. La dirección se encuentra con rapidez y cotizar, solicitar visita y hablar por WhatsApp son acciones distintas.
5. **Papel con una expectativa honesta.** Pedir asesoría describe el destino real del botón. La comparación sigue mostrando el mismo ambiente.
6. **Conversión coherente con lo respondido.** La captura de cotización mantiene Habitación después del cuestionario. El formulario de papel presenta su propio contexto y mensaje.
7. **Modal recuperable en una ventana baja.** El panel dispone de desplazamiento interior, mantiene el cierre y permite alcanzar la acción y la nota final. Esto corrige el recorte reproducido originalmente con zoom al 200 %.

## Observaciones cerradas durante la revisión

- Los estilos generales habían cambiado los botones del hero de la forma aprobada a rectángulos. Root restauró su radio; se comprobó en el hero desktop final.
- El CTA del nuevo formulario usaba otro tono de rose. Se corrigió a la variable corporativa y se comprobó el resultado. El hover utiliza la variante oscura existente.
- Se solicitaron continuaciones de proceso, contacto, resultado y formulario móvil. Las capturas finales muestran los contenidos que no aparecían en los primeros viewports.

## Marca y copy

**Verificable y coherente con los datos oficiales:** HomeEasy; Popayán, Cauca; Transversal 9 # 6N-26; +57 333 431 9374; @homeeasypopayan en Instagram y Facebook; asesoría, cotización, visita sin costo, medición e instalación. El cierre y sus enlaces mantienen esos datos.

**Copy comercial claramente creativo:** “Papel de colgadura, un cambio que se nota”, “Un patrón, una textura, una pared distinta” y la descripción del cambio visual del ambiente. No se presentan como una garantía técnica.

**Afirmaciones técnicas conservadas con su contexto:** la nota de la colección Conceptos identifica Pentagrama y acota las propiedades a referencias de esa colección. El resultado del recomendador aclara que el oscurecimiento depende del tejido y la instalación. El resultado Sheer Elegance no se clasificó como incorrecto solo por su nombre.

No se añadieron cifras de clientes, reseñas, garantías o superioridad comercial sin fuente. No se regeneró ni se sustituyó Hommy.

## Límites de esta aprobación

Las capturas y comprobaciones de 390 px son evidencia de navegador, no de un iPhone físico. La revisión visual estática no demuestra por sí sola la estabilidad del scroll con barras dinámicas, el teclado de iOS ni la secuencia completa de movimiento en ese dispositivo. La captura de la ficha muestra las miniaturas de fotografías; la distinción de video también se inspeccionó en su componente y estilos, sin una nueva captura del extremo de ese carril.

La revisión de foco, rutas, consola y carga dinámica realizada por el coordinador se consolida por separado en el release gate. Esta aprobación no equivale a certificar la conformidad completa de accesibilidad de todo el sitio.

**Requiere validación física en Safari/iPhone.**

## Addendum — coherencia final del CTA de visita

**APPROVED para el refinamiento de copy “Solicitar visita sin costo”.** Se revisaron de nuevo [hero desktop](screenshots/after/1440-01-hero.jpg), [Luz ambiente desktop](screenshots/after/1440-hero-ambiente.jpg) y [hero móvil](screenshots/after/390-01-hero.jpg). El texto queda completo en una línea a 1440 y 390 px, sin recortes, superposiciones ni alteración de la composición aprobada. El estado ambiente conserva la iluminación y la identidad de Hommy.

El diff inspeccionado cambia únicamente el texto visible del botón; conserva estilos, estructura y onClick. “Solicitar” coincide con proceso/contacto y describe la coordinación posterior por WhatsApp. Root confirmó que el clic móvil abre “Solicita tu visita sin costo”; esta comprobación funcional se atribuye al coordinador.

Root añadió también la medición computada de la etiqueta Ideal para: 13 px y contraste 5,0514:1, frente a 10 px y 3,2609:1 antes. El dato corresponde a ese elemento y está documentado en browser-verification.md.

Esta aprobación visual no extiende CI #169 al siguiente commit: aquel run acredita 297b54574a0d57535d42a6bb900b46184a304adb. El head final que incluye la línea de copy debe quedar identificado por su propia ejecución de CI. No se abre ningún otro cambio de diseño.

**Requiere validación física en Safari/iPhone.**
