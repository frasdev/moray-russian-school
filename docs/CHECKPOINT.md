# Checkpoint del proyecto `moray` — 2026-12-06

- **Repositorio / Workspace:** `moray` (`C:\Users\Abraham\orca\workspaces\learn-russian\moray`)
- **Rama:** `Abysalex/feature-escuela-russo-cientifica`
- **Commit base anterior:** `411950d` *(esta fase consolida Pilot Wave 1 & Wave 2 de `adversarial-verification`: auditoría cruzada ciega, triage del Juez, correcciones endurecidas en `db.ts`, `fsrs.ts`, `pronunciationProxy.ts` y `tutorProxy.ts`, y pruebas basadas en propiedades con `fast-check`)*
- **Fuente de verdad:** [`docs/research/03-gemini-analysis-and-blueprint.md`](docs/research/03-gemini-analysis-and-blueprint.md) *(aviso expreso: `01` y `02` contienen errores corregidos en `03` y no deben usarse como fuente normativa; nota normativa: Whisper local en GPU vía `/api/pronunciation` es una adición intencional post-MVP superpuesta de forma segura sobre la reproducción de referencia lado a lado)*

---

## 1. Decisiones cerradas del usuario
1. **Nivel inicial y enfoque:** Cero absoluto; arranque en Fase 0 + Ruso conversacional con modo `Lectura fácil`.
2. **Ritmo diario:** 15–30 min/día (tope conservador de tarjetas nuevas/día en FSRS).
3. **Arquitectura local-first:** React + TypeScript + Vite + `ts-fsrs` + IndexedDB/Dexie + respaldo JSON en español.
4. **Audio local offline (`F5-TTS-Russian`):** Ejecutado en NVIDIA RTX 4060 Ti; **202** MP3 cacheados en `public/audio/` (`~5.81 MiB`) + **4** voces abiertas en `scripts/tts/voices/` (`~1.13 MiB`) con licencias verificadas.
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
- **Documentación clone-ready, colaboración y seguridad:**
  - `README.md` — Guía en español del repositorio (`~7.95 MiB` versionados frente a `~7.3 GiB` locales ignorados), inicio rápido offline (`npm install && npm run dev`), enlaces verificados a `openai/whisper-small`, `Misha24-10/F5-TTS_RUSSIAN`, PyTorch, FFmpeg y MiniMax, tabla de licencias de voces y enlace a políticas de colaboración/seguridad.
  - `CONTRIBUTING.md` y `SECURITY.md` — Política estricta **Solo Issues** (sin PRs externos) y canal privado vía **GitHub Security Advisories / Private vulnerability reporting**.
  - `.github/ISSUE_TEMPLATE/config.yml`, `bug_report.yml`, `suggestion.yml` — Formularios estructurados en español (`blank_issues_enabled: false`).
  - `.github/workflows/close-external-prs.yml` — Workflow endurecido (`pull_request_target`, sin `actions/checkout`, permiso mínimo `pull-requests: write`) que cierra y comenta PRs externos.
  - `scripts/tts/README.md` y `scripts/tts/requirements.txt` — Prerrequisitos (`Python 3.12`, `FFmpeg`, `PyTorch/torchaudio`), creación de `scripts/tts/.venv` y uso de `eval_pronunciation.py`.
  - `.gitignore` — Mantiene fuera del índice `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, `scripts/tts/.venv/`, `scripts/tts/models/`, `*.pyc`, `__pycache__/`, `.vite/`, `tsconfig.tsbuildinfo`, conservando `!.env.example`.
- **Hito 2 y núcleo MVP:** `vite.config.ts`, `server/tutorProxy.ts`, `src/lib/` (`text.ts`, `fsrs.ts`, `db.ts`, `metrics.ts`, `audio.ts` con `stopActiveAudio()` y `playbackToken`), `src/data/` (`cyrillic.ts`, `srsSeeds.ts`, `stories.ts`, `hvpt.ts`, `piDrills.ts`, `referenceCases.ts`) y rediseño accesible de `Phase0Lab.tsx`.
- **Ruso conversacional y pronunciación GPU:** `src/data/conversations.ts` (4 unidades, diálogo a 2 voces А́нна `female_studio` y Макси́м `male_studio`, bloques clave, constructor, escucha → responde y combinador libre de 20 frases), `src/components/ConversationalView.tsx`, `src/components/PronunciationRecorder.tsx`, `src/components/Icons.tsx`, `server/pronunciationProxy.ts`, `scripts/tts/eval_pronunciation.py` y endpoints `/api/pronunciation/health` y `/api/pronunciation` (límite 6 MB, rutas estrictas dentro de `public/audio/`).
- **Pipeline de audio `F5-TTS-Russian` (`scripts/tts/`):** `generate_samples.py` y `generate_corpus.py`, 4 voces en `scripts/tts/voices/voices_meta.json` (`primary` CC BY-NC 4.0, `secondary` CC0 1.0, `female_studio` y `male_studio` Public Domain) y `scripts/tts/corpus_manifest.json` (`199` entradas) respaldando **199** clips en `public/audio/corpus/` + **3** muestras en `public/audio/samples/` (**202 MP3** totales).
- **Rediseño UX/UI (Waves 1–4C):** `index.html`, `src/styles/app.css`, `src/App.tsx` y `src/components/` — paleta editorial claro/oscuro (`light-dark` + `@media`), separación de 3 roles visuales, `@container` para `TutorDrawer`, `popover="auto"` en `? Guía`, `Respuesta modelo` colapsada por defecto, selector JSON en español con `:focus-visible`, y móvil `390×844` con Turno 1 completo *above the fold* (`521.64..835.94 px`) sin desbordamiento horizontal.

---

## 4. Instantánea de verificación (tras las últimas ediciones)
- **Tests automatizados (`npm test`):** `tests/domain.test.ts` → **28/28 en verde** (`0` omitidos; incluye 20 tests base + 8 propiedades/regresiones `fast-check`).
- **Typecheck y build (`npm run build`):** `tsc -b && vite build` → **salida `0`** (`84` módulos transformados).
- **Higiene `.gitignore` (`git check-ignore`):** `.env`, `.env.local`, `scripts/tts/.venv`, `scripts/tts/models`, `node_modules` y `dist` verificados como ignorados; `git check-ignore .env.example` devuelve salida `1` (no ignorado).
- **Validación YAML (`PyYAML`):** `.github/ISSUE_TEMPLATE/config.yml`, `bug_report.yml`, `suggestion.yml` y `.github/workflows/close-external-prs.yml` validados sin tabulaciones y con esquema correcto.
- **Inventario en disco:** `public/audio/corpus/` = **199** MP3, `public/audio/samples/` = **3** MP3 (**202** totales), `scripts/tts/corpus_manifest.json` = **199** entradas, `scripts/tts/voices/voices_meta.json` = **4** voces.
- **Auditoría independiente en navegador integrado de Orca (`UX Wave 4` y `4C`, `http://localhost:5173/`):** `PASS` (`0 HIGH`, `0 MEDIUM`), 11 capturas comparadas en `1440×900` y `390×844`, `0` errores de consola y `0` fallos de red (`291` peticiones), más validación manual en vivo por el usuario ("todo en orden").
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
