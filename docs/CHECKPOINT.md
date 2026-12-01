# Checkpoint del proyecto `moray` (Escuela personalizada de ruso)

**Rama:** `Abysalex/feature-escuela-russo-cientifica`  
**Estado:** Fase de investigación completada + MVP web local-first funcionando y verificado + smoke test de audio local `F5-TTS-Russian` (3 muestras) completado.

---

## 1. Decisiones cerradas del usuario
- **Nivel inicial:** Cero absoluto (sin lectura de cirílico todavía) → arranque en **Fase 0**.
- **Ritmo diario:** 15–30 minutos/día (tope conservador de 5–8 tarjetas nuevas/día en FSRS).
- **Despliegue:** Local-first en PC (React + TypeScript + Vite + `ts-fsrs` + IndexedDB/Dexie + respaldo JSON).
- **Audio:** `F5-TTS-Russian` (`Misha24-10/F5-TTS_RUSSIAN`, marca `+` antes de vocal tónica) ejecutado offline en NVIDIA RTX 4060 Ti (16 GB VRAM) → MP3 cacheados en `public/audio/`.
- **Tutor / Corrector:** API de **MiniMax** (`MiniMax-M3.1-Flash` vía endpoint compatible con Anthropic Messages) a través del proxy local de Vite (`server/tutorProxy.ts`) leyendo `MINIMAX_API_KEY` desde `.env.local`.
- **Contenido e idioma UI:** Biblioteca curada A0–A1 validada en el repo; glosas únicamente en **español** + alertas de **falsos amigos**.

---

## 2. Investigación y auditoría (`docs/research/`)
- `docs/research/01-sla-science-and-pedagogy.md` — Estado del arte SLA recabado con `MiniMax-M3.1-Flash` vía `pi` + Exa MCP.
- `docs/research/02-russian-polyglot-and-resources.md` — Perfil y ecosistema técnico recabado con `MiniMax-M3.1-Flash` vía `pi` + Exa MCP *(contiene errores lingüísticos señalados en `03`; no usar como fuente normativa)*.
- **`docs/research/03-gemini-analysis-and-blueprint.md`** *(Fuente de verdad)* — Auditoría crítica por `gemini-4-neon-high`, corrección de errores de `01`/`02`, modelo pedagógico ES → Ruso y blueprint MVP.

---

## 3. MVP Web App implementado y verificado
- **Servidor y proxy seguro:** `vite.config.ts` + `server/tutorProxy.ts` (`/api/health`, `/api/tutor`).
- **Lógica de dominio (`src/lib/`):**
  - `text.ts` (toggle de acentos conservando `ё`, conversor `U+0301` → `+vocal`, cobertura léxica).
  - `fsrs.ts` (`ts-fsrs` v6.0.1 `DefaultScheduler` FSRS-7, intercalado por categoría, tope diario y aviso anti-deuda).
  - `db.ts` (Dexie v4 `moray_ru_v1` + exportación/importación JSON validada).
  - `metrics.ts` (lemas estables $\ge 21\text{ d}$ sobre TRKI A1 = 780, precisión PI sin pista posicional, PPM con comprensión $\ge 80\%$, balance 7 días de *Four Strands*).
  - `audio.ts` (reproducción local 0.85x/1x/1.15x + bucle, con respaldo explícito de Web Speech solo si falta el MP3).
- **Currículo curado (`src/data/`):** `cyrillic.ts`, `hvpt.ts`, `stories.ts` (5 historias A0→A1 con morfología por token), `piDrills.ts` (OVS/OV + aspecto + afectivos), `srsSeeds.ts`, `referenceCases.ts`.
- **UI accesible (`src/components/`, `src/styles/app.css`):** `TodayDashboard`, `Phase0Lab`, `ReaderView`, `SrsQueueView`, `PiTrainerView`, `MetricsView`, `TutorDrawer`, `ReferenceDialog` (`<dialog closedby="any">` + fallback).
- **Pruebas y verificación:**
  - `npm test` (`tests/domain.test.ts`): 11/11 tests en verde.
  - `npm run build` (`tsc -b && vite build`): salida 0 sin errores.
  - Verificado en navegador integrado de Orca (`http://localhost:5173/`): 0 errores en consola, recorrido interactivo y revisión visual tras corregir especificidad `:hover` y tipografía cirílica para `U+0301`.

---

## 4. Pipeline de audio local `F5-TTS-Russian` (`scripts/tts/`)
- Entorno Python 3.12 en `scripts/tts/.venv` (gitignoreado) con `torch==2.14.1+cu126` (`CUDA: True`), `f5-tts==1.2.0`, `ruaccent==1.6.0`, `pymorphy3==2.0.6`.
- Checkpoint cacheado en `scripts/tts/models/` (gitignoreado).
- Voz de referencia abierta inicial (`CC BY 2.0 FR`): `scripts/tts/voices/ref_primary.wav` (documentada en `scripts/tts/voices/SOURCES.md`).
- Muestras generadas (~1.3–1.9 s/frase en RTX 4060 Ti): `public/audio/samples/sample-01-akanye.mp3`, `sample-02-homograph.mp3`, `sample-03-ovs.mp3`.
- Manifiesto completo de 45 clips listo en `scripts/tts/corpus_manifest.json` para ejecutar con `scripts/tts/generate_corpus.py`.

---

## 5. Próximos pasos pendientes
1. Comparar 3–4 voces rusas distintas (femeninas y masculinas) si el usuario quiere elegir otra voz antes de lanzar `generate_corpus.py`.
2. Copiar `.env.example` → `.env.local` y añadir `MINIMAX_API_KEY` para activar el Tutor en vivo.
3. Destilar este flujo de trabajo en una skill reutilizable (siguiendo `workflow-skill-creator`).
