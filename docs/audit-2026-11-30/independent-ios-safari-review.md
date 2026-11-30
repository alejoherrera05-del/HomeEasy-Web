# Revisión independiente de responsive, movimiento e iPhone/Safari

Fecha: 30 de noviembre de 2026. Revisor: `code_audit`, que no implementó el hero, Hommy, la optimización de imágenes ni el sistema visual de esta entrega.

Se aplicó `.agents/skills/homeeasy-ios-safari-qa/SKILL.md`. La revisión usa fuente, contratos automatizados y observaciones CUA comunicadas por el coordinador. No hubo acceso a un iPhone físico ni se ejecutó Safari real.

## Estado

**No se encontró un nuevo bloqueador de código en los mecanismos de responsive y movimiento revisados. La aprobación de producción sigue pendiente de evidencia física.** La consolidación de estilos requiere verificación visual independiente; este informe no sustituye ese gate.

**Requiere validación física en Safari/iPhone.**

## Comprobado

| Mecanismo | Evidencia y alcance de la conclusión |
|---|---|
| Hero móvil estable | `useSheerScrollTimeline.js` conserva `HERO_MOBILE_PRE_PIN = 112`, `ignoreMobileResize: true` y pinning GSAP desactivado en el modo móvil estable. `heroScene.css` conserva el stage sticky basado en `100svh`. Estos archivos no cambiaron respecto a la base auditada. |
| Altura de las barras | `attachViewportRefreshHandlers` filtra cambios sólo de altura en pantallas táctiles cuando `ignoreHeightOnlyResize` está activo. Mantiene refresh para orientación, anchura, `pageshow` y `load`, con debounce y limpieza de listeners. Reduce el riesgo de rehacer el recorrido con cada movimiento de la barra; no prueba la experiencia en Safari físico. |
| Cuatro estados y reversibilidad | La configuración mantiene Luz natural, Luz filtrada, Privacidad y Luz ambiente. El progreso visual, el estado anunciado y los extremos se sincronizan desde una timeline única. No se añadieron bloqueos de rueda/touch ni cancelación del scroll nativo. Las pruebas de hero cubren rangos, extremos y selección de etapas. |
| Movimiento reducido del hero | El cambio de preferencia elimina ScrollTrigger. Los botones siguen pudiendo fijar el progreso de la escena directamente. El CSS reduce el tramo del hero y elimina animación de entrada del cuestionario. No se mantiene una interfaz inmóvil que impida elegir las etapas. |
| Gesto de Hommy | `hommyAnimation.js` y `hommyInteraction.js` permanecen intactos. En móvil la respuesta elegida permanece bloqueada durante los 1680 ms del gesto y avance/desbloqueo coinciden. Con movimiento reducido se usa feedback de 240 ms sin invocar la animación WAAPI. |
| Preparación de imágenes | El runtime espera `load` y `decode`. Los WebP tienen respaldo por capa al PNG original; una capa crítica que falla en ambos formatos conserva la figura oficial estática. Una reacción pendiente se ejecuta una sola vez cuando el rig está disponible; desmontar cancela el resultado y la cola. |
| Carga cercana al viewport | El observador usa un margen de 600 px y se desconecta al iniciar. La interacción directa también inicia la preparación. El coordinador observó en CUA cero capas del rig solicitadas desde el inicio lejano y las quince al acercarse al recomendador, sin imágenes rotas. |
| Identidad visual | El manifiesto `performance-assets.json` documenta igualdad de dimensiones, bytes RGBA y perfil ICC de veinte derivados lossless. El coordinador confirmó independientemente esas comparaciones. Esto acredita igualdad del contenido de imagen, no una medición de fluidez ni de Core Web Vitals. |
| Recorrido móvil | El recomendador conserva flujo normal, sin scroller interno ni adviser sticky independiente. Las opciones mantienen dimensiones táctiles y selección semántica. El catálogo conserva una fila de filtros, selector de sistema nativo y controles de 44–48 px; las miniaturas miden 100 px en móvil. |
| Formulario en poca altura | `AdvisorDialog` usa `visualViewport.height` y `offsetTop`, altura máxima y overflow interior. Su cierre está en una cabecera sticky y los inputs tienen 16 px. El coordinador comprobó a 681 × 468 que cierre, campos, botón y nota pueden alcanzarse, y que Tab/Shift+Tab permanecen dentro. |

