# Checkpoint del proyecto `moray` — 2026-12-06

- **Repositorio / Workspace:** `moray` (`C:\Users\Abraham\orca\workspaces\learn-russian\moray`)
- **Rama:** `Abysalex/feature-escuela-russo-cientifica`
- **Commit base:** `35c2552` *(este checkpoint consolida en un commit local limpio el Hito 2 + Ruso conversacional + Evaluación GPU Whisper + Rediseño UX/UI Waves 1–4C)*
- **Fuente de verdad:** [`docs/research/03-gemini-analysis-and-blueprint.md`](docs/research/03-gemini-analysis-and-blueprint.md) *(aviso expreso: `01` y `02` contienen errores corregidos en `03` y no deben usarse como fuente normativa)*

---

## 1. Decisiones cerradas del usuario
1. **Nivel inicial y enfoque:** Cero absoluto; arranque en Fase 0 + Ruso conversacional con modo `Lectura fácil`.
2. **Ritmo diario:** 15–30 min/día (tope conservador de tarjetas nuevas/día en FSRS).
3. **Arquitectura local-first:** React + TypeScript + Vite + `ts-fsrs` + IndexedDB/Dexie + respaldo JSON en español.
4. **Audio local offline (`F5-TTS-Russian`):** Ejecutado en NVIDIA RTX 4060 Ti; **202** MP3 cacheados en `public/audio/` + **4** voces abiertas con licencias verificadas.
5. **Evaluación de pronunciación local en GPU:** `openai/whisper-small` vía `/api/pronunciation` (`server/pronunciationProxy.ts` + `scripts/tts/eval_pronunciation.py`).
6. **Tutor y secretos:** `MiniMax-M3.1-Flash` vía `server/tutorProxy.ts` leyendo `MINIMAX_API_KEY` desde `.env.local` (gitignoreado junto a `dist/`, `node_modules/`, `scripts/tts/.venv/`, `scripts/tts/models/`, `__pycache__/` y `tsconfig.tsbuildinfo`).
7. **Idioma y guardrails:** Contenido e interfaz únicamente en **español** + alertas de falsos amigos.

---

## 2. Investigación y diseño (`docs/research/`, `docs/design/`)
- `docs/research/01-sla-science-and-pedagogy.md` y `docs/research/02-russian-polyglot-and-resources.md` *(no normativos; errores corregidos en `03`)*.
- **`docs/research/03-gemini-analysis-and-blueprint.md`** *(fuente de verdad normativa)*.
- `docs/research/04-voice-catalog-and-a1-expansion.md` — Catálogo de voces LibriVox/RuLS, corrección de licencias Tatoeba y pack A1 propuesto.
- `docs/research/05-conversational-russian-curriculum.md` — Currículo de 4 unidades conversacionales + combinador libre de 20 frases + 108 clips.
- `docs/design/06-ux-ui-redesign-plan.md` — Plan integral UX/UI editorial claro/oscuro redactado a partir de 10 capturas reales.

---

## 3. Artefactos implementados y arquitectura
- **Hito 2 y núcleo MVP:** `vite.config.ts`, `server/tutorProxy.ts`, `src/lib/` (`text.ts`, `fsrs.ts`, `db.ts`, `metrics.ts`, `audio.ts` con `stopActiveAudio()` y `playbackToken`), `src/data/` (`cyrillic.ts` con `CYRILLIC_WORD_AUDIO_MAP` y prerequisitos, `srsSeeds.ts` con `seed-listen-1`, `stories.ts` con `wordCount` real, `hvpt.ts`, `piDrills.ts`, `referenceCases.ts`) y rediseño accesible de `Phase0Lab.tsx`.
- **Ruso conversacional y pronunciación GPU:** `src/data/conversations.ts` (4 unidades, diálogo a 2 voces А́нна `female_studio` y Макси́м `male_studio`, bloques clave, constructor, escucha → responde y combinador libre de 20 frases), `src/components/ConversationalView.tsx`, `src/components/PronunciationRecorder.tsx`, `src/components/Icons.tsx`, `server/pronunciationProxy.ts`, `scripts/tts/eval_pronunciation.py` y endpoints `/api/pronunciation/health` y `/api/pronunciation` (límite 6 MB, rutas estrictas dentro de `public/audio`).
- **Pipeline de audio `F5-TTS-Russian` (`scripts/tts/`):** `generate_samples.py` y `generate_corpus.py` (`estimate_gen_sec`, normalización RMS vocal, reintentos QA `synthesize_with_qa`), 4 voces en `scripts/tts/voices/voices_meta.json` (`primary` CC BY-NC 4.0, `secondary` CC0 1.0, `female_studio` y `male_studio` Public Domain) y `scripts/tts/corpus_manifest.json` (`199` entradas) respaldando **199** clips en `public/audio/corpus/` + **3** muestras en `public/audio/samples/` (**202 MP3** totales).
- **Rediseño UX/UI (Waves 1–4C):** `index.html`, `src/styles/app.css`, `src/App.tsx` y `src/components/` — paleta editorial claro/oscuro (`light-dark` + `@media`), separación de 3 roles visuales (pestañas `::after`, selección suave `--accent-soft` con contraste `6.91:1` / `9.46:1`, CTA único), `@container` para `TutorDrawer`, `popover="auto"` en `? Guía`, `Respuesta modelo` colapsada por defecto, selector JSON en español con `:focus-visible`, y móvil `390×844` con Turno 1 completo *above the fold* (`521.64..835.94 px`) sin desbordamiento horizontal.

