# 08 — Auditoría de rendimiento: webapp React/Vite y pipeline de pronunciación

**Documento de investigación técnica · Proyecto "moray"**
**Rol:** Investigador (Track 2) · `pi` / `minimax/MiniMax-M4` (`--effort xhigh`)
**Workspace:** `C:\Users\Abraham\orca\workspaces\learn-russian\moray` · rama `Abysalex/feature-escuela-russo-cientifica` · HEAD `5bd679d`
**Alcance:** frontend React/Vite, persistencia Dexie/IndexedDB, carga de datos estáticos y audio, proxies Node del dev server y worker Python de evaluación de pronunciación.
**Regla de evidencia:** toda cifra de este documento procede de una medición ejecutada en este workspace o de una cita `archivo:línea` abierta y leída. Lo no medido se declara explícitamente en `## Declared Limits`.
**Disciplina:** `ponytail` — se prioriza el diff mínimo que resuelve el problema; se documenta explícitamente lo que **no** conviene construir.

---

## 0. Entorno y método de medición

| Elemento | Valor verificado |
|---|---|
| Host | Windows 11, Node `v26.14.0`, npm `12.2.3`, Python `3.12.13` (`scripts/tts/.venv`) |
| GPU | NVIDIA RTX 4060 Ti, `16380 MiB` (`~3.4–3.6 GiB` ocupados por otros procesos durante la auditoría) |
| Build de referencia | `npx vite build --sourcemap --outDir <tmp> --emptyOutDir` → **85 módulos**, `index-*.js` **577 602 B = 564.0 KiB** (gzip `174.02 kB`), CSS `19 834 B` (`19.4 KiB`, gzip `4.60 kB`) |
| Chunks lazy | `fsrs-3` `3.84 kB`, `fsrs-4` `3.89 kB`, `fsrs-4dot5` `4.03 kB`, `fsrs-5` `4.55 kB`, `fsrs-7` `6.71 kB` |
| Tests | `npx vitest run` → **33/33 verde**, duración `1.54 s` (el caso C2 de recuperación de worker obsoleto consume `916 ms`) |
| Dev server | activo en `http://localhost:5173/` durante la auditoría (`/api/pronunciation/health` → `ready:true`) |

**Herramientas de medición usadas (scripts temporales fuera del repo, en `%TEMP%\morayaudit`, sin tocar el árbol de trabajo):**

1. **Atribución de bytes del bundle** — decodificador VLQ propio sobre `index-*.js.map` (los `sources` del mapa se suman por span de columna generada). Resultado: 561 896 B atribuidos de 577 602 B.
2. **Coste de compilación V8** — `vm.SourceTextModule` sobre el bundle minificado (5 ejecuciones).
3. **Latencia real del worker** — `subprocess.Popen(eval_pronunciation.py --server)` + peticiones JSON por stdin/stdout, midiendo `spawn → primera respuesta` y peticiones calientes; RSS del árbol de procesos con `psutil`.
4. **Micro-benchmarks de audio** — `decode_to_wav16k`, `measure_speech_activity`, `extract_mfcc_features`, `librosa.sequence.dtw` y `compute_acoustic_metrics` sobre clips reales de `public/audio/corpus/`.
5. **Latencia HTTP loopback** — `curl` contra el dev server para MP3 y `/api/pronunciation/health`.

---

## 1. Resumen ejecutivo

La aplicación es **local-first y se sirve en `localhost`** (`README.md`: `npm install && npm run dev`; `package.json` solo expone `dev/build/preview/test`; `.github/workflows/` contiene únicamente `close-external-prs.yml`, sin pipeline de despliegue). Eso cambia radicalmente el ROI: el coste de red y de caché de bundle es prácticamente nulo, mientras que **el único recurso realmente escaso es la RAM/VRAM que el worker de pronunciación retiene mientras Vite está abierto**.

### Top 5 cuellos de botella (con ahorro medido)

| # | Cuello de botella | Evidencia | Ahorro medido / esperado |
|---|---|---|---|
| **1** | **El worker Python de pronunciación nunca se apaga por inactividad.** `ensureWorker()` (`server/pronunciationProxy.ts:255-313`) lo deja vivo hasta `shutdownPronunciationWorker()` (`server/pronunciationProxy.ts:251-253`), que solo se invoca al cerrar `httpServer` (`vite.config.ts:15-17`). No existe ningún temporizador de inactividad (grep de `idle|TTL|setTimeout` en `server/*.ts` → solo el `forceKillTimer` de 2 s y el timeout por petición). | Medición propia: árbol de procesos del worker = **2148.5 MiB RSS** tras la primera evaluación; **2136 MiB** estable tras 8 peticiones calientes, 15 s de inactividad y 30 peticiones adicionales (plano, sin fuga). VRAM: **477.8 MiB** asignados / 498.0 MiB reservados, pico **547.6 MiB**. | **~2.14 GiB de RAM y ~0.48 GiB de VRAM** liberados tras un TTL de inactividad. Coste: la siguiente evaluación paga el arranque en frío medido en **8.22–8.45 s**. Diff estimado: ~15 líneas reutilizando `resetWorker`/`shutdownPronunciationWorker`. |
| **2** | **Cada intento de pronunciación vuelve a decodificar y reprocesar el MP3 objetivo inmutable.** `compute_acoustic_metrics()` (`scripts/tts/eval_pronunciation.py:92-140`) llama en cada petición a `decode_to_wav16k(target_audio_path, …)` (`:99`, subproceso `ffmpeg`), `measure_speech_activity` (`:100`) y `extract_mfcc_features` (`:105`) sobre un fichero que nunca cambia. No hay ninguna caché en el módulo. | `compute_acoustic_metrics` medido en **33.5 ms/llamada**; de ellos, `ffmpeg` sobre el objetivo ≈ **25–49 ms** (`decode_to_wav16k` aislado: 49.2 ms), `measure_speech_activity` 0.2 ms, MFCC 4.4 ms, DTW 0.3 ms. | **~30 ms de ~213 ms** por intento caliente (≈ **14 %**). Alternativa sin caché: `soundfile` (libsndfile 1.2.2) lee el MP3 directamente en **5.7 ms** a 24 kHz, frente a 49 ms del subproceso `ffmpeg`. |
| **3** | **Arranque en frío del worker = 8.2–8.5 s, de los cuales ~1.1 s son JIT de numba dentro de la primera petición.** `main()` construye `WhisperEvaluator()` de forma ansiosa (`eval_pronunciation.py:351`) antes de leer stdin. | Desglose medido: `import torch` 1.43 s + `import transformers` 2.97 s + carga del modelo 2.44 s + primera llamada a `librosa.effects.trim` **0.503 s** / `librosa.feature.mfcc` **0.501 s** / `dtw` **0.111 s** (segundas llamadas: 0.1 ms / 1.9 ms / 0.5 ms) + primer `generate` 0.493 s frente a 0.143–0.172 s estable. `import librosa` solo cuesta 3 ms (lazy loader), el coste real se paga en el primer uso. | Un `warmup()` en el arranque mueve ~1.1 s fuera de la primera petición del usuario; ejecutado en un hilo de fondo durante la carga del modelo, la primera evaluación bajaría de ~8.2 s a **~7.1 s** (≈13 %). Riesgo de contención de GIL con numba → ROI medio, no alto. |
| **4** | **El entorno Python mezcla dependencias de autoría (TTS) con las de ejecución (evaluación).** `scripts/tts/requirements.txt` declara `f5-tts`, `transformers`, `librosa`, `soundfile`, `huggingface-hub`, `numpy`, `accelerate`; el `.venv` real tiene **151 paquetes** (`5.2 GB` en disco). | `du -sm` por paquete: `torch` 4051 MB (necesario), y **~0.60 GiB** de extras solo de autoría (`bitsandbytes` 118, `gradio` 78, `pyarrow` 87, `wandb` 57, `pandas` 49, `onnxruntime` 49, `scikit-learn` 29, `matplotlib` 28, `botocore` 27, `torchcodec` 26, `pymorphy3_dicts_ru` 16, `torchaudio` 9, …). Además `scripts/tts/models/F5TTS_v1_Base_v2/model_last_inference.safetensors` = **1286 MB**, solo necesario para regenerar MP3. | Separar `requirements-eval.txt` (runtime) de `requirements-tts.txt` (autoría) permite **~0.60 GiB** menos de wheels y **1.26 GiB** menos de modelos si no se regenera audio. Hallazgo adicional: `low_cpu_mem_usage=True` (`eval_pronunciation.py:261`) **es código muerto** en `transformers 5.24.1` (`modeling_utils.py:4179-4181`: *"Not used anymore -- remove them from the kwargs"*), por lo que `accelerate` **no** es requisito del camino de evaluación. |
| **5** | **El bundle es un único chunk de 564.0 KiB sin ninguna granularidad.** `vite.config.ts` no tiene sección `build` (grep `build|chunk` → 0 coincidencias), y en `src/` **no existe ni un `React.lazy` ni un `import()` dinámico** (grep verificado): `App.tsx:27-35` importa las 8 vistas de forma ansiosa y `App.tsx:4` arrastra `SRS_SEED_CARDS`. | Atribución por source map: `react-dom-client` 201.3 KiB, `dexie` 98.2 KiB (+1.4), `conversations.ts` 45.9, `stories.ts` 21.9, `ConversationalView.tsx` 17.8, `cyrillic.ts` 13.9, `ts-fsrs` middlewares 10.3, `srs-kit scheduler` 10.3, `Phase0Lab` 9.8, `PronunciationRecorder` 8.4, `ReaderView` 8.2, `react` 8.0, `App` 8.0 … Compilación V8 del bundle completo: **7.3–7.8 ms**. | Con `React.lazy` + `Suspense` para las vistas de gramática se aplazan **~88 KiB** en bruto (~27 kB gzip, ≈15 %), pero el ahorro de compilación es de **~1.5 ms** y la red es loopback (`1.0–1.6 ms` por MP3 de 67 KB). **ROI bajo mientras la app sea local**; solo justifica si algún día se despliega. |

