# Checkpoint del proyecto `moray` — 2026-12-07

- **Repositorio / Workspace:** `moray` (`C:\Users\Abraham\orca\workspaces\learn-russian\moray`)
- **Rama:** `Abysalex/feature-escuela-russo-cientifica`
- **Commit base anterior:** `5bd679d` *(previo al cierre de Paquete B1 + H1–H4 + correcciones Fase 6)*
- **Fuente de verdad:** [`docs/research/03-gemini-analysis-and-blueprint.md`](docs/research/03-gemini-analysis-and-blueprint.md) *(aviso expreso: `01` y `02` contienen errores corregidos en `03` y no deben usarse como fuente normativa; nota normativa: Whisper local vía `/api/pronunciation` es una adición intencional post-MVP superpuesta de forma segura sobre la reproducción de referencia lado a lado)*

---

## Último hito: Paquete B1 (`onnx-asr` INT8 sin PyTorch + H1–H4) y cierre Fase 6
- **Implementación y relevo de cuota:** Paquete B1 (`onnx-asr` + `onnx-community/whisper-small` INT8 sin PyTorch + `H1` TTL de inactividad, `H2` caché MFCC, `H3` documentación/entornos separados `.venv-eval`/`.venv`, `H4` store compartido de salud) implementado por `antigravity` / `gemini-4-hydrogen` (Respaldo 1 aprobado por cuota de `claude-sonnet-5-5`).
- **Auditorías independientes:**
  - **Fase 5B-1 (revisión adversarial ciega, `pi` / `minimax/MiniMax-M4`):** `0` hallazgos críticos; correcciones confirmadas por el Juez (`H-1`..`H-3`, `M-1`..`M-4`, `L-1`, `L-5`) y pruebas específicas (`T-1`..`T-4`, `T-8`) aplicadas en Fase 6 en `server/pronunciationProxy.ts`, `scripts/tts/requirements-tts.txt`, `scripts/tts/eval_pronunciation.py`, `src/lib/pronunciationHealth.ts`, `src/components/PronunciationRecorder.tsx`, `tests/domain.test.ts` y `tests/test_eval_pronunciation.py`.
  - **Fase 5B-2 (auditoría en navegador Orca en vivo, `antigravity` / `gemini-4-neon`):** **`PASS`**, `0` hallazgos.
- **Métricas reales verificadas:**
  - Entorno `.venv-eval`: **`409.73 MiB`** + pesos ONNX **`238.57 MiB`** en `scripts/tts/models/hf_cache/` (**`0`** importaciones de PyTorch, **`0 MiB`** VRAM).
  - Paridad en corpus de 20 clips frente a `whisper-transformers` en GPU: **`0.0 pp`** mediana / **`0.0 pp`** media de delta en `asrScorePct`.
  - RSS activo: **`1032.42 MiB`** (frente a `2143.09 MiB` en el evaluador legado GPU), liberando a **`0 MiB`** tras el TTL de inactividad de 10 min (`H1`); evaluación en frío en vivo sobre `/api/pronunciation` en **`3560 ms`** devolviendo `scorePct: 100`.
  - **Nota de entorno legado:** `.venv` (`5.06 GiB`) y `F5TTS_v1_Base_v2` (`1.26 GiB`) permanecen intactos en disco local para autoría F5-TTS hasta que el usuario los retire manualmente.
- **Documentación de investigación añadida:** `docs/research/07-lightweight-asr-tts-models.md`, `docs/research/08-webapp-and-pipeline-performance.md` y `docs/research/09-performance-and-model-blueprint.md`.
- **Verificación final Fase 6:** `npm test` (`43/43` en verde), `npm run build` (`tsc -b && vite build`, salida `0`), `unittest` en `.venv-eval` (`7/7` en verde) y `unittest` en `.venv` (`7/7` en verde).

---