## Probable, pendiente de confirmación en dispositivo

1. **La geometría del hero debería permanecer estable al contraerse la barra de Safari.** El uso de `svh`, el margen inicial de 112 px y el filtro de altura conservan las defensas anteriores. La conclusión es una expectativa basada en código, no una observación física.
2. **El formato lossless debería reducir bytes de imágenes sin alterar apariencia.** La igualdad de píxeles está comprobada; el coste de decodificación, memoria gráfica y suavidad de scroll dependen del iPhone y requieren medición real.
3. **El diálogo debería mantenerse utilizable con el teclado visible.** El cálculo usa el viewport visual y conserva scroll; la emulación 681 × 468 no reproduce por sí sola el teclado, safe areas, barras de Safari y zoom de un teléfono.

## Riesgos priorizados y cómo cerrarlos

| Prioridad | Riesgo pendiente | Reproducción y criterio de cierre |
|---|---|---|
| Alta para publicación | Primer gesto y barras dinámicas de Safari | En iPhone, carga fría con barras expandidas; desplazar despacio y rápido, dejar que se contraigan y volver arriba. No debe saltar la escena ni variar abruptamente la distancia del recorrido. |
| Alta para publicación | Teclado y orientación con un diálogo abierto | Abrir cotización, activar teléfono/nombre y rotar el teléfono. Cierre, error activo y CTA deben ser alcanzables; el fondo debe seguir sin recibir foco o scroll accidental. |
| Media | Continuidad del rig tras carga lenta o vuelta a la pestaña | Aproximarse a Hommy con red limitada, elegir una respuesta antes de que terminen las capas y volver desde otra app. Debe mantenerse la figura oficial, procesarse como máximo la reacción vigente y regresar a idle. |
| Media | Estado del hero tras rotación, recarga y extremos | Cambiar orientación a mitad del recorrido y en Luz ambiente. Confirmar que persiana, luz, lámpara, Hommy, botón activo y etiqueta accesible describan el mismo estado. |
| Media | Compartir y copiar en Safari | Abrir una ficha, compartir, cancelar y probar una sesión sin permiso de portapapeles. Cancelar no debe mostrar éxito; si no se puede copiar, el enlace debe poder seleccionarse manualmente. |

## Checklist físico breve

- [ ] iPhone/Safari: carga fría, barras expandidas/contraídas y cuatro estados del hero, avanzando y retrocediendo.
- [ ] Retrato/paisaje y recarga a mitad del hero; etiqueta, control y estado visual sincronizados.
- [ ] Hommy: pregunta de seis opciones, selección visible, toque completo de 1680 ms, retorno a idle y doble toque sin doble avance.
- [ ] Activar Reducir movimiento en el dispositivo; comprobar los controles del hero y el feedback breve del cuestionario.
- [ ] Formulario con teclado visible, errores, scroll hasta CTA y retorno al control que lo abrió; probar también menú móvil → cotización → cerrar.
- [ ] Ficha directa, selector, compartir/cancelar y enlace manual de respaldo.

Registrar modelo de iPhone, versión de iOS/Safari y captura o video de los recorridos. La evidencia física aportada por el usuario prevalece sobre emulación.

## Límites de automatización

Las 27 pruebas configuradas usan `reducedMotion: "reduce"`. WebKit móvil automatizado proporciona cobertura complementaria de UI y formularios, pero no valida por sí solo el gesto completo del rig ni las barras nativas de Safari. El listado de pruebas no equivale a ejecución. La suite de hero y movimiento verifica modelos, contratos y fallos simulados; la apariencia y fluidez se deben observar en pantalla.