### Correcciones a las hipótesis del encargo (importantes antes de optimizar)

| Hipótesis del encargo | Resultado verificado |
|---|---|
| «El worker retiene `1–3 GiB` de VRAM» | **Falso para `whisper-small` en fp16**: medido **477.8 MiB** asignados / 547.6 MiB de pico. El coste real está en **RAM del proceso (2.14 GiB)**, no en VRAM. |
| «`reloadAll()` se ejecuta en cada repaso y provoca cascadas» | **Falso**: `reloadAll` tiene exactamente **2** puntos de llamada (`App.tsx:102` en el montaje inicial y `App.tsx:502` como `onBackupImported`). Los repasos, el minado, el registro de strands y los cambios de ajustes usan `setState` quirúrgico (`App.tsx:126-243`). No hay cascadas que arreglar. |
| «Los 276 MP3 (`6.90 MiB`) son un problema de peso» | **No**: `7 214 448 B` = **6.88 MiB**, 276 ficheros, **276 `audioUrl` distintos referenciados y 0 ficheros ausentes** (verificado recorriendo todos los datasets). Servidos en loopback en 1.0–1.6 ms. |
| «Los chunks `fsrs-*` son locales» | Son los módulos de parámetros **FSRS-3/4/4.5/5/7** que `ts-fsrs` carga con `import()` dinámico (verificado en el bundle: `import("./fsrs-3-…js")`). Los parámetros de **FSRS-6 sí están en el chunk principal** (5.4 KiB). No hay nada que hacer. |
| «`computeRealMetrics` / `useMemo` / `useCallback` son un riesgo de jank» | A la escala actual los datos son diminutos: **10** tarjetas semilla, **16** frases de historia (**115** tokens), **24** turnos de diálogo, **24** chunks, **16** retos, **12** intercambios, **11** drills PI, **11** ensayos HVPT. `computeRealMetrics` es O(n) sobre unos pocos cientos de registros (≈1 ms). No hay jank que atribuir a React/Dexie. |

---

## 2. Deep-dive por capas

### Capa 1 — Bundle de Vite y splitting de datos

**Estructura verificada.** `src/App.tsx:27-35` importa de forma ansiosa `MetricsView`, `ConversationalView`, `Phase0Lab`, `PiTrainerView`, `ReaderView`, `ReferenceDialog`, `SrsQueueView`, `TodayDashboard` y `TutorDrawer`; `App.tsx:4` importa `SRS_SEED_CARDS`; `src/lib/db.ts:13` y `src/lib/fsrs.ts:1` arrastran `ts-fsrs` y `dexie` al arranque. Ningún módulo de `src/` usa `React.lazy` ni `import()` dinámico (grep en `src/`, `server/`, `tests/` → 0 resultados). Cada dataset se importa desde un único punto:

| Dataset | Tamaño en `src/` | Importado en | ¿Necesario en el primer render? |
|---|---|---|---|
| `src/data/conversations.ts` | 75 685 B | `ConversationalView.tsx:2-6` | **Sí** (vista por defecto `topSection='conversational'`) |
| `src/data/stories.ts` | 30 869 B | `ReaderView.tsx:2` | No (solo `grammar/reader`) |
| `src/data/cyrillic.ts` | 19 726 B | `Phase0Lab.tsx:2` | No |
| `src/data/hvpt.ts` | 8 155 B | `Phase0Lab.tsx:3` + `TodayDashboard.tsx:1` | Parcial (`F5_VOICE_SAMPLES` en Hoy) |
| `src/data/piDrills.ts` | 7 109 B | `PiTrainerView.tsx:2` | No |
| `src/data/srsSeeds.ts` | 5 658 B | `App.tsx:4` | Sí (semilla inicial) |
| `src/data/referenceCases.ts` | 3 902 B | `ReferenceDialog.tsx:2` | No (diálogo cerrado) |

**Atribución medida del chunk principal (564.0 KiB, 561 896 B atribuidos):**