## 1. Decisiones cerradas del usuario
1. **Nivel inicial y enfoque:** Cero absoluto; arranque en Fase 0 + Ruso conversacional con modo `Lectura fácil`.
2. **Ritmo diario:** 15–30 min/día (tope conservador de tarjetas nuevas/día en FSRS).
3. **Arquitectura local-first:** React + TypeScript + Vite + `ts-fsrs` + IndexedDB/Dexie + respaldo JSON en español.
4. **Audio local offline (`F5-TTS-Russian`):** Ejecutado en NVIDIA RTX 4060 Ti; **276** MP3 cacheados en `public/audio/` (`273` corpus + `3` muestras, `~6.90 MiB`) + **4** voces abiertas en `scripts/tts/voices/` (`~1.13 MiB`) con licencias verificadas.
5. **Evaluación de pronunciación local en GPU:** `openai/whisper-small` (`~926 MiB`, licencia MIT) vía `/api/pronunciation` (`server/pronunciationProxy.ts` + `scripts/tts/eval_pronunciation.py`).
6. **Tutor y secretos:** `MiniMax-M3.1-Flash` vía `server/tutorProxy.ts` leyendo `MINIMAX_API_KEY` desde `.env.local` (`.env`, `.env.local`, `.env.*.local` excluidos en `.gitignore`; `!.env.example` versionado).
7. **Idioma, colaboración y guardrails:** Contenido, interfaz y documentación en **español** + alertas de falsos amigos; repositorio público en modo **Solo Issues** (PRs externos rechazados/cerrados automáticamente y reporte privado de vulnerabilidades).

---

## 2. Investigación y diseño (`docs/research/`, `docs/design/`)
- `docs/research/01-sla-science-and-pedagogy.md` y `docs/research/02-russian-polyglot-and-resources.md` *(no normativos; errores corregidos en `03`)*.
- **`docs/research/03-gemini-analysis-and-blueprint.md`** *(fuente de verdad normativa)*.
- `docs/research/04-voice-catalog-and-a1-expansion.md` — Catálogo de voces LibriVox/RuLS, corrección de licencias Tatoeba y pack A1 propuesto.
- `docs/research/05-conversational-russian-curriculum.md` — Currículo de 4 unidades conversacionales + combinador libre de 20 frases + 108 clips.
- `docs/design/06-ux-ui-redesign-plan.md` — Plan integral UX/UI editorial claro/oscuro redactado a partir de 10 capturas reales.

---

## 3. Artefactos implementados y arquitectura
- **Pilot Wave 1 & Wave 2 (`adversarial-verification`):**
  - Revisión adversarial ciega (`pi` / `minimax/MiniMax-M4`, `--effort xhigh`, sesión limpia) + triage del Juez filtrando falsos positivos (`L15`, `L16`, `M10`, `H3`).
  - `src/lib/db.ts` (`parseAndValidateBackup`) — validación estricta de `settings`, `srsCards` y las 6 tablas restantes antes de `db.transaction`, preservando compatibilidad con respaldos legados mínimos.
  - `server/pronunciationProxy.ts` — guarda de proceso obsoleto en `resetWorker(..., expectedProc)` / listeners de `ensureWorker`, `SIGKILL` por `signalCode === null`, límite de 500 caracteres en `targetTextRu` (`400`) y tope `MAX_PENDING_QUEUE = 8` (`429 pronunciation_busy`).
  - `server/tutorProxy.ts` — `AbortSignal.timeout(25_000)` en `fetchImpl`, validación `Array.isArray(json.content)` y respuestas `502`/error acotadas sin filtrar cuerpos crudos de upstream.
  - `src/lib/fsrs.ts` — coerción segura de `desiredRetention` en `getScheduler` con limpieza de caché en `.catch()` y saneamiento de `dailyNewLimit`/`newIntroducedToday` en `selectDailyQueue`.
  - `tests/domain.test.ts` + `package.json` (`fast-check`) — 8 regresiones/propiedades PBT cubriendo confinamiento de rutas, invariantes FSRS/cola/intercalado, respaldo JSON, `text.ts` y recuperación C2/M7/M8/L14 en proxies.
