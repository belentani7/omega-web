# Política de Seguridad

## Versiones Soportadas

| Versión | Soportada |
|---------|-----------|
| main    | ✅ Sí     |
| develop | ✅ Sí     |

## Reportar una Vulnerabilidad

Si descubres una vulnerabilidad de seguridad, por favor reportarla de manera responsable:

1. **No abras un issue público** con detalles de la vulnerabilidad
2. Envía un correo electrónico a: `belentani7studio@proton.com`
3. Incluye la siguiente información:
   - Descripción de la vulnerabilidad
   - Pasos para reproducirla
   - Impacto potencial
   - Versión afectada
   - PoC (si aplica)

## Proceso de Respuesta

- **Confirmación de recepción:** dentro de 48 horas
- **Evaluación inicial:** dentro de 7 días
- **Parche o mitigación:** dentro de 30 días (según gravedad)

## Escaneo de Seguridad Automatizado

Este repositorio utiliza:
- **Dependabot** para monitoreo de dependencias vulnerables
- **CodeQL** para análisis estático de código (SAST)
- **gitleaks** para detección de secretos en el historial de git
- **pnpm audit** en el pipeline de CI

## Hallazgos de Seguridad Reconocidos

No hay hallazgos críticos conocidos en la versión actual.

Última actualización: 2026-12-25