| Origen | KiB | % del chunk |
|---|---:|---:|
| `node_modules/react-dom/cjs/react-dom-client.production.js` | 201.3 | 35.8 % |
| `node_modules/dexie/dist/dexie.js` (+ `import-wrapper.mjs` 1.4) | 99.6 | 17.7 % |
| `src/data/conversations.ts` | 45.9 | 8.2 % |
| `src/data/stories.ts` | 21.9 | 3.9 % |
| `src/components/ConversationalView.tsx` | 17.8 | 3.2 % |
| `src/data/cyrillic.ts` | 13.9 | 2.5 % |
| `ts-fsrs` middlewares + `srs-kit` scheduler + `fsrs-6` + `schema` + `index` + `chrono` + `middleware` + `state` | 34.6 | 6.1 % |
| `src/components/Phase0Lab.tsx` | 9.8 | 1.7 % |
| `src/components/PronunciationRecorder.tsx` | 8.4 | 1.5 % |
| `src/components/ReaderView.tsx` | 8.2 | 1.5 % |
| `react` + `scheduler` + `react-dom` (resto) | 15.3 | 2.7 % |
| `src/App.tsx` | 8.0 | 1.4 % |
| `src/lib/db.ts` | 6.3 | 1.1 % |
| `src/components/ReferenceDialog.tsx` | 6.3 | 1.1 % |
| `src/data/hvpt.ts` | 6.1 | 1.1 % |
| `src/data/piDrills.ts` | 5.2 | 0.9 % |
| `src/components/TodayDashboard.tsx` | 4.7 | 0.8 % |
| `src/components/MetricsView.tsx` | 4.6 | 0.8 % |
| `src/data/srsSeeds.ts` | 4.2 | 0.7 % |
| `src/components/SrsQueueView.tsx` | 3.8 | 0.7 % |
| `src/components/TutorDrawer.tsx` / `PiTrainerView.tsx` / `Icons.tsx` | 7.4 | 1.3 % |
| `src/lib/{fsrs,audio,metrics,mic,text}.ts` + `main.tsx` | 9.8 | 1.7 % |

**Lectura `ponytail`:** el 53 % del chunk (`react-dom` + `dexie`) es irreducible en el arranque (`reloadAll` necesita Dexie y React necesita `react-dom`). El 15.6 % aplazable (vistas de gramática + sus datasets ≈ 88 KiB) se sirve en loopback y cuesta **~1.5 ms** de compilación V8 (7.6 ms el bundle completo medido con `vm.SourceTextModule`). El aviso `Some chunks are larger than 500 kB` que emite Vite es cosmético para una app local.

**Coste de parseo real medido:** compilación V8 del bundle completo = **7.3–7.8 ms** (5 ejecuciones, Node 26). No se midió la ejecución del módulo de nivel superior (requiere DOM); ver `## Declared Limits`.

**Oportunidades concretas (para el día en que se despliegue):**

```ts
// vite.config.ts — hoy no existe sección `build`
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['react', 'react-dom', 'dexie', 'ts-fsrs'],
      },
    },
  },
}
```
Con `manualChunks`, `vendor` (≈335 KiB) queda cacheado de forma independiente de `src/` (≈230 KiB): cada edición de contenido deja de invalidar el 60 % del payload.

```tsx
// App.tsx — solo si se despliega; hoy no compensa en localhost
const ReaderView = lazy(() => import('./components/ReaderView'));
const Phase0Lab = lazy(() => import('./components/Phase0Lab'));
const PiTrainerView = lazy(() => import('./components/PiTrainerView'));
const MetricsView = lazy(() => import('./components/MetricsView'));
const SrsQueueView = lazy(() => import('./components/SrsQueueView'));
const ReferenceDialog = lazy(() => import('./components/ReferenceDialog'));
// <Suspense fallback={…}> alrededor del bloque de gramática
```
Aplaza `stories.ts` 21.9 + `cyrillic.ts` 13.9 + `hvpt.ts` 6.1 + `piDrills.ts` 5.2 + `referenceCases.ts` 2.7 + componentes 36.2 ≈ **88 KiB** brutos (~27 kB gzip). **No** conviene aplazar `ConversationalView` ni `conversations.ts`: son la vista por defecto.

---

### Capa 2 — Runtime de React y Dexie/IndexedDB

**`reloadAll()` (`src/App.tsx:73-101`).** Se ejecuta en **dos** casos únicamente: montaje inicial (`App.tsx:102`) e importación de respaldo (`App.tsx:502`). Hace `ensureSeeded(SRS_SEED_CARDS)` (`db.ts:91-106`, que solo escribe si `db.srsCards.count() === 0`) y luego **8 lecturas completas** en paralelo (`db.settings.get` + 7 × `toArray()`: `lemmaStates`, `srsCards`, `revlogs`, `piResults`, `hvptResults`, `strandLogs`, `fluencyResults`). Con 10 tarjetas semilla y decenas de registros, esto es irrelevante; con 5 años de historial (≈5 000 revlogs, ≈10 000 strandLogs) seguiría siendo <50 ms.

**Actualizaciones de estado.** Todas las mutaciones son quirúrgicas y **no** recargan la base de datos: `handleReviewCard` (`App.tsx:177-202`) usa `db.transaction('rw', …)` y luego `setSrsCards(prev => prev.map(…))` + `setRevlogs(prev => […prev, revlog])`; `logStrand`, `handleSetLemmaStatus`, `handleMineSentence`, `handleRecordPi`, `handleRecordHvpt` y `handleRecordFluency` siguen el mismo patrón (`App.tsx:127-175`, `204-243`). **No hay trabajo que hacer aquí.**

**Recálculo de métricas.** `metricsSummary` (`App.tsx:246-268`) llama a `computeRealMetrics` (`src/lib/metrics.ts:58-179`) en cada cambio de cualquiera de las 7 entradas. `computeRealMetrics` es O(n) con 6 pasadas simples (`metrics.ts:64`, `:80`, `:113`, `:138`). A escala actual ≈1 ms. Se calcula **aunque `MetricsView` no esté montado** (`App.tsx:481` solo lo pinta en `grammarSection === 'metrics'`), pero el ahorro de moverlo dentro de la vista es despreciable.

**Ordenación y filtrado por componente:**

| Componente | Coste | Veredicto |
|---|---|---|
| `SrsQueueView.tsx:79-84` → `selectDailyQueue` (`fsrs.ts:155-180`) | `filter` + `sort` O(n log n) + `interleaveByCategory` **O(n²)** (`fsrs.ts:141-153`: `findIndex` + `splice` por salida) | Irrelevante con 10–800 tarjetas (≤0.6 M operaciones); **acantilado real a partir de ~10 000 tarjetas** (≈100 M operaciones, cientos de ms). Documentar, no arreglar ahora. |
| `SrsQueueView.tsx:53-70` | Temporizador que reprograma `nowMs` cuando la tarjeta más próxima vence dentro de 1 h | Correcto y barato; el `useMemo` de `previews` (`SrsQueueView.tsx:86-89`) recalcula 4 previsualizaciones FSRS solo al cambiar la tarjeta activa. |
| `ReaderView.tsx:51-58` | `allTokens` = `flatMap` de las frases de la historia (máx. **30 tokens** por historia) + `computeCoverage` (`text.ts:53-90`) memoizado por `[allTokens, lemmaStates]` | Despreciable. `normalizeLemma` (regex) por token en render (`ReaderView.tsx:222-231`) = 30 llamadas. |
| `ConversationalView.tsx:117-129` | `deterministicShuffle` memoizado por reto (máx. **7 fichas**) | Despreciable. |
| `ConversationalView.tsx:130-137` | `dialogueSpeakers` memoizado por unidad | Despreciable. |
| `Phase0Lab.tsx:78-83` | `filteredTrials` filtra 11 ensayos en cada render (sin memo) | Despreciable. |
| `PiTrainerView.tsx:31-32` | Filtra 11 drills en cada render | Despreciable. |

