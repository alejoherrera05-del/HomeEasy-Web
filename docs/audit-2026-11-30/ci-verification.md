# Resultado de CI real — PR #24

**SUCCESS** en [HomeEasy Web CI #169](https://github.com/alejoherrera05-del/HomeEasy-Web/actions/runs/46423398836), completado el 30 de noviembre de 2026 aproximadamente a las 12:58 UTC.

La ejecución valida la PR #24 con head `297b54574a0d57535d42a6bb900b46184a304adb` y checkout de integración de GitHub `f672c6db266dca377ffaca0db51d73636d7d5fc2`. Este registro sustituye el estado “pendiente de ejecución CI” de los informes preparados antes de abrir la PR.

Job verificado: [`verify` — 141864063349](https://github.com/alejoherrera05-del/HomeEasy-Web/actions/runs/46423398836/job/141864063349). El estado final del workflow y el de todos los pasos del job fueron `success` según el conector GitHub.

| Gate | Resultado |
|---|---|
| Instalación exacta con lockfile congelado | Aprobado |
| Fichas y sitemap generados | Doce fichas, SVGs y sitemap verificados |
| Auditoría de dependencias | Ninguna vulnerabilidad conocida devuelta |
| Build Vite + preparación Sites | Aprobado |
| Unitarias, routing, SEO, movimiento y empaquetado | **96/96**, cero omisiones |
| Chromium 1440, Chromium 390, WebKit 390 | **27/27 recorridos aprobados** |
| Evidencia y artefacto Pages | Empaquetados después de las pruebas |

Playwright informó **27 passed (44.9s)**, sin casos fallidos, flaky ni reintentos reportados. Esto incluye los escenarios de foco, errores de formulario, Habitación y preferencias, selector, filtros, compartir fallido, visitas, papel, normalización del enlace histórico, historial y rutas públicas. Los mensajes de WhatsApp se interceptaron; no hubo envíos reales.

Los [reportes de navegador](https://github.com/alejoherrera05-del/HomeEasy-Web/actions/runs/46423398836/artifacts/15378969540) se conservaron con la retención prevista de catorce días. El [artefacto Pages](https://github.com/alejoherrera05-del/HomeEasy-Web/actions/runs/46423398836/artifacts/15379204132) se generó una vez superados los gates. Este workflow de PR no despliega el dominio comercial.

El extracto `ci-real-evidence.txt` conserva los resultados exactos y las identidades de artefactos sin volcar el log completo. No hizo falta corregir fuente, pruebas o workflow para que esta ejecución pasara.

## Aviso operativo y límites

GitHub informó que algunas actions v4 declaran runtime Node 20 y fueron ejecutadas bajo Node 24 por el runner. Fue un aviso de mantenimiento: todos los pasos finalizaron correctamente y no se debilitó ningún gate.

Los escenarios automatizados usan movimiento reducido. Su aprobación complementa la revisión visual y de movimiento y **no sustituye Safari físico**. Se mantiene: **Requiere validación física en Safari/iPhone**. El gate independiente final de publicación corresponde al coordinador.