---

## 4. Instantánea de verificación (tras las últimas ediciones)
- **Tests automatizados (`npm test`):** `tests/domain.test.ts` → **20/20 en verde** (`534ms` total, `28ms` ejecución de tests).
- **Typecheck y build (`npm run build`):** `tsc -b && vite build` → **salida `0`** (`84` módulos transformados, `dist/assets/index-DqwdPi4O.css` `19.25 kB`, `dist/assets/index-DSw919SH.js` `567.47 kB`, `782ms`).
- **Inventario en disco e higiene Git:** `public/audio/corpus/` = **199** MP3, `public/audio/samples/` = **3** MP3 (**202** totales), `scripts/tts/corpus_manifest.json` = **199** entradas, `scripts/tts/voices/voices_meta.json` = **4** voces; `git status --ignored --short` confirma `.env.local`, `dist/`, `node_modules/`, `scripts/tts/.venv/`, `scripts/tts/models/`, `__pycache__/` y `tsconfig.tsbuildinfo` fuera del índice.
- **Auditoría independiente en navegador integrado de Orca (`UX Wave 4` y `4C`, `http://localhost:5173/`):** `PASS` (`0 HIGH`, `0 MEDIUM`), 11 capturas comparadas en `1440×900` y `390×844`, `0` errores de consola y `0` fallos de red (`291` peticiones), más validación manual en vivo por el usuario ("todo en orden").
- **Deuda menor no bloqueante:** orden CSS de `.row-wrap` (`.hide-sm` en leyenda de hablantes móvil) dejado sin cambio extra al quedar Turno 1 íntegro dentro de `844 px`.

---

## 5. Equipo Orca y próximos pasos pendientes
- **Equipo multi-agente en Run `run_b68cec57c4ec`:** Orquestador (`gemini-4-neon-high`), Ejecutor (`antigravity` / `gemini-4-hydrogen-high`), Auditor independiente solo lectura (`antigravity` / `gemini-4-hydrogen-high`), Experto UX/UI (`antigravity` / `gemini-4-hydrogen-high`) e Investigador (`pi` / `minimax/MiniMax-M3.1-Flash`).
- **Próximos pasos opcionales:**
  - [ ] Configurar `MINIMAX_API_KEY` en `.env.local` si falta para usar el Tutor en vivo.
  - [ ] Expandir contenido A1 (ej. implementar el pack `story-06..08` / drills de `docs/research/04-voice-catalog-and-a1-expansion.md`).
  - [ ] Añadir más unidades conversacionales según uso real del usuario.

---

## 6. Cómo retomar contexto en Orca
- **En este chat (con confirmación visible):** empezar el próximo mensaje con `/compact Mantén las decisiones cerradas de docs/CHECKPOINT.md y continúa con <siguiente tarea>.` *(evitar `/compact` vacío)*.
- **En un chat nuevo sin contexto acumulado:**
  ```bash
  orca agent launch --agent antigravity --prompt "Lee docs/CHECKPOINT.md y continúa desde los próximos pasos pendientes." --json
  ```