**DOM y montaje.** `ConversationalView` renderiza **los 4 paneles de pestaña siempre** (atributo `hidden`, sin desmontaje: `ConversationalView.tsx:494`, `:632`, `:727`, `:888`), es decir ~6 turnos + 6 chunks + constructor + escucha de la unidad activa. `ReferenceDialog` también está siempre montado (`App.tsx:496`), con su `<dialog>` cerrado y la tabla de 6 casos dentro. Volumen total: unos pocos cientos de nodos. Sin impacto medible.

**Petición de salud repetida.** Cada `PronunciationRecorder` montado hace `fetch('/api/pronunciation/health')` en su `useEffect` de montaje (`PronunciationRecorder.tsx:105-115`). En la vista conversacional hay **al menos un grabador siempre montado** (panel «Escucha → Responde», `ConversationalView.tsx:945-954`) más el del combinador, y uno más por cada turno/chunk que se abra. El endpoint es barato (`fs.existsSync` + `readdirSync` + `checkFfmpegAvailable` cacheado, `pronunciationProxy.ts:367-409`), pero es trabajo repetido evitable con un contexto o un singleton de módulo.

---

### Capa 3 — Audio del navegador y micrófono

**Reproducción (`src/lib/audio.ts`).** `playRussianClip` (`:31-87`) y `playRussianClipAndWait` (`:89-190`) crean `new Audio(url)` en **cada** reproducción (`:41`, `:98`) y nunca reutilizan el elemento. Con `stopActiveAudio()` (`:14-28`) se pausa y se descarta el anterior, y el `playbackToken` evita resoluciones obsoletas.

Medición en loopback: `GET /audio/corpus/conv-u1-d1.mp3` (67 244 B) → **1.0–1.6 ms** totales (TTFB 0.8–1.3 ms). La caché HTTP del navegador hace que las repeticiones no vuelvan a descargar. **Conclusión: no hay cuello de botella de red ni de decodificación que justifique pooling, precarga o Service Worker.**

**Reproducción secuencial del diálogo.** `handlePlayFullDialogue` (`ConversationalView.tsx:205-221`) reproduce turno a turno con `playRussianClipAndWait` y una **pausa pedagógica intencional de 350 ms** (`:218`). No hay precarga del siguiente clip, por lo que el hueco real es `350 ms + latencia de fetch/decodificación (~2–5 ms en loopback)`. Precargar la línea siguiente recortaría ~2–5 ms de un hueco de 350 ms: **ROI nulo**.

**Fallback WebSpeech.** `window.speechSynthesis.getVoices()` se invoca en cada reproducción (`audio.ts:68`, `:161`). En Chrome devuelve `[]` hasta que se dispara `voiceschanged`; el código lo tolera (`voices.length === 0` → habla igualmente con `lang='ru-RU'`). Es un problema de **calidad/robustez**, no de rendimiento.

**Micrófono cálido (`src/lib/mic.ts`).** `DEFAULT_MIC_IDLE_MS = 45_000` (`mic.ts:10`) mantiene el `MediaStream` abierto 45 s tras la última grabación para que el botón «Grabar mi voz» responda al instante; `releaseMicLease` (`:97-108`) arranca el temporizador solo cuando `inUseCount` llega a 0 y `releaseWarmMicStream` (`:110-118`) corta las pistas. El coste de mantener una captura mono sin DSP (`echoCancellation/noiseSuppression/autoGainControl: false`, `mic.ts:1-8`) durante 45 s es el hilo de captura del navegador: **despreciable y deliberado**. No reducir.

**Medidor y `AudioContext` (`PronunciationRecorder.tsx:166-205`).** `startMeter` crea un `AudioContext` + `AnalyserNode` (`fftSize=256`) y un bucle `requestAnimationFrame` que calcula RMS sobre 256 muestras; `stopMeter` (`:136-164`) cancela el RAF, desconecta nodos y cierra el contexto. El bucle solo existe mientras `recState === 'recording'`, por lo que **no hay coste en reposo**. Correcto tal como está.

**Asignaciones de `Blob` y base64.** `recorder.start(200)` (`:306`) acumula `BlobPart` cada 200 ms; `onstop` crea un `Blob` y un `URL.createObjectURL` (`:295-299`), revocando el anterior. `blobToBase64` (`:62-70`) trocea en bloques de 32 KiB. Para una grabación típica de 5 s en WebM/Opus (~20–40 KB) el coste es de microsegundos. El tope del servidor (`MAX_AUDIO_BYTES = 6 MiB`, `pronunciationProxy.ts:9`) está muy por encima del caso real.

**Re-codificar los 276 MP3: no.** 6.88 MiB en total, clip más grande 105 644 B, más pequeño 6 572 B, servidos en ~1 ms. Re-codificar exigiría el modelo F5-TTS de 1.26 GiB (o `ffmpeg` con pérdida de calidad), y el resultado no sería medible para el usuario. **Descartado explícitamente.**

---

### Capa 4 — Proxy Node y worker Python de pronunciación

#### 4.1 Ciclo de vida del worker (el hallazgo principal)

`server/pronunciationProxy.ts` mantiene un singleton `worker` (`:202-217`) con `proc`, `rl`, `stderrRl`, `warm`, `loading`, `pendingCount`, `queue` y `lineWaiters`. Flujo verificado:

1. `handlePronunciationRequest` (`:411-490`) valida el payload, resuelve la ruta segura del audio objetivo (`resolveSafeTargetAudioPath`, `:71-99`), comprueba `MAX_PENDING_QUEUE` (`:453`), escribe el audio del usuario en `os.tmpdir()` y llama a `sendWorkerRequest`.
2. `sendWorkerRequest` (`:316-365`) encadena las peticiones en `worker.queue` (**concurrencia 1**), elige `COLD_TIMEOUT_MS = 90_000` o `WARM_TIMEOUT_MS = 25_000` según `worker.warm` (`:323`), registra un `waiter` y escribe una línea JSON en `stdin`.
3. `ensureWorker` (`:255-313`) hace `spawn` de `scripts/tts/.venv/Scripts/python.exe` con `eval_pronunciation.py --server`, y los listeners de `stdout` marcan `worker.warm = true` y resuelven el primer `waiter`.
4. `resetWorker(err, expectedProc)` (`:219-249`) rechaza los waiters pendientes, cierra los `readline`, hace `stdin.end()` + `kill()` y un `SIGKILL` de seguridad a los 2 s. La guarda `if (expectedProc && worker.proc !== expectedProc) return;` evita matar un worker recién creado.
5. `shutdownPronunciationWorker()` (`:251-253`) solo se llama al cerrar `httpServer` (`vite.config.ts:15-17`).

