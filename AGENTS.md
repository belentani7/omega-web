# AGENTS.md

## ¿Qué es este repositorio

`omega-web` es el portal Omega (variante de web personal) dentro del ecosistema BELENTANI / NOIACORE / PVC-U.

## Stack

- HTML estático, WebGL, JavaScript vanilla
- Despliegue: Vercel

## Cómo ejecutar

1. Clonar o abrir la carpeta en el editor.
2. Abrir `index.html` directamente en el navegador.

## Despliegue

No hay configuración de despliegue activa. Verificar antes de publicar:
- HTML: `validate-html.ps1` (reglas de accesibilidad y semántica).

## Seguridad

- No commitear `.env`, claves ni secretos. Usar variables de entorno de usuario.
- Escaneo de secretos: `.gitleaks.toml` (gitleaks).

## Licencia

MIT (código del ecosistema © Pedro Marcos Santos Belentani).

## Idioma de documentación

Português > Español > English + Català

---
Generado automáticamente por NOIACORE forge. Revisar y completar antes de publicar.
