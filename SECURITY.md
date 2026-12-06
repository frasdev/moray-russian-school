# Política de seguridad (`moray`)

## Reporte privado de vulnerabilidades

Si detectas una vulnerabilidad de seguridad en `moray`, **no abras un Issue público con detalles explotables ni envíes Pull Requests externos**.

Repórtala de forma privada mediante **GitHub Security → Private vulnerability reporting / Security Advisories** en el repositorio oficial, incluyendo:

- Descripción del vector o fallo y componente afectado (`server/`, `src/`, `scripts/tts/`, dependencias).
- Pasos mínimos para reproducirlo e impacto estimado.

## Postura de seguridad local-first

- **Ejecución local:** la aplicación web y los endpoints de Vite (`server/tutorProxy.ts` y `server/pronunciationProxy.ts`) están pensados para ejecutarse localmente en `localhost`.
- **Gestión de secretos:** `.env`, `.env.local` y `.env.*.local` están excluidos en `.gitignore` y nunca se versionan; `MINIMAX_API_KEY` se lee solo en el proxy de Node y nunca se expone al bundle del navegador.
- **Validación en endpoints locales:** `server/pronunciationProxy.ts` limita el audio recibido a **6 MB** y restringe `targetAudioUrl` estrictamente a archivos permitidos dentro de `public/audio/` (bloqueando recorridos `..`, barras invertidas y rutas absolutas).