**No existe ninguna ruta de apagado por inactividad** (grep de `idle|TTL|setTimeout` en `server/*.ts` → solo `forceKillTimer` en `:239` y el timeout por petición en `:332`).

**Mediciones del worker (propias, `psutil` + `subprocess`):**

| Métrica | Valor |
|---|---|
| Latencia `spawn → primera respuesta JSON` (frío) | **8.22 s** y **8.45 s** (dos ejecuciones independientes) |
| Latencia por petición caliente | 0.207–0.274 s (p50 ≈ **0.21–0.23 s**) |
| Petición tras 20 s de inactividad | 0.2246 s (sin degradación) |
| RSS del árbol de procesos tras la 1.ª evaluación | **2148.5 MiB** (proceso real 2143.3 MiB + launcher 5.2 MiB) |
| RSS tras 8 peticiones calientes | 2136.2 MiB |
| RSS tras 15 s de inactividad | 2136.2 MiB |
| RSS tras 30 peticiones adicionales (cada 6) | 2136.5 → 2136.6 → 2136.7 → 2136.7 → 2136.7 MiB (**plano, sin fuga**) |
| VRAM tras cargar el modelo | 477.8 MiB asignados / 498.0 MiB reservados (pico 547.6 MiB) |
| Apagado cerrando `stdin` | **0.58–0.67 s**, código de salida 0 |
| Apagado matando el launcher (`proc.kill()`) | el hijo real termina por EOF de tubería en <3 s; **no se observó huérfano** |

**Especificación propuesta del TTL de inactividad (diff mínimo, reutilizando lo existente):**

```ts
// server/pronunciationProxy.ts
const IDLE_TTL_MS = 10 * 60_000;           // 10 min: cubre una sesión de 15–30 min sin re-arrancar
let idleTimer: ReturnType<typeof setTimeout> | null = null;

function armIdleTimer(): void {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    idleTimer = null;
    // Nunca matar con trabajo en vuelo o en cola.
    if (!worker.proc || worker.pendingCount > 0 || worker.lineWaiters.length > 0) {
      armIdleTimer();                       // re-armar: hay una petición en curso
      return;
    }
    resetWorker(new Error('Evaluador detenido por inactividad.'), worker.proc);
  }, IDLE_TTL_MS);
  idleTimer.unref();
}
```

Puntos de enganche y carreras:

- Llamar a `armIdleTimer()` **al final** de cada `run` en `sendWorkerRequest` (`:316-365`), es decir cuando la petición se resuelve o falla, y también tras cada `resetWorker`. Así el TTL se mide desde la última actividad real.
- La guarda `resetWorker(err, expectedProc)` ya protege contra el caso «el TTL dispara mientras se ha creado un worker nuevo»: si `worker.proc !== expectedProc`, no hace nada.
- La comprobación `pendingCount > 0 || lineWaiters.length > 0` impide matar con la cola `worker.queue` no vacía; re-armar en lugar de `return` evita que un worker quede vivo para siempre si una petición se queda colgada.
- Tras el apagado, `worker.warm = false` (ya lo hace `resetWorker`), por lo que la siguiente petición usa `COLD_TIMEOUT_MS = 90_000` (`:323`) — muy holgado frente a los 8.45 s medidos — y `getPronunciationHealth()` (`:367-409`) vuelve a `ready:false` con el mensaje «se iniciará al evaluar la primera grabación».
- **La UI ya tolera un worker frío**: el botón «Evaluar mi pronunciación» solo se deshabilita si `pythonAvailable` o `ffmpegAvailable` son `false` (`PronunciationRecorder.tsx:488`), y el aviso de evaluación menciona explícitamente que «la primera evaluación puede tardar unos segundos» cuando `!health.ready` (`:511-520`). **No hace falta tocar el frontend para el TTL.**
- Detalle de UX a corregir junto con el TTL: el cliente guarda `health` en estado y lo marca `ready:true` tras una evaluación correcta (`PronunciationRecorder.tsx:397`). Tras un apagado por TTL ese estado queda obsoleto y el usuario verá «Evaluando…» durante ~8 s sin explicación. Basta con que la respuesta del servidor incluya `cold: true` (o con que el cliente vuelva a pedir `/api/pronunciation/health` antes de evaluar).
- En Windows el `python.exe` del venv es un **launcher** que crea un segundo proceso (medido: 2 PIDs, 5.2 MiB + 2143.3 MiB). `procToStop.kill()` mata el launcher y el hijo real sale por EOF de `stdin` (verificado). Si en el futuro `generate()` pudiera quedar colgado, la opción robusta sería `taskkill /PID <pid> /T /F`; hoy no es necesaria.

#### 4.2 Decodificación redundante del MP3 objetivo y MFCC

`compute_acoustic_metrics` (`eval_pronunciation.py:92-140`) se ejecuta en **cada** intento y repite sobre un fichero inmutable:

```
:98   target_wav = tmp_dir / "target_16k.wav"
:99   target_samples, sr = decode_to_wav16k(target_audio_path, target_wav)   # subproceso ffmpeg
:100  _, target_voiced_sec = measure_speech_activity(target_samples, sr)
:105  t_feats = extract_mfcc_features(target_samples, sr)                    # trim + MFCC + delta
:119  dist_mat, wp = librosa.sequence.dtw(X=u_feats, Y=t_feats, metric="cosine")
```

**Coste medido por llamada** (clip objetivo real de 4.79 s, `conv-u1-d2.mp3`):

| Paso | Coste |
|---|---|
| `decode_to_wav16k` (subproceso `ffmpeg` + `sf.read`) | **49.2 ms** (aislado) |
| `measure_speech_activity` | 0.2 ms |
| `extract_mfcc_features` (`librosa.effects.trim` + MFCC + delta) | 4.4 ms |
| `librosa.sequence.dtw` (matrices 24×148) | 0.3 ms |
| `compute_acoustic_metrics` completo | **33.5 ms** (media de 5 llamadas, `ffmpeg` ya caliente) |

**Caché LRU propuesta (clave `(path, mtime, size)`):** guarda `(target_samples, sr, target_voiced_sec, t_feats)` — no los `samples` completos, para no retener audio. Ahorro: **~30 ms de ~213 ms** por intento caliente (≈14 %), y mucho más en una sesión de práctica donde se repite la misma frase 3–5 veces seguidas. Diff: ~10 líneas, sin cambio de comportamiento (la clave incluye `mtime` y `size`, así que regenerar un MP3 invalida la entrada).

**Alternativa sin caché (cambio de decodificador):** `soundfile` con **libsndfile 1.2.2** lee MP3 directamente — medido **5.7 ms** para el mismo clip de 4.79 s a **24 kHz** nativo, frente a los 49 ms del subproceso `ffmpeg`. Requiere remuestrear a 16 kHz con `soxr` (ya instalado, `librosa.resample`), y cambia el decodificador (mpg123 en vez del de `ffmpeg`), lo que puede desplazar el `acousticScorePct` unas décimas. **Preferible la caché** salvo que se quiera eliminar el subproceso por completo.