- **Audio al tocar piezas del Constructor (`Builder`):**
  - `src/types.ts`, `src/data/conversations.ts`, `src/components/ConversationalView.tsx`, `src/styles/app.css` y `src/components/TodayDashboard.tsx`: las **85** piezas en los **16** retos del Constructor incorporan `audioUrl` con la voz del reto (`female_studio` o `male_studio`, cero reutilización de `cyr-*`; **77** URLs únicas de pieza incluyendo **3** reutilizaciones de estudio y **74** clips nuevos `conv-tile-01..74.mp3`), totalizando **182** clips conversacionales únicos.
  - Al tocar una pieza en `.tile-bank` se reproduce su clip y se coloca en `.tile-slot`; pulsar en `.tile-slot` la retira sin reproducir; `Limpiar` vacía la frase y detiene audio; `playClip` limpia `audioNote` en `cached_f5_tts`/`aborted` y solo muestra `.notice` ante avisos reales (evitando CLS); único `<button>` por pieza con `SpeakerIcon` decorativo (`aria-hidden="true"`, `.tile-head`).
  - Relevo aprobado por cuota de Claude 5.5 (Respaldo 1): `claude-sonnet-5-5` generó los `74/74` clips `conv-tile-*.mp3` y el borrador de código antes de agotar cuota; `antigravity` / `gemini-4-hydrogen` (`--effort high`) completó la auditoría acústica, verificación de accesibilidad/conteo y documentación.
- **Micrófono cálido y captura sin DSP WebRTC (`PronunciationRecorder`):**
  - `src/lib/mic.ts`, `src/components/PronunciationRecorder.tsx`, `src/styles/app.css` y `tests/domain.test.ts` — reutilización de `MediaStream` cálido (`DEFAULT_MIC_IDLE_MS = 45_000`, limpieza en `pagehide`/`visibilitychange`), restricciones mono crudas (`echoCancellation: false`, `noiseSuppression: false`, `autoGainControl: false`, `channelCount: 1` con respaldo `{ audio: true }`), estado inmediato `Activando micro…`, `recorder.start(200)` y medidor RMS `.mic-meter` vía `AnalyserNode` (`@media (prefers-reduced-motion: reduce)`), tras verificar `Voice Clarity` desactivado (`Disable_SysFx = 1`) en Logitech G435 bajo Windows.
- **Diálogo natural en Unidad 2 y UI bilingüe de hablantes:**
  - `src/data/conversations.ts`, `scripts/tts/corpus_manifest.json`, `public/audio/corpus/conv-u2-d1.mp3`, `public/audio/corpus/conv-u2-d2.mp3`, `src/types.ts`, `src/components/ConversationalView.tsx` y `src/styles/app.css` — `conv-u2-d1` y `conv-u2-d2` regenerados en RTX 4060 Ti + corrección en `conv-u4-d4`; hablantes codificados por color en UI bilingüe (sin círculos `.speaker-avatar` ni etiquetas `Voz F/M`) y centrado móvil `.btn-icon.btn-choice`.
