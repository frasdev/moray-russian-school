# Cómo contribuir a `moray` (Solo Issues)

Gracias por tu interés en mejorar **moray**.

## Política estricta: Solo Issues (sin Pull Requests)

- **Qué aceptamos:** reportes de errores, correcciones lingüísticas o de acentos rusos (`U+0301`), mejoras pedagógicas, sugerencias de interfaz/UX y mejoras de documentación mediante **GitHub Issues** usando las plantillas del repositorio (`.github/ISSUE_TEMPLATE/`).
- **No se aceptan Pull Requests ni código externo:** por política de seguridad e integridad del proyecto, no revisamos, ejecutamos ni fusionamos PRs de terceros. El flujo automatizado cierra automáticamente cualquier Pull Request externo indicando que abras un Issue.
- **Uso personal / forks:** puedes clonar o hacer fork del repositorio para tu uso personal respetando las licencias de las voces de referencia (`CC BY-NC 4.0` en `primary`, `CC0 1.0` en `secondary`, `Public Domain` en `female_studio` y `male_studio`) y de los modelos externos (`MIT` para `openai/whisper-small` y términos de `Misha24-10/F5-TTS_RUSSIAN`).

## Antes de abrir un Issue

1. Comprueba si el problema ocurre en la última versión de la rama principal tras ejecutar `npm install` y `npm run dev`.
2. Para bugs, usa la plantilla **Reporte de error** e incluye pasos exactos, módulo afectado y consola/navegador.
3. Para errores de idioma, ortografía, acentuación rusa o propuestas pedagógicas/UX, usa la plantilla **Sugerencia o corrección lingüística**.
4. Si encuentras una vulnerabilidad de seguridad, **no** abras un Issue público: sigue [`SECURITY.md`](SECURITY.md).