#### 4.3 Inferencia de Whisper y decodificación de audio

| Aspecto | Estado verificado | Veredicto |
|---|---|---|
| Precisión | `self.dtype = torch.float16 if cuda else torch.float32` (`eval_pronunciation.py:254`), `model.to(device)` + `model.eval()` (`:263-264`) | Correcto: fp16 en GPU. |
| Gradientes | `with torch.no_grad():` (`:269`) | Correcto. `torch.inference_mode()` ahorraría un ~1 % no medible; **no cambiar**. |
| Decodificación | `generate(..., language="russian", task="transcribe")` sin `num_beams` (`:270-274`) → **greedy** (por defecto `num_beams=1`) | Ya es lo más barato posible. No añadir beam search ni `max_new_tokens` a ciegas. |
| Forma de entrada | `input_features` = **siempre `[1, 80, 3000]`** (medido) porque el extractor de Whisper rellena a 30 s | El coste del encoder es **constante** e independiente de la duración del clip; no se puede recortar sin trocear (chunking), que cambia la semántica. |
| Latencia de `generate` | 1.ª llamada **493 ms**; estable **143–172 ms** (p50 160.6 ms) | El sobrecoste de 330 ms es calentamiento de kernels CUDA. Un `warmup()` en el arranque lo mueve al arranque en frío, donde el usuario ya espera. |
| `use_cache` | Por defecto `True` | Correcto. |
| Decodificación del audio del usuario | `decode_to_wav16k(audio_path, user_wav)` (`:286`) = subproceso `ffmpeg` (~49 ms) | Necesario: la grabación es WebM/Opus y `soundfile` no lee WebM. No hay alternativa mejor. |
| Detección de voz | `measure_speech_activity` (`:59-72`) con umbral `peak*0.025` / `0.004` y `voiced_sec < 0.15` → `no_speech` (`:287-292`) | Correcto y barato (0.2 ms). |

**Coste de arranque en frío, desglosado (medido):** `import torch` 1.43 s + `import transformers` 2.97 s + carga del modelo 2.44 s + JIT de numba en la primera llamada (`trim` 0.503 s + `mfcc` 0.501 s + `dtw` 0.111 s ≈ 1.1 s) + primer `generate` 0.493 s + decodificación/evaluación real ~0.2 s ≈ **8.2–8.45 s** (medido de extremo a extremo). `import librosa` solo cuesta 3 ms gracias al `lazy_loader`; el coste real aparece en el primer uso, dentro de la primera petición del usuario.

#### 4.4 Empaquetado de Python (`scripts/tts/requirements.txt`)

`requirements.txt` declara 7 paquetes; el `.venv` real contiene **151 distribuciones** y ocupa **5.2 GB**.

**Necesario para el camino de evaluación** (`eval_pronunciation.py` importa `librosa`, `numpy`, `soundfile`, `torch` y `transformers`): `torch` (4051 MB), `transformers` (64 MB), `tokenizers`, `safetensors`, `huggingface_hub`, `librosa` (3 MB), `numba` (20 MB), `llvmlite` (116 MB), `scipy` (99 MB), `soundfile`, `soxr`, `numpy` (26 MB) + el binario `ffmpeg` en `PATH`.

**Solo de autoría (generación de MP3 con F5-TTS) — ~0.60 GiB de wheels:**

| Paquete | MB | Motivo |
|---|---:|---|
| `bitsandbytes` | 118 | cuantización, no usada por el evaluador |
| `pyarrow` | 87 | `datasets` |
| `gradio` + `gradio_client` | 79 | UI de `f5-tts` |
| `wandb` | 57 | logging de entrenamiento |
| `pandas` | 49 | `datasets` |
| `onnxruntime` | 49 | exportación ONNX |
| `scikit-learn` | 29 | evaluación de TTS |
| `matplotlib` | 28 | plots |
| `botocore` + `boto3` + `s3transfer` | 30 | `datasets`/S3 |
| `torchcodec` | 26 | decodificación de `torchaudio` |
| `pymorphy3_dicts_ru` + `pymorphy3` | 17 | estrés/acentuación rusa |
| `torchaudio` | 9 | pipeline de audio de `f5-tts` |
| `datasets`, `f5_tts`, `x_transformers`, `vocos`, `torchdiffeq`, `ema_pytorch`, `encodec`, `ruaccent`, `rjieba`, `pypinyin`, `fastapi`/`uvicorn`/`starlette`, `hydra`/`omegaconf`, `einops`/`einx`, … | ~60 | transitivas de `f5-tts`/`gradio` |

**Hallazgo adicional:** `low_cpu_mem_usage=True` en `eval_pronunciation.py:261` **no hace nada** en `transformers 5.24.1` (`scripts/tts/.venv/Lib/site-packages/transformers/modeling_utils.py:4179-4181`: `for name in ["mirror","_fast_init","low_cpu_mem_usage","from_tf","from_flax","offload_state_dict"]: _ = kwargs.pop(name, None)`). En consecuencia, **`accelerate` no es un requisito del camino de evaluación** (solo se importa de forma oportunista en `modeling_utils.py:140`). Es un argumento más para separar los requisitos.

**Modelos en disco (`scripts/tts/models`, 2.21 GB):** `F5TTS_v1_Base_v2/model_last_inference.safetensors` = **1286 MB** (solo autoría) + `F5TTS_v1_Base/vocab.txt` (14 KB) + `hf_cache/blobs` = **923 MB** (`openai/whisper-small`, runtime).

**Alineación recomendada para Track 1 / Track 2:**

```
scripts/tts/requirements-eval.txt   # runtime: torch, transformers, librosa, soundfile, numpy, huggingface-hub
scripts/tts/requirements-tts.txt    # autoría: requirements-eval.txt + f5-tts + accelerate
```
Con un único `.venv` compartido (no duplicar `torch`: 4 GB). Si el usuario no va a regenerar audio, puede además borrar el checkpoint F5 (**1.26 GiB**) y los wheels de autoría (**0.60 GiB**).

#### 4.5 `server/tutorProxy.ts`

- `handleTutorRequest` (`:113-244`) usa `fetch` nativo con `AbortSignal.timeout(25_000)` (`:149`) → timeout correcto, sin riesgo de petición colgada.
- `readJsonBody` (`:246-259`) limita el cuerpo a **32 KiB** (`:252`) y `MAX_INPUT_LENGTH = 1000` caracteres (`:27`) → sin riesgo de memoria.
- `buildTutorSystemPrompt` (`:29-56`) reconstruye el prompt en cada petición (concatenación de ~15 cadenas): coste de microsegundos.
- Node reutiliza el agente HTTP global por defecto (no se crea `new Agent()`), por lo que **la conexión se reutiliza**; no hay `keepAlive` explícito que añadir.
- No hay trabajo redundante ni falta de límites. **Nada que optimizar aquí.**

---

## 3. Matriz de ROI (`ponytail`)