- **Documentación clone-ready, colaboración y seguridad:**
  - `README.md` — Guía en español del repositorio (`~9.10 MiB` en disco frente a `~7.3 GiB` locales ignorados, **276** MP3 offline: `273` corpus + `3` muestras), inicio rápido offline (`npm install && npm run dev`), enlaces verificados a `openai/whisper-small`, `Misha24-10/F5-TTS_RUSSIAN`, PyTorch, FFmpeg y MiniMax, tabla de licencias de voces y enlace a políticas de colaboración/seguridad.
  - `CONTRIBUTING.md` y `SECURITY.md` — Política estricta **Solo Issues** (sin PRs externos) y canal privado vía **GitHub Security Advisories / Private vulnerability reporting**.
  - `.github/ISSUE_TEMPLATE/config.yml`, `bug_report.yml`, `suggestion.yml` — Formularios estructurados en español (`blank_issues_enabled: false`).
  - `.github/workflows/close-external-prs.yml` — Workflow endurecido (`pull_request_target`, sin `actions/checkout`, permiso mínimo `pull-requests: write`) que cierra y comenta PRs externos.
  - `scripts/tts/README.md` y `scripts/tts/requirements.txt` — Prerrequisitos (`Python 3.12`, `FFmpeg`, `PyTorch/torchaudio`), creación de `scripts/tts/.venv` y uso de `eval_pronunciation.py`.
  - `.gitignore` — Mantiene fuera del índice `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, `scripts/tts/.venv/`, `scripts/tts/models/`, `*.pyc`, `__pycache__/`, `.vite/`, `tsconfig.tsbuildinfo`, conservando `!.env.example`.
- **Hito 2 y núcleo MVP:** `vite.config.ts`, `server/tutorProxy.ts`, `src/lib/` (`text.ts`, `fsrs.ts`, `db.ts`, `metrics.ts`, `audio.ts` con `stopActiveAudio()` y `playbackToken`), `src/data/` (`cyrillic.ts`, `srsSeeds.ts`, `stories.ts`, `hvpt.ts`, `piDrills.ts`, `referenceCases.ts`) y rediseño accesible de `Phase0Lab.tsx`.
- **Ruso conversacional y pronunciación GPU:** `src/data/conversations.ts` (4 unidades, diálogo a 2 voces А́нна `female_studio` y Макси́м `male_studio`, bloques clave, constructor, escucha → responde y combinador libre de 20 frases), `src/components/ConversationalView.tsx`, `src/components/PronunciationRecorder.tsx`, `src/components/Icons.tsx`, `server/pronunciationProxy.ts`, `scripts/tts/eval_pronunciation.py` y endpoints `/api/pronunciation/health` y `/api/pronunciation` (límite 6 MB, rutas estrictas dentro de `public/audio/`).
- **Pipeline de audio `F5-TTS-Russian` (`scripts/tts/`):** `generate_samples.py` y `generate_corpus.py`, 4 voces en `scripts/tts/voices/voices_meta.json` (`primary` CC BY-NC 4.0, `secondary` CC0 1.0, `female_studio` y `male_studio` Public Domain) y `scripts/tts/corpus_manifest.json` (`273` entradas) respaldando **273** clips en `public/audio/corpus/` + **3** muestras en `public/audio/samples/` (**276 MP3** totales, `~6.90 MiB`).
- **Rediseño UX/UI (Waves 1–4C):** `index.html`, `src/styles/app.css`, `src/App.tsx` y `src/components/` — paleta editorial claro/oscuro (`light-dark` + `@media`), separación de 3 roles visuales, `@container` para `TutorDrawer`, `popover="auto"` en `? Guía`, `Respuesta modelo` colapsada por defecto, selector JSON en español con `:focus-visible`, y móvil `390×844` con Turno 1 completo *above the fold* (`521.64..835.94 px`) sin desbordamiento horizontal.

---

## 4. Instantánea de verificación (tras las últimas ediciones)
- **Tests automatizados (`npm test`):** `tests/domain.test.ts` → **33/33 en verde** (`0` omitidos; incluye verificación de las 85 piezas, 182 clips conversacionales únicos en disco `> 1000 B`, cero `cyr-*`, 8 propiedades/regresiones `fast-check` y 5 pruebas del gestor de micrófono cálido `src/lib/mic.ts`).
- **Typecheck y build (`npm run build`):** `tsc -b && vite build` → **salida `0`** (`85` módulos transformados).
- **Control acústico `conv-tile-01..74.mp3` (FFmpeg PCM 24 kHz):** **74/74 en verde** (`0` fallos con umbral `voiced_span >= 0.12 s` y `peak >= 0.15`; clips más breves como `пью.` `0.256 s`/`0.498`, `до.` `0.274 s`/`0.672`, `в.` `0.281 s`/`0.448`, `из.` `0.309 s`/`0.378`, `Я.` `0.317 s`/`0.570` y `0.357 s`/`0.636`).
- **Higiene `.gitignore` (`git check-ignore`):** `.env`, `.env.local`, `scripts/tts/.venv`, `scripts/tts/models`, `node_modules` y `dist` verificados como ignorados; `git check-ignore .env.example` devuelve salida `1` (no ignorado).
- **Validación YAML (`PyYAML`):** `.github/ISSUE_TEMPLATE/config.yml`, `bug_report.yml`, `suggestion.yml` y `.github/workflows/close-external-prs.yml` validados sin tabulaciones y con esquema correcto.
- **Inventario en disco:** `public/audio/corpus/` = **273** MP3 (`6.73 MiB`), `public/audio/samples/` = **3** MP3 (`0.17 MiB`), total **276** MP3 (`6.90 MiB`); `scripts/tts/corpus_manifest.json` = **273** entradas (`74` `conv-tile-*`); `scripts/tts/voices/voices_meta.json` = **4** voces.
- **Auditoría independiente en navegador integrado de Orca (`UX Wave 4` y `4C`, `http://localhost:5173/`):** `PASS` (`0 HIGH`, `0 MEDIUM`), 11 capturas comparadas en `1440×900` y `390×844`, `0` errores de consola y `0` fallos de red (`291` peticiones), más validación manual en vivo por el usuario ("todo en orden").
- **Auditoría visual/navegador independiente (Constructor con audio, `http://localhost:5173/`):** **`PASS`** en `1440×900` y `390×844` (claro/oscuro), con `0` errores de consola/red y `0` salto CLS.
- **Verificación de piezas y audio en vivo:** cargas `206`/`200` incluyendo la pieza monoletra `в` (`conv-tile-42`), con alineación centrada de iconos (`iconYCenterDiff=0`).
- **Auditoría en navegador (Micrófono cálido + Unidad 2 + UI de hablantes):** `PASS` en escritorio y móvil, tras lo cual se aplicó el ajuste `.btn-icon.btn-choice` y se revalidaron `npm test` (`33/33`) y `npm run build` (`0`).
- **Deuda menor no bloqueante:** orden CSS de `.row-wrap` (`.hide-sm` en leyenda de hablantes móvil) dejado sin cambio extra al quedar Turno 1 íntegro dentro de `844 px`.