### ROI alto — hacer primero (diff pequeño, riesgo bajo, beneficio medible)

| # | Acción | Archivos | Ahorro medido | Riesgo |
|---|---|---|---|---|
| **H1** | **TTL de inactividad del worker de pronunciación** (10 min) reutilizando `resetWorker`/`shutdownPronunciationWorker`, con guardas `pendingCount`/`lineWaiters` y re-armado. Añadir `cold: true` a la respuesta o refrescar `/api/pronunciation/health` en el cliente para que el aviso de «la primera evaluación tarda» sea cierto. | `server/pronunciationProxy.ts`, `src/components/PronunciationRecorder.tsx` | **~2.14 GiB de RAM + ~0.48 GiB de VRAM** libres tras 10 min sin grabar. Coste: 8.2–8.5 s en la siguiente evaluación. | Bajo: `resetWorker` ya tiene la guarda `expectedProc`; la UI ya tolera un worker frío. |
| **H2** | **Caché LRU en memoria del objetivo** `(path, mtime, size) → (sr, voiced_sec, feats)` en `compute_acoustic_metrics`. | `scripts/tts/eval_pronunciation.py` | **~30 ms de ~213 ms** por intento caliente (≈14 %); más en la práctica repetida de una misma frase. | Muy bajo: no cambia el resultado; la clave invalida al regenerar el MP3. |
| **H3** | **Limpieza de requisitos**: quitar `low_cpu_mem_usage=True` (código muerto en `transformers 5.24.1`), dividir `requirements.txt` en `requirements-eval.txt` / `requirements-tts.txt` y documentar que `accelerate` no es necesario para evaluar. | `scripts/tts/eval_pronunciation.py`, `scripts/tts/requirements*.txt`, `README.md` | **~0.60 GiB** de wheels y **1.26 GiB** de modelo evitables si no se regenera audio. | Muy bajo; alinear con Track 1. |
| **H4** | **Evitar la petición de salud repetida** por cada `PronunciationRecorder` montado (singleton de módulo o contexto con `fetch` una sola vez). | `src/components/PronunciationRecorder.tsx` | 1 petición HTTP menos por grabador montado (≥1 por vista conversacional, +1 por cada turno/chunk abierto). | Muy bajo. |

### ROI medio — opcional / fase 2

| # | Acción | Ahorro | Por qué no es prioritario |
|---|---|---|---|
| **M1** | `warmup()` de numba/CUDA al arrancar el worker (idealmente en hilo de fondo mientras se carga el modelo). | −1.1 s de la 1.ª evaluación (8.2 s → ~7.1 s) | Riesgo de contención de GIL entre numba y torch; el arranque en frío ya bloquea de forma visible. |
| **M2** | Decodificar el MP3 objetivo con `soundfile` (libsndfile 1.2.2) + remuestreo `soxr` en vez de subproceso `ffmpeg`. | 49 ms → **5.7 ms** medidos | Cambia el decodificador y puede desplazar `acousticScorePct`; H2 ya cubre el caso repetido. |
| **M3** | `manualChunks` para `vendor` (react/react-dom/dexie/ts-fsrs ≈ 335 KiB) + `React.lazy` para las 6 vistas de gramática. | ~88 KiB brutos (~27 kB gzip) fuera del primer load; ~1.5 ms de compilación | La app se sirve en `localhost`: 1.0–1.6 ms por MP3, 7.6 ms de compilación del bundle completo. Solo si se despliega. |
| **M4** | Prefetch de la siguiente línea en `handlePlayFullDialogue`. | ~2–5 ms sobre un hueco de 350 ms | El hueco es pedagógico e intencional. |
| **M5** | Mover `computeRealMetrics` dentro de `MetricsView` (o condicionarlo a `grammarSection === 'metrics'`). | ~1 ms por cambio de estado | Despreciable hoy. |

### Descartado / sobre-ingeniería (YAGNI)

| Idea | Por qué no |
|---|---|
| Consultas Dexie incrementales, store reactivo, `useCallback`/`useMemo` quirúrgicos | `reloadAll` solo se ejecuta **2 veces por sesión** (montaje + importación de respaldo); las mutaciones ya son quirúrgicas. No hay jank que arreglar. |
| Re-codificar los 276 MP3 (6.88 MiB) | 6.88 MiB servidos en ~1 ms en loopback; requiere el modelo F5 de 1.26 GiB o `ffmpeg` con pérdida de calidad. Beneficio nulo. |
| Pooling de elementos `Audio`, precarga de los 276 clips, Service Worker de caché | El `new Audio(url)` por reproducción no es un problema a esta escala; la caché HTTP ya cubre las repeticiones. |
| Reducir `DEFAULT_MIC_IDLE_MS` (45 s) o cerrar el `AudioContext` antes | El micrófono cálido es una decisión de UX deliberada; el coste en reposo es el hilo de captura del navegador. El medidor solo existe mientras se graba. |
| `torch.inference_mode()` en vez de `no_grad()` | Diferencia no medible (≪1 %). |
| Beam search, `max_new_tokens`, cuantización o Whisper más pequeño | Ya es greedy; el encoder siempre procesa 3000 frames; cambiar el modelo exige recalibrar `acousticScorePct` y el umbral `0.65` de `eval_pronunciation.py:124`. |
| Dos `.venv` separados (eval / autoría) | Duplicaría `torch` (4 GB) para ahorrar 0.60 GiB. Mejor: un venv + dos ficheros de requisitos. |
| Reescritura de `interleaveByCategory` (O(n²), `fsrs.ts:141-153`) | Con 10–800 tarjetas es irrelevante. Documentar el acantilado (~10 000 tarjetas) en lugar de optimizar a ciegas. |
| Dividir `src/data/*.ts` en JSON cargado bajo demanda | Los datos son pequeños (10 semillas, 16 frases, 24 turnos); el coste de red en loopback es nulo. |

---

## 4. Plan de benchmarks (antes/después, Fase 5)

Todos los comandos son de solo lectura salvo el build, que debe dirigirse a un `outDir` temporal para no tocar `dist/`.

### 4.1 Bundle (Capa 1)

```bash
# Antes (baseline ya medido en esta auditoría)
npx vite build --sourcemap --outDir "$TEMP/moray-dist-before" --emptyOutDir
# Después
npx vite build --sourcemap --outDir "$TEMP/moray-dist-after" --emptyOutDir
ls -l "$TEMP/moray-dist-after/assets"          # tamaño por chunk y gzip
```
Métricas: bytes del chunk de entrada, gzip del chunk de entrada, nº de chunks, y **atribución por source map** (reutilizar el decodificador VLQ de `%TEMP%\morayaudit\sourcemap.mjs`, ya validado: 561 896 B atribuidos de 577 602 B).

### 4.2 Compilación y primer render (Capa 1/2)

```bash
# Coste de compilación V8 del bundle (proxy; no sustituye a un navegador)
node --experimental-vm-modules "$TEMP/morayaudit/parse.mjs"   # baseline: 7.3–7.8 ms
```
Métrica real en navegador (requiere DevTools, no automatizable aquí): *Performance* → `Parse/Compile` del chunk de entrada + *Largest Contentful Paint* del primer render en `1440×900` y `390×844`.

### 4.3 Worker de pronunciación: RAM/VRAM y latencia (Capa 4)

```bash
# RAM del árbol de procesos y latencia frío/caliente (ya ejecutado: baseline de esta auditoría)
scripts/tts/.venv/Scripts/python.exe "$TEMP/morayaudit/bench3.py"
# Latencia p50/p95 con objetivo repetido y alternado
scripts/tts/.venv/Scripts/python.exe "$TEMP/morayaudit/bench.py"
# Coste de arranque de numba (JIT) y decodificación
scripts/tts/.venv/Scripts/python.exe "$TEMP/morayaudit/bench5.py"
```
Métricas a comparar antes/después:

| Métrica | Baseline medido | Objetivo tras H1/H2 |
|---|---|---|
| RSS del worker tras 10 min de inactividad | 2136 MiB (sigue vivo) | **0 MiB** (proceso terminado) |
| VRAM en reposo tras 10 min | 477.8 MiB | **0 MiB** |
| Latencia `spawn → 1.ª respuesta` | 8.22 / 8.45 s | igual o mejor (H1 no la empeora) |
| Latencia caliente p50 / p95 | ~0.21 s / ~0.27 s | p50 **≈0.18 s** con H2 (−30 ms) |
| `compute_acoustic_metrics` por llamada | 33.5 ms | **~3 ms** con caché (objetivo repetido) |
| Tiempo de apagado del worker | 0.58–0.67 s (cierre limpio) | igual |

Para la comparación de latencia usar **el mismo clip de usuario** y **el mismo objetivo**: `public/audio/corpus/conv-u1-d1.mp3` como audio grabado y `conv-u1-d2.mp3` / `conv-u3-d5.mp3` como objetivo, con `targetTextRu` fijo. Repetir ≥6 veces y tomar p50/p95 (la primera iteración incluye el calentamiento de CUDA y debe excluirse del p50).

### 4.4 Dexie y re-render (Capa 2)

```js
// En la consola de DevTools con la app abierta (solo lectura)
const t0 = performance.now();
await Promise.all([
  db.lemmaStates.toArray(), db.srsCards.toArray(), db.revlogs.toArray(),
  db.piResults.toArray(), db.hvptResults.toArray(), db.strandLogs.toArray(),
  db.fluencyResults.toArray(),
]);
console.log('reloadAll (8 lecturas)', performance.now() - t0, 'ms');
```
Métrica: ms de `reloadAll` con el historial real del usuario (registrar el número de filas por tabla para extrapolar). Comparar con el umbral de 50 ms.

### 4.5 Regresión funcional

```bash
npx vitest run        # baseline: 33/33 en verde, 1.54 s
npm run build         # tsc -b && vite build
```
Añadir, si se implementa H1, un test de `pronunciationProxy` que verifique: (a) el TTL no mata con `pendingCount > 0`; (b) el TTL mata cuando `pendingCount === 0 && lineWaiters.length === 0`; (c) tras el apagado la siguiente petición usa `COLD_TIMEOUT_MS`. El test C2 existente (`tests/domain.test.ts`, 916 ms) ya cubre la recuperación de un worker obsoleto.

---

## 5. Límites declarados

**Verificado estáticamente en el código (con `archivo:línea`):**

- Ausencia total de `React.lazy` / `import()` dinámico en `src/`, y ausencia de sección `build` en `vite.config.ts`.
- `reloadAll` con exactamente 2 puntos de llamada y mutaciones quirúrgicas en todos los handlers.
- Estructura de `worker` en `pronunciationProxy.ts` y ausencia de cualquier TTL de inactividad.
- `compute_acoustic_metrics` re-decodifica el objetivo en cada llamada; no existe caché en el módulo.
- `low_cpu_mem_usage` ignorado por `transformers 5.24.1` (`modeling_utils.py:4179-4181`).
- `DEFAULT_MIC_IDLE_MS = 45_000`, ciclo de vida del `AudioContext` y del bucle RAF solo durante la grabación.
- Existencia de los 276 `audioUrl` referenciados y ausencia de ficheros faltantes (recorrido programático de los 7 datasets).

**Medido en este workspace (con comando y valor):**

- Tamaño del bundle y atribución por source map; compilación V8 del bundle (7.3–7.8 ms).
- Latencias frío/caliente del worker, RSS del árbol de procesos (2148.5 MiB → 2136 MiB estable), VRAM (477.8 MiB asignados, 547.6 MiB pico), tiempo de apagado (0.58–0.67 s).
- Costes de `decode_to_wav16k` (49.2 ms), `measure_speech_activity` (0.2 ms), `extract_mfcc_features` (4.4 ms), `dtw` (0.3 ms), `compute_acoustic_metrics` (33.5 ms) y del primer uso de numba (`trim` 503 ms, `mfcc` 501 ms, `dtw` 111 ms).
- `sf.read` directo sobre MP3 (5.7 ms, 24 kHz) con libsndfile 1.2.2.
- Latencia HTTP en loopback de un MP3 de 67 KB (1.0–1.6 ms).
- Tamaños en disco de `.venv` (5.2 GB) y `models` (2.21 GB), y tamaño por paquete.

**Estimaciones que requieren perfilado antes/después (no medidas aquí):**

- Ahorro de ~88 KiB brutos / ~27 kB gzip por `React.lazy`: derivado de la atribución por source map, no de una build con las vistas divididas.
- Ahorro de ~1.5 ms de compilación por el splitting: extrapolado de los 7.6 ms del bundle completo.
- Tiempo de ejecución del módulo de nivel superior del bundle (react-dom + dexie) en un navegador real: **no medido** (Node no tiene DOM).
- Coste en ms de `computeRealMetrics`, `selectDailyQueue` y `reloadAll` con un historial de años: **no medido**; las cifras de «≈1 ms» y «<50 ms» son estimaciones a partir de la complejidad asintótica y del volumen de datos actual.
- Latencia percibida de red de los MP3 desde la perspectiva del navegador (decodificación de `<audio>` incluida): solo se midió la transferencia HTTP, no la decodificación.
- El efecto de H1 sobre el uso de RAM del sistema durante una sesión real de 15–30 min: medido el estado del proceso, no la presión de memoria del sistema.

**Observaciones del entorno que no se tocaron:**

- Durante la auditoría había un dev server activo en `http://localhost:5173/` y un proceso `eval_pronunciation.py --server` preexistente (creado a las 10:47, `373 MiB` RSS) ajeno a esta sesión; **no se detuvo ni se modificó**.
- La GPU estaba ocupada por otros procesos (`~3.4–3.6 GiB` de `16380 MiB`) durante las mediciones de VRAM; las cifras de VRAM del worker son las que reporta `torch.cuda.memory_allocated()`, no una medida de uso exclusivo de la tarjeta.
- Las mediciones de latencia del worker se hicieron con el modelo ya descargado en `scripts/tts/models/hf_cache`; el primer arranque con descarga de `openai/whisper-small` (~926 MiB) **no** está cubierto por los 8.2–8.45 s medidos.