---

## 5. Equipo Orca y reglas operativas
- **Equipo multi-agente en Run `run_b68cec57c4ec`:**
  - **Orquestador único:** `gemini-4-neon-high`
  - **Ejecutor:** `antigravity` / `gemini-4-hydrogen-high`
  - **Auditor independiente (solo lectura):** `antigravity` / `gemini-4-hydrogen-high`
  - **Experto UX/UI:** `antigravity` / `gemini-4-hydrogen-high`
  - **Investigador (`pi`):** `minimax/MiniMax-M4` (esfuerzos `low | medium | high | xhigh | max`, defecto `xhigh`; `minimax/MiniMax-M3.1-Flash` disponible como alternativa ligera)
- **Regla estricta de Orquestador único:** solo el Orquestador en Antigravity puede orquestar otros agentes; ningún modelo de `pi` puede orquestar modelos de Antigravity, lanzar workers ni abrir sesiones de Antigravity (bloqueado en `~/.pi/agent/AGENTS.md` y `~/.pi/agent/extensions/block-pi-orchestration.ts`).
- **Próximos pasos opcionales:**
  - [ ] Al publicar en GitHub: configurar Ruleset en `main`, mantener cero colaboradores externos con escritura, exigir aprobación en Actions para forks y activar **Private Vulnerability Reporting**.
  - [ ] Configurar `MINIMAX_API_KEY` en `.env.local` si falta para usar el Tutor en vivo.
  - [ ] Expandir contenido A1 (ej. implementar el pack `story-06..08` / drills de `docs/research/04-voice-catalog-and-a1-expansion.md`) o añadir más unidades conversacionales.

---

## 6. Cómo retomar contexto en Orca
- **En este chat (con confirmación visible):** empezar el próximo mensaje con `/compact Mantén las decisiones cerradas de docs/CHECKPOINT.md y continúa con <siguiente tarea>.` *(evitar `/compact` vacío)*.
- **En un chat nuevo sin contexto acumulado:**
  ```bash
  orca agent launch --agent antigravity --prompt "Lee docs/CHECKPOINT.md y continúa desde los próximos pasos pendientes." --json
  ```
